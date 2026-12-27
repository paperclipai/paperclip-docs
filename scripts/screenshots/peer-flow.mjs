/**
 * peer-flow.mjs — the browser half of peer.mjs: connect the sender (Larkspoon) to the receiver
 * (Saltmarsh Studio) through the real UI, send one task across, and shoot the six
 * `connectors/paperclip-peer-*` images in light and dark.
 *
 * Uses the capture engine's checks (theme, app ready, no splash/skeleton/"Loading…", non-blank image) and
 * its fixed browser clock. The three in-flow images (paste, check link, approve) are shot from the one
 * browser context that performs the connection, switching theme in place; the other three are shot like
 * any capture target, in a fresh context per theme.
 *
 * Standalone, against two running instances (peer.mjs --serve):
 *   node scripts/screenshots/peer-flow.mjs --out <dir> [--theme light|dark|both] [--receiver-home <dir>]
 */
import { copyFile, mkdir, rename } from "node:fs/promises";
import { readFileSync, writeFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { NOW as STORY_NOW } from "./lib/story-time.mjs";
import { launchBrowser } from "./lib/browser.mjs";
import { PEER_SHOTS } from "./routes.mjs";
import { VIEWPORT, DEVICE_SCALE, SHOTS_DIR, REGISTRY_PATH, openInstanceDb } from "./config.mjs";
import {
  CAPTURE_CLOCK, themeInitScript, installEnvPathMasking, maskEnvPaths, waitForPageSettled,
  assertAppReady, assertImageHasContent, visibleText,
} from "./capture.mjs";

export { PEER_SHOTS };

/** The task Larkspoon's agent files on Saltmarsh Studio (content bible: Family Plans launch, Saltmarsh newsletter). */
const TASK = {
  title: "Book the Family Plans sponsor slot in issue 3",
  description: [
    "Larkspoon is launching Family Plans tomorrow and would like the sponsor slot in your next newsletter issue:",
    "",
    "- Copy and logo are attached to our launch kit, final price to follow.",
    "- Please confirm the send date.",
    "",
    "Filed by Lena at Larkspoon.",
  ].join("\n"),
};

/**
 * The account "you" use on the colleague's instance. Throw-away loopback instance, so a fixed demo password.
 * Nora is Larkspoon's owner in the content bible; on the receiver she is a separate user account.
 */
export const RECEIVER_ACCOUNT = { name: "Nora Lindqvist", email: "nora@larkspoon.example", password: "docs-screenshots-demo" };

const log = (m) => console.log(`peer: ${m}`);

async function json(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init.headers ?? {}) } });
  const text = await res.text();
  let body; try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (!res.ok) throw new Error(`${init.method ?? "GET"} ${url} → ${res.status}: ${String(text).slice(0, 300)}`);
  return body;
}

/** Session cookie for the receiver account (the receiver runs in authenticated mode). */
export async function signInCookie(baseUrl) {
  const res = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
    method: "POST", headers: { "content-type": "application/json", origin: baseUrl },
    body: JSON.stringify({ email: RECEIVER_ACCOUNT.email, password: RECEIVER_ACCOUNT.password }),
  });
  if (!res.ok) throw new Error(`sign-in on ${baseUrl} failed: ${res.status}`);
  return res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
}

async function companyByName(baseUrl, name, cookie) {
  const list = await json(`${baseUrl}/api/companies`, cookie ? { headers: { cookie } } : {});
  const c = list.find((x) => x.name === name);
  if (!c) throw new Error(`${baseUrl} has no company "${name}"`);
  return c;
}

/** Switch a live page to another theme the way a reload would see it (stored preference + media + class). */
async function setTheme(page, theme) {
  await page.emulateMedia({ colorScheme: theme });
  await page.evaluate((t) => {
    try { localStorage.setItem("paperclip.theme", t); } catch {}
    document.documentElement.classList.toggle("dark", t === "dark");
    document.documentElement.style.colorScheme = t;
  }, theme);
  await page.waitForTimeout(400);
}

