/**
 * capture.mjs — Playwright-based screenshot capture engine.
 *
 * Default export: async function capture(opts) — programmatic API.
 * Also runnable as a CLI.
 *
 * Theme handling:
 *   1. colorScheme emulation via Playwright newContext() so CSS media queries work.
 *   2. addInitScript seeds localStorage("paperclip.theme") and toggles the
 *      document.documentElement "dark" class BEFORE the page inline script runs.
 *      This mirrors exactly what /ui/index.html does at parse time.
 *
 * CLI flags:
 *   --all                     Recapture every target regardless of staleness.
 *   --only <substr[,substr]>  Only capture targets whose name contains any <substr>.
 *   --theme <light|dark|both> Which theme to capture (default: both).
 *   --stale <comma-file-list> Capture only these registry file paths.
 *   --base-url <url>          Override BASE_URL (default: config.BASE_URL).
 *
 * Omitting --all / --only / --stale captures everything (same as --all).
 */

import { launchBrowser } from "./lib/browser.mjs";
import { copyFile, mkdir, rename } from "node:fs/promises";
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import os from "node:os";
import { realpathSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import {
  BASE_URL,
  VIEWPORT,
  DEVICE_SCALE,
  SHOTS_DIR,
  REGISTRY_PATH,
  SEED_IDS_PATH,
  PARENT_REPO,
  openInstanceDb,
  scratchHome,
} from "./config.mjs";
import { CAPTURE_TARGETS, resolveRoute } from "./routes.mjs";
import { NOW as STORY_NOW } from "./lib/story-time.mjs";

/**
 * Browser clock: every shot sees the same instant, the story's "now" plus a
 * fixed offset, in light and dark alike. Relative times ("18h ago") and live
 * durations therefore come out identical across themes and re-runs.
 */
export const CLOCK_OFFSET_MS = 45_000;
export const CAPTURE_CLOCK = new Date(STORY_NOW.getTime() + CLOCK_OFFSET_MS);

const execFileAsync = promisify(execFile);

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Read seed-ids.json; returns {} if file does not exist. */
async function loadSeedIds() {
  try {
    const raw = await readFile(SEED_IDS_PATH, "utf8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/** Get the current HEAD SHA of the parent repo. */
export async function parentHeadSha() {
  try {
    const { stdout } = await execFileAsync("git", ["-C", PARENT_REPO, "rev-parse", "HEAD"]);
    return stdout.trim();
  } catch {
    return null;
  }
}

/** Run a git command in the parent repo; returns trimmed stdout, or "" on failure. */
async function parentGit(args) {
  try {
    const { stdout } = await execFileAsync("git", ["-C", PARENT_REPO, ...args]);
    return stdout.trim();
  } catch {
    return "";
  }
}

/**
 * Human-meaningful name for the parent revision being captured.
 *
 * Release captures run against a *detached* checkout of the release commit, and
 * `rev-parse --abbrev-ref HEAD` answers the literal string "HEAD" in that state —
 * which is what every pre-2026.817 registry entry recorded, making it impossible
 * to tell from the registry alone which release a shot belongs to. So: use the
 * branch name when we are on one, and otherwise resolve the most descriptive ref
 * that contains the commit (tag → describe → containing branch), falling back to
 * the short SHA. `captured_sha` still pins the exact commit either way.
 */
export async function parentRefName() {
  const branch = await parentGit(["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (branch) return branch;

  // Detached. A tag pointing exactly at HEAD is the best answer.
  // One commit often carries several tags (v2026.1106.0 also has beta/, canary/
  // and nightly/ tags, which sort first), so a stable release tag wins.
  const tags = (await parentGit(["tag", "--points-at", "HEAD"])).split("\n").filter(Boolean);
  const tag = tags.find((t) => /^v\d+\.\d+\.\d+$/.test(t)) ?? tags[0];
  if (tag) return tag;

  // Otherwise the nearest tag-ish description (e.g. "beta/v2026.811.0-beta.0-4-g213dabab4").
  const described = await parentGit(["describe", "--tags", "--always"]);

  // A release candidate usually lives only on a release branch — prefer that name
  // when one contains the commit, since it identifies the release.
  const containing = await parentGit([
    "branch",
    "--all",
    "--contains",
    "HEAD",
    "--format=%(refname:short)",
  ])
    .then((out) =>
      out
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.includes("HEAD detached")),
    );
  const release = containing.find((ref) => /release|candidate/.test(ref)) ?? containing[0];
  if (release) return release;

  return described || (await parentGit(["rev-parse", "--short", "HEAD"])) || null;
}

/**
 * Playwright addInitScript source that seeds localStorage and the dark class
 * before the page-level inline script runs.  This exactly mirrors the
 * document.documentElement manipulation in ui/index.html.
 *
 * @param {"light"|"dark"} theme
 * @returns {string}
 */
export function themeInitScript(theme) {
  const isDark = theme === "dark";
  return `(() => {
  try {
    localStorage.setItem("paperclip.theme", ${JSON.stringify(theme)});
  } catch {}
  const isDark = ${JSON.stringify(isDark)};
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", isDark ? "#18181b" : "#ffffff");
})();`;
}

/**
 * Only the dark theme gives scrollbars a width (8px, which <main>'s stable gutter reserves); light ones
 * overlay the page and take no room. Hide them in both so the themes lay out, and crop, to the same size.
 * The board's CSP blocks inline <style>, so this goes through a constructed stylesheet, added once the
 * app's document has loaded (one added by an init script does not survive).
 */
async function hideScrollbars(page) {
  await page.evaluate(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync("* { scrollbar-width: none !important; }");
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }).catch(() => {});
}

// ── Environment-path masking ──────────────────────────────────────────────────

/**
 * Replacement pairs for host-specific paths that the server derives from the
 * throw-away instance: the scratch PAPERCLIP_HOME under os.tmpdir() (agent
 * workspaces, skill folders), the seeded demo worktree, and the parent checkout
 * (bundled skills, run cwd). They render verbatim in Folder / Path / Working
 * directory / SOURCE rows as `/var/folders/kb/…/paperclip-docs-shots-home/…` and
 * `/private/tmp/pc-tag-1012`. They are rewritten to the locations a normal
 * install shows — `~/.paperclip/instances/default/…` (the default
 * PAPERCLIP_HOME + instance id) and `~/paperclip` — right before each shot.
 * Only these exact prefixes are touched; ids and everything else stay real.
 */
function envPathReplacements() {
  const variants = (p) => {
    const out = new Set([p]);
    try { out.add(realpathSync(p)); } catch {}
    for (const v of [...out]) {
      if (v.startsWith("/private/")) out.add(v.slice("/private".length));
      else if (v.startsWith("/var/") || v.startsWith("/tmp/")) out.add(`/private${v}`);
    }
    return [...out];
  };
  const tmp = os.tmpdir();
  const pairs = [];
  for (const t of variants(tmp)) {
    pairs.push([`${t}/paperclip-docs-shots-home/instances/docs-screenshots`, "~/.paperclip/instances/default"]);
    pairs.push([`${t}/paperclip-docs-shots-home`, "~/.paperclip"]);
  }
  for (const r of variants(PARENT_REPO)) pairs.push([r, "~/paperclip"]);
  // The scratch home may live anywhere (PAPERCLIP_SCREENSHOT_HOME).
  for (const h of variants(scratchHome())) {
    pairs.push([`${h}/repos`, "~/larkspoon"]);
    pairs.push([`${h}/instances/docs-screenshots`, "~/.paperclip/instances/default"]);
    pairs.push([h, "~/.paperclip"]);
  }
  // Path cells middle-truncate in JS ("…/docs-screenshots/workspaces/<id>"), so the full prefixes above
  // never match there. These fragments catch the truncated forms.
  pairs.push(["paperclip-docs-shots-home", ".paperclip"]);
  pairs.push(["/docs-screenshots/", "/default/"]);
  // Longest first so a nested prefix wins over its parent.
  return pairs.sort((a, b) => b[0].length - a[0].length);
}

const ENV_PATH_REPLACEMENTS = envPathReplacements();

/**
 * Rewrite the same host paths in API responses, before the UI sees them.
 *
 * Several path cells shorten the string in JS ("/var/folders/kb/lqp9y0fn7nn…
 * LAR-32"), which leaves no full prefix in the DOM for maskEnvPaths() to find.
 * Masking the JSON at the source covers every rendering. Streaming endpoints
 * (event streams, live log feeds) pass through untouched — fetching them here
 * would block until the stream closes.
 */
export async function installEnvPathMasking(context) {
  const needles = ENV_PATH_REPLACEMENTS.map(([from]) => from);
  await context.route("**/api/**", async (route) => {
    const request = route.request();
    const accept = request.headers()["accept"] ?? "";
    const url = request.url();
    // Opening a task marks it read (POST /api/issues/:id/read), which logs an
    // "issue.read_marked" activity row and clears unread state. Over a full run
    // that turned Recent Activity / the Audit feed into a wall of "Board read
    // Design the homepage hero section" and changed the inbox between shots.
    // The capture is an observer: answer the call locally, write nothing.
    const readMatch = request.method() === "POST" && url.match(/\/api\/issues\/([^/?]+)\/read(?:\?|$)/);
    if (readMatch) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ id: decodeURIComponent(readMatch[1]), lastReadAt: new Date().toISOString() }),
      });
    }
    if (
      request.method() !== "GET" ||
      accept.includes("text/event-stream") ||
      /\/(stream|events|live|logs?)(\/|\?|$)/.test(url)
    ) {
      return route.fallback();
    }
    let response;
    try {
      response = await route.fetch();
    } catch {
      return route.fallback();
    }
    const type = response.headers()["content-type"] ?? "";
    if (!type.includes("json")) return route.fulfill({ response });
    let body = await response.text();
    if (needles.some((n) => body.includes(n))) {
      for (const [from, to] of ENV_PATH_REPLACEMENTS) {
        if (body.includes(from)) body = body.split(from).join(to);
      }
    }
    return route.fulfill({ response, body });
  });
}

