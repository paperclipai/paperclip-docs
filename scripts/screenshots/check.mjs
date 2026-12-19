#!/usr/bin/env node
/**
 * check.mjs — the dry capture: shoot every target against one product commit, change nothing in this repo,
 * and report what broke and which committed images no longer match the product.
 *
 *   npm run screenshots:check -- --at <sha|tag>
 *
 * It prepares the pipeline's own checkout at that commit (lib/checkout.mjs), runs the full capture and the
 * two-instance capture into a scratch directory, and compares the result with the committed images
 * (compare.mjs). Without `--at` it captures from the checkout `PAPERCLIP_REPO` names, as it stands.
 *
 * Flags:
 *   --at ref       product commit, tag or branch to check against
 *   --only a,b     only targets whose name contains a or b (skips the two-instance capture)
 *   --no-peer      skip the two-instance capture
 *   --any-time     run outside the capture window (dates on screen are then off by a day; see README)
 *   --adopt-new    with --only: after a clean check, copy the images of targets that have no committed image
 *                  yet into the docs tree, with a registry entry and a text fingerprint. Never replaces an
 *                  existing image: those are recaptured on a release branch only.
 *   --json         print the result as JSON instead of the report
 *
 * It can run beside other work in this repository: it captures from a copy of the pipeline taken at the start,
 * on a port and with files of its own.
 *
 * Output: <cache>/screenshots-dry/<sha>-<time>/ with the images, run.log, peer.log, check.json and check.md;
 * <cache>/screenshots-dry/latest.json names the newest one. <cache> is PAPERCLIP_SYNC_CACHE_DIR or
 * /tmp/paperclip-sync, the directory the sync tooling uses.
 *
 * Exit code:
 *   0  every target was shot and matches its committed image
 *   1  targets failed, or images differ (the report says which)
 *   2  the check could not run (no checkout, outside the capture window, the run died): nothing was measured
 */