export function createShooter({ outDir, themes, failures, ok, texts = {} }) {
  return async function shoot(page, name, theme, { shell = true, clip } = {}) {
    const file = `${theme}/${name}.png`;
    const finalPath = resolve(outDir, file);
    const tmp = resolve(os.tmpdir(), `paperclip-peer-${process.pid}-${file.replace(/[\\/]/g, "_")}`);
    try {
      await waitForPageSettled(page, name, shell);
      await page.waitForTimeout(500);
      await maskEnvPaths(page);
      await assertAppReady(page, { shell }, theme);
      const rect = clip ? await clip(page) : null;
      await page.screenshot({ path: tmp, ...(rect ? { clip: rect } : {}) });
      await assertImageHasContent(page, tmp);
      // The shot's text fingerprint (see capture.mjs visibleText); the first theme shot provides it.
      if (!(name in texts)) { const lines = await visibleText(page, rect).catch(() => null); if (lines) texts[name] = lines; }
      await mkdir(resolve(finalPath, ".."), { recursive: true });
      await rename(tmp, finalPath).catch(async (err) => { if (err.code !== "EXDEV") throw err; await copyFile(tmp, finalPath); });
      ok.push(file);
      log(`ok [${theme}] ${name}`);
    } catch (err) {
      failures.push({ file, error: err.message.split("\n")[0] });
      console.error(`peer: FAIL [${theme}] ${name}: ${err.message.split("\n")[0]}`);
    }
  };
}

/**
 * Crop box around the card that holds `start`: the nearest ancestor drawn as a card (a visible border) that
 * contains every text in `contains`, plus `pad` px on each side (clamped to the viewport).
 */
export function cardClip(start, { contains = [], pad = 16, extendTo } = {}) {
  return async (page) => {
    const el = typeof start === "function" ? start(page) : page.locator(start).first();
    const box = await el.evaluate((node, texts) => {
      for (let n = node; n && n !== document.body; n = n.parentElement) {
        const cs = getComputedStyle(n);
        const bordered = parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.borderLeftWidth) > 0 && cs.borderTopStyle !== "none";
        if (bordered && texts.every((t) => (n.innerText || "").includes(t))) {
          const r = n.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        }
      }
      return null;
    }, contains);
    if (!box) throw new Error(`no card around the crop anchor containing ${JSON.stringify(contains)}`);
    if (extendTo) {
      const r = await extendTo(page).boundingBox();
      const right = Math.max(box.x + box.width, r.x + r.width), bottom = Math.max(box.y + box.height, r.y + r.height);
      box.x = Math.min(box.x, r.x); box.y = Math.min(box.y, r.y); box.width = right - box.x; box.height = bottom - box.y;
    }
    const vp = page.viewportSize();
    const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad);
    return { x, y, width: Math.min(vp.width, box.x + box.width + pad) - x, height: Math.min(vp.height, box.y + box.height + pad) - y };
  };
}

/** The whole frame from the top down to `gap` px above (or, with `below`, below) the element `end(page)` finds. */
export function frameClip(end, { gap = 24, below = false } = {}) {
  return async (page) => {
    const r = await end(page).boundingBox();
    if (!r) throw new Error("frame crop anchor not visible");
    const vp = page.viewportSize();
    const bottom = below ? r.y + r.height + gap : r.y - gap;
    return { x: 0, y: 0, width: vp.width, height: Math.min(vp.height, Math.round(bottom)) };
  };
}

async function newContext(browser, theme, { receiverUrl, receiverCookie }) {
  const context = await browser.newContext({
    viewport: VIEWPORT, deviceScaleFactor: DEVICE_SCALE, colorScheme: theme,
    locale: "en-US", timezoneId: "UTC", reducedMotion: "reduce",
  });
  await context.addInitScript(themeInitScript(theme));
  await installEnvPathMasking(context);
  // Signed in on the receiver as the account that approves the connection (the sender is a local instance).
  // One sign-in per run: the receiver rate-limits repeated sign-ins.
  await context.addCookies(receiverCookie.split("; ").filter(Boolean).map((pair) => {
    const i = pair.indexOf("=");
    return { name: pair.slice(0, i), value: pair.slice(i + 1), url: receiverUrl };
  }));
  return context;
}

async function newPage(context) {
  const page = await context.newPage();
  await page.clock.setFixedTime(CAPTURE_CLOCK);
  // Keep Recents as seeded (same as capture.mjs).
  await page.route(/\/api\/companies\/[^/]+\/recent-tasks\/me$/, (r) => (r.request().method() === "POST"
    ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ entry: null }) }) : r.fallback()));
  return page;
}