/** Rewrite host paths in text nodes, form values and title attributes. */
export async function maskEnvPaths(page) {
  try {
    await page.evaluate((pairs) => {
      const fix = (v) => {
        if (!v) return v;
        let out = v;
        for (const [from, to] of pairs) if (out.includes(from)) out = out.split(from).join(to);
        return out;
      };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        const next = fix(n.nodeValue);
        if (next !== n.nodeValue) n.nodeValue = next;
      }
      for (const el of document.querySelectorAll("input, textarea")) {
        const next = fix(el.value);
        if (next !== el.value) el.value = next;
      }
      for (const el of document.querySelectorAll("[title]")) {
        const next = fix(el.getAttribute("title"));
        if (next !== el.getAttribute("title")) el.setAttribute("title", next);
      }
    }, ENV_PATH_REPLACEMENTS);
  } catch {
    // A navigation mid-evaluate is harmless — the shot just goes unmasked.
  }
}

// ── Activity-log hygiene ──────────────────────────────────────────────────────

/**
 * Board-actor writes made *during* capture are capture artifacts, not part of
 * the demo story: the per-shot experimental flag switches ("instance settings
 * experimental updated"), the run.mjs status keeper's re-asserts ("changed
 * status from in progress to todo"), and read-only page loads that the server
 * audits ("provider trace metadata listed"). Left alone they push the real
 * task / agent / approval events out of every activity feed. Drop them before
 * each shot. Rows written by agents and the system during capture stay.
 */
const CAPTURE_NOISE_ACTIONS = [
  "instance.settings.experimental_updated",
  "provider_trace.metadata_listed",
  "issue.read_marked",
  "recent_tasks.recorded",
  "workspace_preferences.updated",
  "issue.inbox_archived",
  "chat.read_marked",
  "agent_chat.read_marked",
  "sidebar_preferences.updated",
  "issue.viewed",
  "issue.recovery_action_resolved",
  "issue.execution_recovery_settled",
  // Opening a file in the file viewer logs these reads on the task; they would top later Activity shots.
  "issue.file_resource_availability",
  "issue.file_resource_resolve",
  "issue.file_resource_list",
  "issue.file_resource_content_read",
  "issue.file_resource_download",
];

async function pruneCaptureActivity(captureStartedAt) {
  let sql;
  try {
    sql = openInstanceDb();
  } catch {
    return; // no local instance DB (e.g. --base-url against something else)
  }
  try {
    await sql`
      delete from activity_log
      where action in ${sql(CAPTURE_NOISE_ACTIONS)}
         or (actor_type = 'user' and created_at >= ${captureStartedAt})`;
    // "Choose adapter" in the new-agent dialog saves a real draft agent, which
    // inflated the agent counts and the "Riley 2 identity created" feed row in
    // every later shot. Retire them (the docs shots name the draft Quinn; Riley is the older name).
    const drafts = await sql`select id from agents where (name like 'Riley%' or name like 'Quinn%') and status <> 'terminated'`;
    if (drafts.length) {
      const ids = drafts.map((d) => d.id);
      await sql`update agents set status = 'terminated' where id in ${sql(ids)}`;
      await sql`delete from activity_log where agent_id in ${sql(ids)} or entity_id in ${sql(ids.map(String))}`;
    }
  } catch (err) {
    console.warn("capture:   could not prune capture activity:", err.message);
  } finally {
    await sql.end().catch(() => {});
  }
}