import "./lib/local-env.mjs";
import { spawnSync } from "node:child_process";
import { closeSync, cpSync, existsSync, mkdirSync, openSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (f) => { const i = args.indexOf(f); return i === -1 ? undefined : args[i + 1]; };
const has = (f) => args.includes(f);
const CACHE = process.env.PAPERCLIP_SYNC_CACHE_DIR || "/tmp/paperclip-sync";
const ROOT = join(CACHE, "screenshots-dry");

const startedAt = new Date().toISOString();
/** What the last attempt came to, for SCREENSHOTS_PENDING.md: a check that cannot run must not go unnoticed. */
function recordAttempt(ok, reason = null) {
  if (flag("--only")) return;
  mkdirSync(ROOT, { recursive: true });
  writeFileSync(join(ROOT, "last-attempt.json"), JSON.stringify({ at: flag("--at") ?? process.env.PAPERCLIP_REPO ?? null, when: startedAt, ok, reason }, null, 2) + "\n");
}
function cannotRun(message) {
  console.error(`check: could not run: ${message}`);
  recordAttempt(false, message);
  process.exit(2);
}
const tail = (file, n = 12) => (existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").slice(-n).join("\n") : "(no log)");

// 1. The checkout.
let repo = process.env.PAPERCLIP_REPO;
if (flag("--at")) {
  const { prepareCheckout } = await import("./lib/checkout.mjs");
  try {
    const c = prepareCheckout({ at: flag("--at"), log: (m) => console.log(m) });
    repo = c.dir;
  } catch (err) {
    cannotRun(err.message);
  }
}
if (!repo || !existsSync(join(repo, ".git"))) cannotRun("no product checkout: pass --at <sha|tag>, or set PAPERCLIP_REPO");
const sha = spawnSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).stdout.trim();
if (!sha) cannotRun(`${repo} is not a git checkout`);
process.env.PAPERCLIP_REPO = repo; // before config.mjs is first imported below: it reads the checkout's path once

const dir = join(ROOT, `${sha.slice(0, 10)}-${new Date().toISOString().slice(0, 16).replace(/[-:]/g, "").replace("T", "-")}`);
mkdirSync(dir, { recursive: true });
// A check can run next to another capture (a nightly run shoots one new target while the full check is
// still going): its own port, its own instance home, its own seed-id file.
const { isPortFree } = await import("./config.mjs");
const firstPort = Number(process.env.PAPERCLIP_SCREENSHOT_PORT ?? 3197);
let port = null;
for (let p = firstPort; p < firstPort + 40 && port === null; p++) {
  if (p === 3201 || p === 3202) continue; // the two-instance capture's fixed addresses
  if (await isPortFree(p)) port = p;
}
if (port === null) cannotRun(`no free port from ${firstPort} up for the capture instance`);
const env = { ...process.env, PAPERCLIP_REPO: repo, PAPERCLIP_SCREENSHOT_PORT: String(port), PAPERCLIP_SCREENSHOT_SEED_IDS: join(dir, "seed-ids.json") };
delete env.PAPERCLIP_SCREENSHOT_HOME; // every run gets its own throw-away instance home

// Freeze the pipeline. The capture takes most of an hour and usually runs beside an agent that switches
// branches, merges and edits in this working tree. It runs from a copy taken now, so none of that can change
// what is being run; the comparison code and the text baseline are loaded now for the same reason.
const frozen = join(dir, "pipeline/scripts/screenshots");
const modules = resolve(here, "../../node_modules");
if (!existsSync(modules)) cannotRun("node_modules is missing in the docs repo: run npm ci");
cpSync(here, frozen, { recursive: true, filter: (src) => basename(src) !== ".seed-ids.json" });
symlinkSync(modules, join(dir, "pipeline/node_modules"));
const { compareDryRun, renderMeasured } = await import("./compare.mjs");
const { readBaseline } = await import("./lib/fingerprint.mjs");
const baseline = readBaseline();

function runLogged(script, scriptArgs, logName) {
  const logFile = join(dir, logName);
  const fd = openSync(logFile, "a");
  const r = spawnSync(process.execPath, [join(frozen, script), ...scriptArgs], { env, stdio: ["ignore", fd, fd], timeout: 3 * 3600_000 });
  closeSync(fd);
  return { status: r.status, logFile };
}

// 2. The capture.
console.log(`check: capturing against ${sha.slice(0, 10)} into ${dir} (about 45 minutes for the full set)…`);
const main = runLogged("run.mjs", ["--out", dir, ...(flag("--only") ? ["--only", flag("--only")] : []), ...(has("--any-time") ? ["--any-time"] : [])], "run.log");
if (!existsSync(join(dir, "result.json"))) {
  cannotRun(`${main.status === 2 ? "outside the capture window, or the checkout is not usable" : `run.mjs exited ${main.status} without a result`}\n${tail(main.logFile)}`);
}

// 3. The two-instance capture.
if (!has("--no-peer") && !flag("--only")) {
  console.log("check: capturing the two-instance shots…");
  const peer = runLogged("peer.mjs", ["--out", dir], "peer.log");
  if (!existsSync(join(dir, "peer-result.json"))) {
    writeFileSync(join(dir, "peer-result.json"), JSON.stringify({ captured: [], failures: [], error: `peer.mjs exited ${peer.status} without a result; see ${peer.logFile}` }, null, 2) + "\n");
    writeFileSync(join(dir, "peer-text.json"), "{}\n");
  }
}

// 4. The comparison.
const result = compareDryRun(dir, { baseline });
// Mark what the previous full check did not report, so a nightly run can tell today's news from yesterday's.
const previous = (() => {
  try {
    const latest = JSON.parse(readFileSync(join(ROOT, "latest.json"), "utf8"));
    return JSON.parse(readFileSync(join(latest.dir, "check.json"), "utf8"));
  } catch {
    return null;
  }
})();
if (previous) {
  const failedBefore = new Set(previous.failed.map((f) => f.name));
  const changedBefore = new Map(previous.changed.map((c) => [c.name, JSON.stringify([c.text ?? null, c.size ?? null])]));
  for (const f of result.failed) f.new = !failedBefore.has(f.name);
  for (const c of result.changed) c.new = changedBefore.get(c.name) !== JSON.stringify([c.text ?? null, c.size ?? null]);
}
writeFileSync(join(dir, "check.json"), JSON.stringify(result, null, 2) + "\n");
writeFileSync(join(dir, "check.md"), renderMeasured(result) + "\n");
// A partial check (--only) is not the state of the whole set, so it does not become "latest".
if (!flag("--only")) {
  writeFileSync(join(ROOT, "latest.json"), JSON.stringify({
    dir, parent_sha: result.parent_sha, finished_at: result.finished_at, clean: result.clean,
    targets: result.targets, failed: result.failed.length, changed: result.changed.length, with_peer: existsSync(join(dir, "peer-result.json")),
  }, null, 2) + "\n");
}

recordAttempt(true);

// 5. New targets: their first images come from this check.
let adopted = false;
if (has("--adopt-new")) {
  if (!flag("--only")) cannotRun("--adopt-new needs --only <the new target's name>");
  const fresh = result.changed.filter((c) => c.reasons.length === 1 && c.reasons[0] === "new");
  const blocked = result.failed.length || result.changed.length !== fresh.length || result.seed_failures.length || result.not_shot.length;
  if (blocked || !fresh.length) {
    console.error(`check: nothing adopted: ${fresh.length ? "the check is not clean apart from the new target(s)" : "no target without a committed image was shot"}.`);
  } else {
    const { copyFileSync } = await import("node:fs");
    const { SHOTS_DIR } = await import("./config.mjs");
    const { stampRegistry } = await import("./capture.mjs");
    const { updateBaseline } = await import("./lib/fingerprint.mjs");
    const texts = JSON.parse(readFileSync(join(dir, "text.json"), "utf8"));
    const files = [];
    for (const c of fresh) for (const theme of ["light", "dark"]) {
      const file = `${theme}/${c.name}.png`;
      if (!existsSync(join(dir, file)) || existsSync(join(SHOTS_DIR, file))) continue;
      mkdirSync(dirname(join(SHOTS_DIR, file)), { recursive: true });
      copyFileSync(join(dir, file), join(SHOTS_DIR, file));
      files.push(file);
    }
    spawnSync(process.execPath, [resolve(here, "sync-registry.mjs")], { stdio: "inherit" });
    const stamped = await stampRegistry(files);
    updateBaseline(Object.fromEntries(fresh.filter((c) => c.name in texts).map((c) => [c.name, texts[c.name]])));
    console.log(`check: adopted ${files.length} new image(s) for ${fresh.map((c) => c.name).join(", ")} (${stamped} registry entries stamped).`);
    adopted = files.length > 0;
  }
}

if (has("--json")) console.log(JSON.stringify({ dir, ...result }, null, 2));
else {
  console.log(renderMeasured(result));
  console.log(`check: ${result.clean ? "clean" : adopted ? "the new target shot and its images were adopted" : "NOT clean"}. Images, logs, check.json and check.md are in ${dir}`);
}
// A new target that shot and was adopted is the wanted outcome of --adopt-new, not a difference.
process.exit(result.clean || adopted ? 0 : 1);