async function open(page, url, readyText) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForFunction(() => (document.body?.innerText || "").trim().length > 40, null, { timeout: 45_000 });
  if (readyText) await page.getByText(readyText).first().waitFor({ state: "visible", timeout: 60_000 });
}

/** One static page, shot in a fresh context per theme. `prepare(page)` runs after load (open a tab, …). */
async function shootStatic(browser, shoot, themes, name, url, { readyText, prepare, shell, clip } = {}) {
  for (const theme of themes) {
    const context = await newContext(browser, theme, shoot.receiver);
    try {
      const page = await newPage(context);
      await open(page, url, readyText);
      if (prepare) await prepare(page);
      await shoot(page, name, theme, { shell, clip });
    } catch (err) {
      console.error(`peer: FAIL [${theme}] ${name}: ${err.message.split("\n")[0]}`);
      shoot.failures?.push({ file: `${theme}/${name}.png`, error: err.message.split("\n")[0] });
    } finally {
      await context.close();
    }
  }
}

/** Shoot the current page in every theme, then put it back in the first one. */
async function shootInPlace(page, shoot, themes, name, opts) {
  for (const theme of themes) {
    await setTheme(page, theme);
    await shoot(page, name, theme, opts);
  }
  await setTheme(page, themes[0]);
}

/** The newest connection on the sender that points at the receiver's address. */
async function findConnection(senderUrl, larkspoon, mcpUrl) {
  const body = await json(`${senderUrl}/api/companies/${larkspoon.id}/tools/connections`);
  const list = (body.connections ?? body).filter((c) => c.transportConfig?.url === mcpUrl && c.status === "active");
  list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  if (!list[0]) throw new Error(`no active connection to ${mcpUrl} on the sender`);
  return list[0];
}