/**
 * The server judges a live run's health by its own clock: a run whose last output is more than 5 minutes
 * old reads "Output silence", more than 15 "Critical silence". A seeded live run is one that is still
 * producing output, so stamp its last output with the server's time before each shot. The UI never shows
 * the timestamp itself.
 */
async function keepLiveRunsFresh() {
  let sql;
  try {
    sql = openInstanceDb();
  } catch {
    return;
  }
  try {
    await sql`update heartbeat_runs set last_output_at = now() where status = 'running'`;
  } catch (err) {
    console.warn("capture:   could not refresh live runs:", err.message);
  } finally {
    await sql.end().catch(() => {});
  }
}

// ── Per-target experimental flags ─────────────────────────────────────────────

/**
 * Flip instance experimental flags for one capture and hand back a restore fn.
 *
 * A target can declare `experimental: { enableClassicTaskInterface: true }` when
 * the surface it documents only exists behind a flag that must stay off for the
 * rest of the run (the flags are instance-wide). The previous values are read
 * first and written back after the shot, even if the capture throws.
 */
async function applyExperimentalFlags(baseUrl, flags) {
  if (!flags || typeof flags !== "object") return async () => {};
  const url = `${baseUrl}/api/instance/settings/experimental`;
  let previous = {};
  try {
    const res = await fetch(url);
    if (res.ok) previous = await res.json();
  } catch {}
  const restore = Object.fromEntries(Object.keys(flags).map((k) => [k, previous?.[k] ?? false]));
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(flags),
  });
  if (!res.ok) console.warn(`capture:   could not set experimental flags ${JSON.stringify(flags)} (HTTP ${res.status})`);
  return async () => {
    await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(restore),
    }).catch((err) => console.warn("capture:   could not restore experimental flags:", err.message));
  };
}

/**
 * `classic: true` captures a target in the Classic shell: the board user's workspace preference is switched
 * to Classic for this shot only and restored right after (the run captures these in a last "classic" phase,
 * so no other target ever sees the preference).
 */
async function applyClassicShell(baseUrl, classic, ids) {
  if (!classic) return async () => {};
  if (!ids.companyId) throw new Error("classic: no company id to set the workspace preference against");
  const url = `${baseUrl}/api/companies/${ids.companyId}/workspace-preferences/me`;
  const before = await fetch(`${baseUrl}/api/workspace-preferences/me`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const put = (coordinatorWorkspaceEnabled) => fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ coordinatorWorkspaceEnabled }) });
  const res = await put(false);
  if (!res.ok) throw new Error(`classic: could not switch to the Classic shell (HTTP ${res.status})`);
  return async () => {
    const r = await put(before?.coordinatorWorkspaceEnabled ?? true).catch((err) => ({ ok: false, status: err.message }));
    if (!r.ok) console.warn(`capture:   could not restore the workspace preference (${r.status})`);
  };
}

// ── Interaction step engine ───────────────────────────────────────────────────

/**
 * Resolve a selector descriptor to a Playwright Locator.
 * Supported keys (first match wins): testid, role+name, label, title,
 * placeholder, text, css. Always `.first()` to avoid strict-mode violations.
 *
 * @param {import('@playwright/test').Page} page
 * @param {object} sel
 */
export function locate(page, sel) {
  if (sel.testid) return page.getByTestId(sel.testid).first();
  if (sel.role) return page.getByRole(sel.role, sel.name ? { name: sel.name } : {}).first();
  if (sel.label) return page.getByLabel(sel.label).first();
  if (sel.title) return page.getByTitle(sel.title).first();
  if (sel.placeholder) return page.getByPlaceholder(sel.placeholder).first();
  if (sel.text) return page.getByText(sel.text, sel.exact ? { exact: true } : {}).first();
  if (sel.css) return page.locator(sel.css).first();
  throw new Error(`unknown selector: ${JSON.stringify(sel)}`);
}

/**
 * Align a message (or any list item) with the top of its scroll container, so the shot starts on a
 * boundary instead of cutting a card in half. `spec`: { text | css | ..., item?, margin? }.
 * `item` is the selector of the block to align (default: a task-thread message, `[data-thread-anchor]`);
 * `margin` is the gap left above it in px (default 12). Sticky headers inside the container are
 * measured and kept clear. Throws if the element is missing or the container cannot scroll there.
 */
async function alignTop(page, spec) {
  const el = locate(page, spec);
  await el.waitFor({ state: "attached", timeout: 8_000 });
  const res = await el.evaluate((node, { item, margin }) => {
    const block = node.closest(item) ?? node;
    let sc = block.parentElement;
    while (sc && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight)) sc = sc.parentElement;
    if (!sc) return { error: "no scrollable ancestor" };
    const top = sc.getBoundingClientRect().top;
    // keep clear of anything sticky pinned at the top of the container
    let sticky = 0;
    for (const s of sc.querySelectorAll("*")) {
      const cs = getComputedStyle(s);
      if (cs.position !== "sticky" || s.contains(block)) continue;
      const r = s.getBoundingClientRect();
      if (Math.abs(r.top - top) < 2) sticky = Math.max(sticky, r.height);
    }
    // Near the end of a thread the container cannot scroll far enough; then step back to earlier items
    // until one can sit at the top, so the frame still starts on a boundary.
    const max = sc.scrollHeight - sc.clientHeight;
    const items = [...sc.querySelectorAll(item)];
    let idx = items.indexOf(block), chosen = block, want;
    for (;;) {
      want = sc.scrollTop + (chosen.getBoundingClientRect().top - top) - sticky - margin;
      if (want <= max + 1 || idx <= 0) break;
      chosen = items[--idx];
    }
    sc.scrollTop = want;
    sc.setAttribute("data-capture-align", "");
    return { want: Math.round(want), got: Math.round(sc.scrollTop), max: Math.round(max), steppedBack: chosen !== block };
  }, { item: spec.item ?? "[data-thread-anchor]", margin: spec.margin ?? 12 });
  if (res.error) throw new Error(`alignTop ${JSON.stringify(spec)}: ${res.error}`);
  if (Math.abs(res.want - res.got) > 2) throw new Error(`alignTop ${JSON.stringify(spec)}: container stopped at ${res.got}px, needed ${res.want}px (pick an earlier item)`);
  // fitEnd: also show the end of the list (a live run, the composer) by growing the page just enough
  // that the aligned position is the bottom. Keeps the frame free of the "jump to latest" button.
  if (spec.fitEnd && res.max - res.got > 1) {
    // Rounded up to 8 px: the measured amount can differ by a pixel or two between themes, which would give
    // light and dark images of different heights.
    const grow = Math.ceil((res.max - res.got) / 8) * 8;
    if (grow > 600) throw new Error(`alignTop ${JSON.stringify(spec)}: fitEnd would add ${grow}px; align a later item`);
    const vp = page.viewportSize();
    await page.setViewportSize({ width: vp.width, height: vp.height + grow });
    await page.waitForTimeout(400);
    await page.evaluate((want) => { const sc = document.querySelector("[data-capture-align]"); if (sc) sc.scrollTop = want; }, res.want);
    // The rounding leaves up to 7 px spare, so `want` lands on the bottom; a live run that paints a line late
    // would leave the list short of it and bring the jump-to-latest button back, so settle on the bottom again.
    await page.waitForTimeout(600);
    await page.evaluate(() => { const sc = document.querySelector("[data-capture-align]"); if (sc) sc.scrollTop = sc.scrollHeight; });
  }
  if (spec.fitEnd) await waitJumpButtonGone(page, spec);
  await page.waitForTimeout(300);
}

// The task thread's round "Scroll to latest" button shows whenever its list is not at the bottom. A fitEnd shot
// must not have it: settle on the bottom until it has been gone for three checks in a row, else fail.
const JUMP_TO_LATEST = '[aria-label="Scroll to latest"], [aria-label="Jump to latest messages"]';
async function waitJumpButtonGone(page, spec, timeoutMs = 10_000) {
  const deadline = Date.now() + timeoutMs;
  let clear = 0;
  while (Date.now() < deadline) {
    const shown = await page.locator(JUMP_TO_LATEST).count();
    if (!shown) { if (++clear >= 3) return; }
    else {
      // After a window resize the thread takes its next scroll event for the resize and keeps the button; a
      // scroll that is already at the bottom fires no event. Step 2 px up, then back to the bottom.
      clear = 0;
      await page.evaluate(() => { const sc = document.querySelector("[data-capture-align]"); if (sc) sc.scrollTop = sc.scrollHeight - sc.clientHeight - 2; });
      await page.waitForTimeout(150);
      await page.evaluate(() => { const sc = document.querySelector("[data-capture-align]"); if (sc) sc.scrollTop = sc.scrollHeight; });
    }
    await page.waitForTimeout(300);
  }
  const m = await page.evaluate(() => { const sc = document.querySelector("[data-capture-align]"); return sc ? `scrollTop ${Math.round(sc.scrollTop)} of ${sc.scrollHeight - sc.clientHeight}` : "no container"; });
  throw new Error(`alignTop ${JSON.stringify(spec)}: the jump-to-latest button is still on screen (${m})`);
}

/**
 * Run a target's interaction steps. Every step is best-effort: a failing step
 * is logged and skipped so we still screenshot whatever state was reached
 * (a partial capture beats no capture, and surfaces selector drift in the log).
 *
 * Step shapes: { click }, { fill, value }, { waitFor }, { waitMs }, { press }, { hover },
 * { scrollXTo }, { alignTop }, { scrollBy }, { scrollToTop } (align an element with
 * the top of its scroll container), { scrollTo } (bring an element into view — long pages like issue detail put
 * the interesting section below the fold, and a 1440×900 shot of the top of the
 * page misses it entirely).
 *
 * @param {import('@playwright/test').Page} page
 * @param {Array<object>} steps
 * @param {string} label
 */
async function runSteps(page, steps, label, ids = {}) {
  // `{token}` in a step's strings is replaced by that id from .seed-ids.json (e.g. a run id in a selector).
  const fill = (v) => typeof v === "string" ? v.replace(/\{(\w+)\}/g, (m, k) => {
    if (typeof ids[k] !== "string") throw new Error(`step needs id "${k}", missing from .seed-ids.json`);
    return ids[k];
  }) : Array.isArray(v) ? v.map(fill) : v && typeof v === "object" && !(v instanceof RegExp) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)])) : v;
  for (const [i, rawStep] of steps.entries()) {
    const stepObj = fill(rawStep);
    try {
      if (stepObj.waitMs != null) {
        await page.waitForTimeout(stepObj.waitMs);
      } else if (stepObj.waitFor) {
        // `reload: true`: if it does not show, reload the page once and wait again. A task thread gives a run's
        // log 600 ms to arrive and otherwise folds it behind "More run output"; the second load reads it warm.
        try {
          await locate(page, stepObj.waitFor).waitFor({ state: "visible", timeout: 8_000 });
        } catch (err) {
          if (!stepObj.reload) throw err;
          console.warn(`capture:   ${label}: ${JSON.stringify(stepObj.waitFor)} not shown; reloading once`);
          await page.reload({ waitUntil: "domcontentloaded", timeout: 60_000 });
          await hideScrollbars(page);
          await locate(page, stepObj.waitFor).waitFor({ state: "visible", timeout: 30_000 });
        }
      } else if (stepObj.scrollTo) {
        await locate(page, stepObj.scrollTo).scrollIntoViewIfNeeded({ timeout: 8_000 });
      } else if (stepObj.scrollToTop) {
        // Align the element with the top of its scroll container. scrollTo is a
        // no-op for an element already (barely) on screen, which leaves cards
        // that start near the fold cut off below it.
        const el = locate(page, stepObj.scrollToTop);
        await el.waitFor({ state: "attached", timeout: 8_000 });
        await el.evaluate((node) => node.scrollIntoView({ block: "start" }));
      } else if (stepObj.alignTop) {
        await alignTop(page, stepObj.alignTop);
      } else if (stepObj.scrollXTo) {
        // Scroll a horizontal container so the point at `fraction` of its scroll width sits at `at` (0-1) of the
        // visible width, e.g. a timeline's "now" near the right edge with history to its left.
        const { fraction, at = 0.5 } = stepObj.scrollXTo;
        await locate(page, stepObj.scrollXTo).evaluate((el, o) => {
          el.scrollLeft = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, o.fraction * el.scrollWidth - o.at * el.clientWidth));
        }, { fraction, at });
        await page.waitForTimeout(300);
      } else if (stepObj.hover) {
        await locate(page, stepObj.hover).hover({ timeout: 8_000 });
      } else if (stepObj.scrollBy != null) {
        // Wheel-scroll the content pane (pointer parked over it) by N px; used
        // to nudge a heading out from under the sticky top bar.
        await page.mouse.move(VIEWPORT.width * 0.6, VIEWPORT.height * 0.5);
        await page.mouse.wheel(0, Number(stepObj.scrollBy));
        await page.waitForTimeout(300);
      } else if (stepObj.click) {
        await locate(page, stepObj.click).click({ timeout: 8_000 });
      } else if (stepObj.fill) {
        await locate(page, stepObj.fill).fill(String(stepObj.value ?? ""), { timeout: 8_000 });
      } else if (stepObj.press) {
        await page.keyboard.press(stepObj.press);
      }
    } catch (err) {
      if (stepObj.optional) {
        console.warn(`capture:   optional step ${i} of ${label} failed: ${err.message.split("\n")[0]}`);
        continue;
      }
      throw new Error(`step ${i} (${JSON.stringify(stepObj).slice(0, 80)}) failed: ${err.message.split("\n")[0]}`);
    }
  }
}