/** One JSON-RPC call to an MCP endpoint (answers come back as JSON or as one SSE event). */
async function mcp(url, token, id, method, params) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${token}`, "mcp-protocol-version": "2025-03-26" },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });
  const text = await res.text();
  const payload = text.trimStart().startsWith("{") ? text : (/^data: (.*)$/m.exec(text)?.[1] ?? text);
  const msg = JSON.parse(payload);
  if (!res.ok || msg.error) throw new Error(`MCP ${method} → ${res.status}: ${text.slice(0, 300)}`);
  return msg.result;
}

/** Text content of a tool result, parsed as JSON when it is JSON. */
function toolResult(result, tool) {
  if (result?.isError) throw new Error(`${tool} failed: ${JSON.stringify(result.content).slice(0, 300)}`);
  if (result?.structuredContent) return result.structuredContent;
  const text = (result?.content ?? []).map((c) => c.text ?? "").join("");
  try { return JSON.parse(text); } catch { return text; }
}

/**
 * Call the connection's create-task tool the way an outside MCP client does: through a named MCP gateway on
 * the sender (its access profile is the connection's own) with a gateway client token. No agent run is
 * involved; on the receiver the task is created by the account that approved the connection.
 */
async function sendTask(senderUrl, larkspoon, connection) {
  const { profiles } = await json(`${senderUrl}/api/companies/${larkspoon.id}/tools/profiles`);
  const profile = profiles.find((p) => p.metadata?.connectionId === connection.id && p.status === "active");
  if (!profile) throw new Error(`no access profile for connection ${connection.id}`);
  const gateway = await json(`${senderUrl}/api/companies/${larkspoon.id}/tools/gateways`, {
    method: "POST",
    body: JSON.stringify({ name: `Saltmarsh handoff ${connection.id.slice(0, 8)}`, profileId: profile.id, defaultProfileMode: "gateway_only", contextScopeType: "company" }),
  });
  const { token } = await json(`${senderUrl}/api/tool-gateway/gateways/${gateway.id}/tokens`, {
    method: "POST",
    body: JSON.stringify({ companyId: larkspoon.id, name: "saltmarsh-handoff", clientLabel: "saltmarsh-handoff", ownerNote: "",
      allowedActions: ["tools/list", "tools/call"], expiresAt: new Date(Date.now() + 86_400_000).toISOString() }),
  });
  let url = `${senderUrl}${gateway.endpointPath}`;
  const probe = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  if (probe.status === 404) url = `${senderUrl}/api${gateway.endpointPath}`;
  await mcp(url, token, 1, "initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "docs-screenshots", version: "1" } });
  const { tools } = await mcp(url, token, 2, "tools/list", {});
  const tool = (suffix) => {
    const t = tools.find((x) => x.name.endsWith(`:${suffix}`));
    if (!t) throw new Error(`gateway lists no ${suffix} tool`);
    return t.name;
  };
  const createName = tool("paperclip-create-task");
  log(`create-task tool: ${createName}`);
  const info = toolResult(await mcp(url, token, 3, "tools/call", { name: tool("paperclip-connection"), arguments: {} }), "paperclip_connection");
  const companyId = info?.company?.id ?? info?.companyId ?? info?.organization?.id
    ?? /"(?:companyId|id)"\s*:\s*"([0-9a-f-]{36})"/.exec(JSON.stringify(info))?.[1];
  if (!companyId) throw new Error(`paperclip_connection returned no company id: ${JSON.stringify(info).slice(0, 300)}`);
  const created = toolResult(await mcp(url, token, 4, "tools/call", {
    name: createName,
    arguments: { companyId, requestId: randomUUID(), title: TASK.title, description: TASK.description },
  }), "paperclip_create_task");
  log(`task created: ${JSON.stringify(created).slice(0, 200)}`);
  return { createName, created };
}

/**
 * The task was created at wall-clock time; the story's "now" (and the browser clock) is earlier the same day.
 * Date it a few minutes before the story's now, as the seed's finalize phase does for everything it writes.
 */
async function dateTaskOntoStory(home, issueId) {
  const sql = openInstanceDb(home);
  try {
    const at = new Date(STORY_NOW.getTime() - 4 * 60_000);
    await sql`update issues set created_at = ${at}, updated_at = ${at} where id = ${issueId}`;
    await sql`update issue_comments set created_at = ${at}, updated_at = ${at} where issue_id = ${issueId}`.catch(() => {});
    await sql`update activity_log set created_at = ${at} where entity_id = ${String(issueId)}`;
  } finally {
    await sql.end();
  }
}

export async function shootPeer({ receiverUrl, senderUrl, homes, theme = "both", outDir = SHOTS_DIR }) {
  const themes = theme === "both" ? ["light", "dark"] : [theme];
  const failures = [], ok = [], texts = {};
  const shoot = createShooter({ outDir, themes, failures, ok, texts });
  shoot.failures = failures;
  const receiverCookie = await signInCookie(receiverUrl);
  shoot.receiver = { receiverUrl, receiverCookie };
  const saltmarsh = await companyByName(receiverUrl, "Saltmarsh Studio", receiverCookie);
  const larkspoon = await companyByName(senderUrl, "Larkspoon");
  const SAL = saltmarsh.issuePrefix, LAR = larkspoon.issuePrefix;
  const mcpUrl = `${receiverUrl}/mcp/paperclip`;
  const browser = await launchBrowser();
  try {
    // 1. Receiver: the address to copy.
    await shootStatic(browser, shoot, themes, PEER_SHOTS[0], `${receiverUrl}/${SAL}/apps/assistant-connection`, {
      readyText: "Set up manually",
      prepare: async (page) => {
        await page.getByText("Set up manually").first().click();
        await page.getByRole("tab", { name: "Other" }).click();
        await page.getByText(mcpUrl).first().waitFor({ state: "visible", timeout: 10_000 });
      },
      // Ends above the "Your connected assistants" list.
      clip: frameClip((p) => p.getByText("Your connected assistants").first()),
    });

    // 2-4. Sender: paste, check link; receiver: approve. One context carries the whole OAuth round trip.
    const context = await newContext(browser, themes[0], shoot.receiver);
    const page = await newPage(context);
    let connectionUrl = null;
    try {
      await open(page, `${senderUrl}/${LAR}/apps/byo`, "Connect your own MCP server");
      const input = page.getByLabel("MCP server URL").first();
      await input.fill(mcpUrl);
      // A pasted address leaves the caret, and the field's scroll, at its end; show it from the start.
      await input.evaluate((el) => { el.blur(); el.setSelectionRange(0, 0); el.scrollLeft = 0; });
      await page.mouse.move(0, 0);
      await shootInPlace(page, shoot, themes, PEER_SHOTS[1], {
        clip: cardClip((p) => p.getByLabel("MCP server URL").first(), { contains: ["Connect your own MCP server"] }) });
      await page.getByRole("button", { name: "Continue" }).click();
      await page.getByRole("button", { name: "Check link" }).waitFor({ state: "visible", timeout: 30_000 });
      await page.getByText("Unverified server").first().waitFor({ state: "visible", timeout: 10_000 });
      await shootInPlace(page, shoot, themes, PEER_SHOTS[2], {
        clip: frameClip((p) => p.getByRole("button", { name: "Check link" }), { below: true, gap: 40 }) });
      const popupPromise = context.waitForEvent("page", { timeout: 30_000 }).catch(() => null);
      await page.getByRole("button", { name: "Check link" }).click();
      let consent = await popupPromise;
      if (!consent) consent = page; // same-tab sign-in
      await consent.clock.setFixedTime(CAPTURE_CLOCK).catch(() => {});
      await consent.getByRole("button", { name: "Connect organization" }).waitFor({ state: "visible", timeout: 60_000 });
      await consent.setViewportSize(VIEWPORT);
      await shootInPlace(consent, shoot, themes, PEER_SHOTS[3], { shell: false,
        clip: cardClip((p) => p.getByRole("button", { name: "Connect organization" }), { contains: ["Organization", "Cancel"], pad: 24 }) });
      await consent.getByRole("button", { name: "Connect organization" }).click();
      // Back on the sender: the flow lands on the new connection.
      await page.waitForURL(/\/apps\/(?!byo)/, { timeout: 90_000 }).catch(() => {});
      connectionUrl = page.url();
      log(`connected; sender at ${connectionUrl}`);
    } finally {
      await context.close();
    }

    // 5. Sender: the new connection's Permissions page.
    const connection = await findConnection(senderUrl, larkspoon, mcpUrl);
    log(`connection "${connection.name}" (${connection.id})`);
    await shootStatic(browser, shoot, themes, PEER_SHOTS[4], `${senderUrl}/${LAR}/apps/${connection.id}/permissions`, {
      readyText: "Agent instructions",
      // Ends above the Actions list, which runs past the fold.
      clip: frameClip((p) => p.getByRole("button", { name: "Refresh actions" })),
    });

    // 6. A task sent through the connection, then the receiver's task page.
    const sent = await sendTask(senderUrl, larkspoon, connection);
    const issues = await json(`${receiverUrl}/api/companies/${saltmarsh.id}/issues?q=${encodeURIComponent(TASK.title)}`, { headers: { cookie: receiverCookie } });
    const issue = (issues.items ?? issues).find((i) => i.title === TASK.title);
    if (!issue) throw new Error("the sent task did not arrive on the receiver");
    log(`arrived as ${issue.identifier}`);
    if (homes?.receiver) await dateTaskOntoStory(homes.receiver, issue.id);
    await shootStatic(browser, shoot, themes, PEER_SHOTS[5], `${receiverUrl}/${SAL}/issues/${issue.identifier}`, {
      readyText: TASK.title,
    });
    return { failures, ok, texts, saltmarsh, larkspoon, connectionUrl, connection: connection.name, tool: sent.createName, issue: issue.identifier };
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const flag = (f) => { const i = args.indexOf(f); return i === -1 ? undefined : args[i + 1]; };
  shootPeer({
    receiverUrl: `http://localhost:${process.env.PEER_RECEIVER_PORT ?? 3201}`,
    senderUrl: `http://localhost:${process.env.PEER_SENDER_PORT ?? 3202}`,
    theme: flag("--theme") ?? "both",
    outDir: flag("--out") ?? SHOTS_DIR,
    homes: { receiver: flag("--receiver-home") },
  }).then((r) => { console.log(JSON.stringify({ failures: r.failures, ok: r.ok, connection: r.connection, tool: r.tool, issue: r.issue }, null, 2)); if (r.failures.length) process.exitCode = 1; })
    .catch((err) => { console.error(err); process.exit(1); });
}