/**
 * Wait until the page has stopped showing loading placeholders. The UI is served
 * through vite dev middleware, so route chunks and queries can land long after
 * `networkidle`, and a fixed settle time let blank panes and skeleton rows through.
 * Logs instead of throwing: a slow page is worth a look, not an aborted run.
 */
export async function waitForPageSettled(page, label, needShell = true) {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    const settled = await page.evaluate((needShell) => {
      // Without the shell, dialogs render in a portal on <body>, outside #root.
      const main = document.querySelector("main") ?? (needShell ? null : document.body);
      if (!main) return false;
      if ((main.innerText || "").trim().length < 20) return false;
      // Agent avatars render on the server and can arrive after everything else.
      const inView = (el) => {
        const box = el.getBoundingClientRect();
        return box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
      };
      if ([...document.images].some((img) => inView(img) && !img.complete)) return false;
      const placeholders = document.querySelectorAll('[data-slot="skeleton"], main .animate-pulse');
      return ![...placeholders].some((el) => {
        const box = el.getBoundingClientRect();
        return box.width > 40 && box.height > 8 && box.bottom > 0 && box.top < window.innerHeight;
      });
    }, needShell).catch(() => false);
    if (settled) return;
    await page.waitForTimeout(300);
  }
  console.warn(`capture:   ${label} still showed loading placeholders after 15s`);
}

/**
 * Proof, right before every shot, that the app has rendered: the layout shell (`<main>`, unless the
 * target sets `shell: false`) holds real text, the full-page paperclip splash (`PaperclipLoading`,
 * a `role="status"` box whose only text is "Loading…") and the startup-failure panel are gone, and no
 * skeleton or "Loading…" placeholder is visible. Lazy route chunks can suspend the app back to the
 * splash after an earlier check passed, so this runs last, not after navigation.
 */
export async function assertAppReady(page, target, theme) {
  const state = () => page.evaluate(({ needShell, wantDark }) => {
    if (document.documentElement.classList.contains("dark") !== wantDark) return `the page is not in the ${wantDark ? "dark" : "light"} theme`;
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && s.visibility !== "hidden" && s.display !== "none";
    };
    const startup = document.getElementById("paperclip-startup");
    if (startup && !startup.hidden) return "the startup error panel is showing";
    const splash = [...document.querySelectorAll('[role="status"]')].find((el) =>
      visible(el) && el.querySelector("svg") && /^Loading…?$/.test((el.textContent || "").trim()));
    if (splash) return "the paperclip loading splash is on screen";
    if (needShell) {
      const main = document.querySelector("main");
      if (!main) return "the app shell (<main>) has not rendered";
      if ((main.innerText || "").trim().length < 20) return "the app shell is empty";
    } else if ((document.body.innerText || "").trim().length < 20) {
      return "the app has not rendered any text";
    }
    const skeleton = [...document.querySelectorAll('[data-slot="skeleton"], main .animate-pulse')].find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 40 && r.height > 8 && visible(el);
    });
    if (skeleton) return "loading skeletons are still visible";
    const loading = [...document.querySelectorAll("body *")].find((el) => {
      if (el.children.length) return false;
      const t = (el.textContent || "").trim();
      return /^Loading\b/i.test(t) && t.length <= 60 && !el.closest(".sr-only, script, style, noscript") && visible(el);
    });
    if (loading) return `"${(loading.textContent || "").trim()}" is still on screen`;
    return null;
  }, { needShell: target.shell !== false, wantDark: theme === "dark" }).catch((err) => `page check failed: ${err.message.split("\n")[0]}`);
  const deadline = Date.now() + 30_000;
  let problem = await state();
  while (problem && Date.now() < deadline) {
    await page.waitForTimeout(400);
    problem = await state();
  }
  if (problem) throw new Error(`not ready to shoot after 30 s: ${problem}`);
}

/**
 * Cheap sanity check on the written PNG: a splash, a blank page or a lone spinner is one colour with a
 * speck in the middle. Downscale in the browser (createImageBitmap is not subject to the page's CSP)
 * and fail when under 1% of pixels differ clearly from the dominant colour.
 */
// `minContent`: share of non-background pixels required (default 1%); a deliberately empty page may lower it.
export async function assertImageHasContent(page, path, minContent = 0.01) {
  const b64 = (await readFile(path)).toString("base64");
  const share = await page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const w = 320, h = Math.max(1, Math.round((bitmap.height / bitmap.width) * w));
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data;
    const counts = new Map();
    for (let i = 0; i < px.length; i += 4) {
      const key = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const mode = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const [mr, mg, mb] = [((mode >> 8) & 15) * 16 + 8, ((mode >> 4) & 15) * 16 + 8, (mode & 15) * 16 + 8];
    let differ = 0;
    for (let i = 0; i < px.length; i += 4) {
      if (Math.max(Math.abs(px[i] - mr), Math.abs(px[i + 1] - mg), Math.abs(px[i + 2] - mb)) > 40) differ++;
    }
    return differ / (px.length / 4);
  }, b64);
  if (share < minContent) throw new Error(`image is near-uniform (${(share * 100).toFixed(2)}% non-background pixels): splash or blank page`);
}

/** Record on the registry entries of `files` that they were captured from the current parent checkout. */
export async function stampRegistry(files) {
  const wanted = new Set(files);
  const [sha, refName] = [await parentHeadSha(), await parentRefName()];
  if (!sha || !wanted.size) return 0;
  const registry = JSON.parse(await readFile(REGISTRY_PATH, "utf8"));
  let n = 0;
  registry.entries = registry.entries.map((entry) => {
    if (!wanted.has(entry.file)) return entry;
    n++;
    return { ...entry, captured_against: refName, captured_sha: sha };
  });
  await writeFile(REGISTRY_PATH, JSON.stringify(registry, null, 2) + "\n", "utf8");
  return n;
}

/**
 * The text a reader can see inside the shot, in reading order: every text node whose centre lies inside the
 * crop and is not covered by something else (a dialog's backdrop, an overflow edge). Saved next to the images
 * as the shot's fingerprint: `compare.mjs` strips dates and numbers from it and tells a renamed label or a
 * new section apart from a date that moved. Pixels cannot do that.
 */
export async function visibleText(page, rect) {
  return page.evaluate((box) => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const area = box ?? { x: 0, y: 0, width: vw, height: vh };
    const found = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.nodeValue.replace(/\s+/g, " ").trim();
      const el = node.parentElement;
      if (!text || !el || el.closest("script, style, noscript")) continue;
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (cx < area.x || cx > area.x + area.width || cy < area.y || cy > area.y + area.height) continue;
      if (cx < 0 || cy < 0 || cx >= vw || cy >= vh) continue;
      const style = getComputedStyle(el);
      if (style.visibility === "hidden" || Number(style.opacity) === 0) continue;
      const hit = document.elementFromPoint(cx, cy);
      if (!hit || !(hit === el || el.contains(hit) || hit.contains(el))) continue;
      found.push({ text, x: r.left, y: r.top });
    }
    // Reading order: rows of 10 px, left to right inside a row.
    found.sort((a, b) => (Math.round(a.y / 10) - Math.round(b.y / 10)) || (a.x - b.x));
    return found.map((f) => f.text);
  }, rect ?? null);
}

// ── Core capture function ─────────────────────────────────────────────────────

/**
 * @typedef {Object} CaptureOpts
 * @property {boolean}  [all]       - Recapture everything (default when no filters given).
 * @property {string}   [only]      - Name substring filter.
 * @property {"light"|"dark"|"both"} [theme] - Which theme(s). Default "both".
 * @property {string[]} [staleFiles] - Registry file list to restrict capture.
 * @property {string}   [baseUrl]   - Base URL override.
 * @property {"pre-seed"|"post-seed"} [phase] - Which capture phase to run.
 *   Targets default to "post-seed"; `phase: "pre-seed"` targets are shot against the company-less
 *   instance, and a seed phase's own name (e.g. "saltmarsh-empty") right after that phase is seeded.
 */

/**
 * Capture screenshots for all matching targets.
 *
 * @param {CaptureOpts} opts
 */
export default async function capture(opts = {}) {
  const {
    only,
    theme: themeFilter = "both",
    staleFiles,
    baseUrl = BASE_URL,
    phase = "post-seed",
    all = false,
    targets: explicitTargets = null,
    outDir = SHOTS_DIR,
    stamp = outDir === SHOTS_DIR,
  } = opts;
  const failures = [];

  const seedIds = await loadSeedIds();
  // Company-scoped storage dirs carry the company UUID ("…/skills/<uuid>").
  if (seedIds.companyId && !ENV_PATH_REPLACEMENTS.some(([from]) => from.includes(seedIds.companyId))) {
    ENV_PATH_REPLACEMENTS.unshift([`/skills/${seedIds.companyId}`, "/skills/larkspoon"]);
  }
  const sha = await parentHeadSha();
  const refName = await parentRefName();

  // Determine which themes to capture.
  const themes =
    themeFilter === "both" ? ["light", "dark"] : [themeFilter];

  // Build the set of files we need to (re)capture.
  const staleSet = staleFiles ? new Set(staleFiles) : null;

  // Filter targets.
  let targets = (explicitTargets ?? CAPTURE_TARGETS).filter((t) => (t.phase ?? "post-seed") === phase);
  if (only) {
    // Comma-separated substrings are OR-ed, so one boot can recapture a handful
    // of unrelated targets (e.g. --only agents/codex,routines/run-history).
    const needles = String(only).split(",").map((n) => n.trim()).filter(Boolean);
    targets = targets.filter((t) => needles.some((n) => t.name.includes(n)));
  }

  // Without --all / --only / --stale, only stale shots are taken: no PNG yet, or a
  // registry entry captured against a different parent commit than this one.
  const shaNow = await parentHeadSha();
  let registryForStale = null;
  if (!all && !only && !staleFiles && !explicitTargets) {
    try { registryForStale = JSON.parse(await readFile(REGISTRY_PATH, "utf8")); } catch {}
  }
  const isStale = (file) => {
    if (!registryForStale) return true;
    if (!existsSync(resolve(outDir, file))) return true;
    const entry = registryForStale.entries?.find((e) => e.file === file);
    return !entry || entry.captured_sha !== shaNow;
  };
  // Expand to (target, theme) pairs and apply staleness filter.
  const work = [];
  for (const target of targets) {
    const targetThemes = (target.themes ?? ["light", "dark"]).filter((t) =>
      themes.includes(t),
    );
    for (const theme of targetThemes) {
      const file = `${theme}/${target.name}.png`;
      if (staleSet && !staleSet.has(file)) continue;
      if (!isStale(file)) continue;
      work.push({ target, theme, file });
    }
  }

  if (work.length === 0) {
    console.log("capture: nothing to do.");
    return { ok: [], failures, retried: [], texts: {} };
  }

  console.log(`capture: capturing ${work.length} screenshot(s)…`);

  // Load registry for stamping.
  let registry = null;
  try {
    registry = JSON.parse(await readFile(REGISTRY_PATH, "utf8"));
  } catch {
    // Registry missing or unreadable — stamp step will be skipped.
  }

  // Track which registry entries we stamped this run.
  const stampedFiles = new Set();
  const texts = new Map(); // target name → visible text lines (see visibleText)
  const retried = [];

  const captureStartedAt = new Date();
  const browser = await launchBrowser();
  try {
    for (const { target, theme, file } of work) {
     // A failed target is shot once more in a fresh context before it counts as failed (a cold page or a slow
     // read can lose a race once); the retry is logged.
     for (let attempt = 1; attempt <= 2; attempt++) {
      let retry = false;
      const route = resolveRoute(target, seedIds);
      if (!route) {
        failures.push({ file, error: "required id missing from .seed-ids.json" });
        console.error(`capture: FAIL ${file} — required id missing from .seed-ids.json`);
        break;
      }

      const url = baseUrl + route;
      // Shoot to a temp file outside the repo; it replaces the real PNG only when the whole target
      // succeeded, so a failed shot leaves neither a bad image nor a stray file in the docs tree.
      const finalPath = resolve(outDir, file);
      const outPath = resolve(os.tmpdir(), `paperclip-capture-${process.pid}-${file.replace(/[\\/]/g, "_")}`);
      await mkdir(resolve(finalPath, ".."), { recursive: true });

      // Create a fresh context per capture for full isolation.
      const context = await browser.newContext({
        // A target may ask for a taller viewport when its caption describes
        // more of a page than fits in 900 px (the app scrolls inside <main>,
        // so a full-page screenshot does not reach below the fold).
        viewport: target.viewport ?? VIEWPORT,
        deviceScaleFactor: DEVICE_SCALE,
        colorScheme: theme, // CSS @media (prefers-color-scheme) emulation
        locale: "en-US",
        timezoneId: "UTC",
        reducedMotion: "reduce",
      });

      // Seed the localStorage key and toggle the html class BEFORE any page
      // script runs.  This is equivalent to the inline script in ui/index.html.
      await context.addInitScript(themeInitScript(theme));
      await installEnvPathMasking(context);

      const page = await context.newPage();
      // Same instant for every shot and theme: Date is frozen at CAPTURE_CLOCK while timers keep running (for
      // loading, polling and animations), so a slow load cannot move "5m ago" to "6m ago" in one theme only.
      await page.clock.setFixedTime(CAPTURE_CLOCK);
      // Opening a chat or task marks it read; keep seeded unread state by answering locally.
      if (target.block) for (const pat of [].concat(target.block)) {
        await page.route(new RegExp(pat), (r) => (r.request().method() === "GET" ? r.fallback() : r.fulfill({ status: 200, contentType: "application/json", body: "{}" })));
      }
      // `pinJson`: fields of a GET response that change on every request (a worker's uptime, a "checked at" time)
      // set to one value, so light and dark show the same thing. "{clock}" stands for the frozen capture clock.
      for (const { url, set } of [].concat(target.pinJson ?? [])) {
        await page.route(new RegExp(url), async (r) => {
          if (r.request().method() !== "GET") return r.fallback();
          const response = await r.fetch();
          const body = await response.json().catch(() => null);
          if (!body || typeof body !== "object") return r.fulfill({ response });
          for (const [path, value] of Object.entries(set)) {
            const keys = path.split(".");
            const parent = keys.slice(0, -1).reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), body);
            if (parent && typeof parent === "object") parent[keys.at(-1)] = value === "{clock}" ? CAPTURE_CLOCK.toISOString() : value;
          }
          return r.fulfill({ response, body: JSON.stringify(body) });
        });
      }
      // Opening a task records it in the user's Recents (POST .../recent-tasks/me), so each shot would reorder the
      // sidebar for the next one and light and dark would differ. Keep the seeded Recents: answer locally.
      await page.route(/\/api\/companies\/[^/]+\/recent-tasks\/me$/, (r) => (r.request().method() === "POST"
        ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ entry: null }) }) : r.fallback()));
      const restoreFlags = await applyExperimentalFlags(baseUrl, target.experimental);
      if (phase !== "pre-seed") { await pruneCaptureActivity(captureStartedAt); await keepLiveRunsFresh(); }
      let restoreShell = async () => {};
      try {
      restoreShell = await applyClassicShell(baseUrl, target.classic, seedIds);
      if (target.githubReviewStage) {
        const { installGitHubReviewFixture } = await import("./github-review-fixture.mjs");
        await installGitHubReviewFixture(page, seedIds, target.githubReviewStage);
      }

      const wait = target.wait ?? 1200;
      // The pipeline serves the UI through vite dev middleware, which compiles route chunks lazily, and
      // live connections keep the network busy, so `networkidle` is slow and proves little. Load the page,
      // wait for the app to render real content (the shell shows "Loading…" first), reload once if it
      // never does, and fail rather than shoot a blank page.
      const rendered = () => page.waitForFunction(() => (document.body?.innerText || "").trim().length > 40, null, { timeout: 45_000 })
        .then(() => true, () => false);
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
      if (!(await rendered())) {
        console.warn(`capture:   [${theme}] ${target.name} still blank after 45 s; reloading once`);
        await page.reload({ waitUntil: "domcontentloaded", timeout: 60_000 });
        if (!(await rendered())) throw new Error("page stayed blank after two loads");
      }
      await hideScrollbars(page);
      await page.waitForTimeout(wait);

      // `readyText`: wait for content that only renders once the page has
      // really loaded (e.g. the task thread, which paints as skeletons first).
      if (target.readyText) {
        try {
          // Look in the page's main content: the sidebar's Recents repeat task titles and would match early.
          const scope = (await page.locator("main").count()) ? page.locator("main").first() : page;
          await scope.getByText(target.readyText).first().waitFor({ state: "visible", timeout: 60_000 });
        } catch {
          throw new Error(`readyText "${target.readyText}" never appeared`);
        }
        await page.waitForTimeout(600);
      }

      await waitForPageSettled(page, target.name, target.shell !== false);

      // Optional interaction steps (open a dialog, switch a tab, fill a field…).
      if (Array.isArray(target.steps) && target.steps.length) {
        await runSteps(page, target.steps, target.name, seedIds);
        await page.waitForTimeout(600);
      }

      // New guided captures fail on a wrong/blank state instead of publishing it.
      if (target.requiredText) {
        await page.getByText(target.requiredText, { exact: true }).first().waitFor({ state: "visible", timeout: 10_000 });
      }

      await waitForPageSettled(page, target.name, target.shell !== false);
      // Never publish a placeholder: wait out any visible "Loading…" text, then fail if it stays.
      await page.waitForFunction(() => ![...document.querySelectorAll("body *")].some((el) => {
        if (el.children.length) return false;
        const t = (el.textContent || "").trim();
        if (!/^Loading\b/i.test(t) || t.length > 60) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
      }), null, { timeout: 30_000 }).catch(() => { throw new Error('a "Loading…" placeholder was still on screen after 30 s'); });
      if (target.scrollTo) await locate(page, target.scrollTo).scrollIntoViewIfNeeded({ timeout: 8_000 });
      if (target.scrollBy) { await page.mouse.move(VIEWPORT.width * 0.6, VIEWPORT.height * 0.5); await page.mouse.wheel(0, target.scrollBy); }
      if (target.alignTop) await alignTop(page, target.alignTop);
      // No leftover focus ring or hover state from the steps: blur a focused button or link and park the
      // pointer in the top-right corner. Text fields, menus and listboxes keep focus (an open popup needs it).
      // A target with a `hover` step, or `keepFocus: true`, is shot as it stands.
      const wantsHover = (target.steps ?? []).some((s) => s.hover);
      if (!target.keepFocus) {
        await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return;
          if (el.matches("input, textarea, select, [contenteditable='true'], [role='combobox'], [role='menuitem'], [role='option']")) return;
          if (el.closest("[role='menu'], [role='listbox']")) return;
          // A dialog keeps focus inside itself; hand it to the dialog box, which draws no ring.
          const dialog = el.closest("[role='dialog'], [role='alertdialog']");
          if (dialog && dialog !== el) {
            if (!dialog.hasAttribute("tabindex")) dialog.setAttribute("tabindex", "-1");
            dialog.style.outline = "none";
            dialog.focus({ preventScroll: true });
          } else el.blur();
        }).catch(() => {});
      }
      if (!wantsHover && !target.keepFocus) {
        const vp = page.viewportSize();
        await page.mouse.move(vp.width - 1, 0);
      }
      await page.waitForTimeout(800);
      await maskEnvPaths(page);
      await assertAppReady(page, target, theme);
      if (target.alignTop?.fitEnd && await page.locator(JUMP_TO_LATEST).count()) {
        throw new Error("the jump-to-latest button is on screen (fitEnd)");
      }

      // `clip` captures a single element (e.g. one dashboard panel) instead of
      // the whole page. Falls back to a full-page shot if the element is missing.
      let clipped = false;
      let shotRect = null; // the crop the screenshot used; null is the whole viewport
      // `clipContent`: crop to the union box of what is drawn inside a container
      // (e.g. the org-chart tree inside its mostly empty pan/zoom canvas),
      // ignoring anything matching `exclude`, plus `padding` px.
      if (target.clipContent) {
        try {
          const box = await locate(page, target.clipContent).evaluate((root, opts) => {
            const excluded = opts.exclude ? [...root.querySelectorAll(opts.exclude)] : [];
            const rootBox = root.getBoundingClientRect();
            let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
            for (const el of root.querySelectorAll("*")) {
              if (el.children.length && el.tagName !== "svg") continue;
              if (excluded.some((ex) => ex.contains(el))) continue;
              const r = el.getBoundingClientRect();
              if (!r.width || !r.height) continue;
              if (r.right < rootBox.left || r.left > rootBox.right || r.bottom < rootBox.top || r.top > rootBox.bottom) continue;
              x1 = Math.min(x1, r.left); y1 = Math.min(y1, r.top); x2 = Math.max(x2, r.right); y2 = Math.max(y2, r.bottom);
            }
            const pad = opts.padding ?? 24;
            // padOutside: the padding may reach past the container (up to the viewport), for content that
            // sits flush against the container's edge.
            const lim = opts.padOutside ? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight } : rootBox;
            return {
              x: Math.max(lim.left, x1 - pad), y: Math.max(lim.top, y1 - pad),
              width: Math.min(lim.right, x2 + pad) - Math.max(lim.left, x1 - pad),
              height: Math.min(lim.bottom, y2 + pad) - Math.max(lim.top, y1 - pad),
            };
          }, { exclude: target.clipContent.exclude ?? null, padding: target.clipContent.padding, padOutside: !!target.clipContent.padOutside });
          if (box && box.width > 0 && box.height > 0) {
            await page.screenshot({ path: outPath, clip: box });
            shotRect = box;
            clipped = true;
          }
        } catch (err) {
          throw new Error(`clipContent failed: ${err.message.split("\n")[0]}`);
        }
        if (!clipped) throw new Error("clipContent found nothing to crop");
      }
      if (!clipped && target.clip) {
        try {
          let el = locate(page, target.clip);
          for (let i = 0; i < (target.clip.up ?? 0); i++) el = el.locator("xpath=..");
          const bb = await el.boundingBox({ timeout: 8_000 });
          if (!bb) throw new Error("element has no box");
          // `to`: grow the crop to also cover one or more other elements.
          for (const sel of [target.clip.to ?? []].flat()) {
            const end = await locate(page, sel).boundingBox({ timeout: 8_000 });
            if (!end) throw new Error("clip.to element has no box");
            const x0 = Math.min(bb.x, end.x), y0 = Math.min(bb.y, end.y);
            bb.width = Math.max(bb.x + bb.width, end.x + end.width) - x0;
            bb.height = Math.max(bb.y + bb.height, end.y + end.height) - y0;
            bb.x = x0; bb.y = y0;
          }
          const pad = target.clip.pad ?? 0;
          const vp = page.viewportSize() ?? target.viewport ?? VIEWPORT; // fitEnd may have grown the window
          // padTop: extra room above the element (a popover's trigger, a menu over a composer)
          const padTop = target.clip.padTop ?? pad;
          const x = Math.max(0, bb.x - pad), y = Math.max(0, bb.y - padTop);
          // maxWidth/maxHeight: keep only the top-left part of a large element (half-frame shots of <main>)
          const maxW = target.clip.maxWidth ?? Infinity, maxH = target.clip.maxHeight ?? Infinity;
          shotRect = { x, y, width: Math.min(vp.width - x, bb.width + 2 * pad, maxW), height: Math.min(vp.height - y, bb.y + bb.height + pad - y, maxH) };
          await page.screenshot({ path: outPath, clip: shotRect });
          clipped = true;
        } catch (err) {
          throw new Error(`clip failed: ${err.message.split("\n")[0]}`);
        }
      }
      if (!clipped) {
        await page.screenshot({ path: outPath });
      }
      await assertImageHasContent(page, outPath, target.minContent);
      // One fingerprint per target: the text is the same in both themes, so the first theme shot provides it.
      if (!texts.has(target.name)) texts.set(target.name, await visibleText(page, shotRect).catch(() => null));
      await rename(outPath, finalPath).catch(async (err) => {
        if (err.code !== "EXDEV") throw err;
        await copyFile(outPath, finalPath);
      });
      console.log(`capture: ok [${theme}] ${target.name} → ${file}`);
      stampedFiles.add(file);
      } catch (err) {
        if (attempt === 1) {
          retry = true;
          retried.push({ file, error: err.message.split("\n")[0] });
          console.warn(`capture: RETRY [${theme}] ${target.name} after: ${err.message.split("\n")[0]}`);
        } else {
          failures.push({ file, error: err.message.split("\n")[0] });
          console.error(`capture: FAIL [${theme}] ${target.name} (after one retry): ${err.message.split("\n")[0]}`);
        }
      } finally {
        await restoreFlags();
        if (target.classic) { await restoreShell(); await pruneCaptureActivity(captureStartedAt); }
      }

      await context.close();
      if (!retry) break;
     }
    }
  } finally {
    await browser.close();
  }

  // ── Stamp registry entries ────────────────────────────────────────────────
  if (failures.length) {
    console.error(`capture: ${failures.length} target(s) failed; their PNGs were left untouched and not stamped:`);
    for (const f of failures) console.error(`  - ${f.file}: ${f.error}`);
  }
  if (stamp && registry && sha && stampedFiles.size > 0) {
    registry.entries = registry.entries.map((entry) => {
      if (!stampedFiles.has(entry.file)) return entry;
      return {
        ...entry,
        captured_against: refName,
        captured_sha: sha,
      };
    });
    try {
      await writeFile(REGISTRY_PATH, JSON.stringify(registry, null, 2) + "\n", "utf8");
      console.log(`capture: stamped ${stampedFiles.size} registry entries (sha=${sha}).`);
    } catch (err) {
      console.warn("capture: could not write registry.json:", err.message);
    }
  }
  for (const [name, lines] of texts) if (!lines) texts.delete(name);
  return { ok: [...stampedFiles], failures, retried, texts: Object.fromEntries(texts) };
}

// ── CLI entry point ───────────────────────────────────────────────────────────

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const args = process.argv.slice(2);

  const get = (flag) => {
    const idx = args.indexOf(flag);
    return idx !== -1 ? args[idx + 1] : undefined;
  };
  const has = (flag) => args.includes(flag);

  const staleRaw = get("--stale");
  const opts = {
    all: has("--all"),
    only: get("--only"),
    theme: get("--theme") ?? "both",
    staleFiles: staleRaw ? staleRaw.split(",") : undefined,
    baseUrl: get("--base-url") ?? BASE_URL,
    phase: get("--phase") ?? "post-seed",
  };

  capture(opts).then((r) => { if (r?.failures?.length) process.exit(1); }).catch((err) => {
    console.error("capture failed:", err);
    process.exit(1);
  });
}
