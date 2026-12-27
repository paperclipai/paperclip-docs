/**
 * peer.mjs — the "connect two Paperclip instances" screenshots (docs/how-to/connect-two-paperclip-instances.md).
 *
 * The page needs two instances, so it runs apart from run.mjs:
 *   - receiver ("your colleague's instance"): Saltmarsh Studio only, seeded until its tasks SAL-1..SAL-5
 *     exist, on http://localhost:3201;
 *   - sender ("your instance"): Larkspoon only, on http://localhost:3202.
 * Both are throw-away offline instances from lib/instance.mjs (scheduler off, telemetry off, agent CLIs
 * stubbed), each with PAPERCLIP_PUBLIC_URL set to its own loopback address.
 *
 * The receiver's assistant connection needs real user accounts, so after seeding (local mode, like every
 * pipeline instance) it is restarted in authenticated mode and taken over the way the product moves a local
 * instance to accounts: sign up as Nora Lindqvist and open the one-time board-claim link the server prints.
 *
 * The connection is made through the real UI in one browser: the sender's "Connect your own MCP server"
 * flow, OAuth on the receiver, back to the sender. The task that arrives on the receiver is created through
 * that connection by calling its tool over the sender's tool gateway, as an agent's MCP client does; no
 * agent run starts and nothing leaves loopback.
 *
 *   npm run screenshots:peer                     boot both, seed, connect, capture, stop both
 *   node scripts/screenshots/peer.mjs --serve    boot and seed both, then stay up (Ctrl-C stops both)
 *   node scripts/screenshots/peer.mjs --theme light|dark|both   (default both)
 *   node scripts/screenshots/peer.mjs --keep     keep both instance homes
 *   node scripts/screenshots/peer.mjs --at ref   capture from the pipeline's own checkout of that commit or tag
 *   node scripts/screenshots/peer.mjs --out dir  dry run: images, `peer-text.json` and `peer-result.json` go to
 *                                                `dir`; the docs images, registry and text baseline stay as they are
 *
 * Environment: PAPERCLIP_REPO, PAPERCLIP_SCREENSHOT_NODE, PAPERCLIP_SCREENSHOT_CHROMIUM as for run.mjs.
 * PEER_RECEIVER_PORT (3201), PEER_SENDER_PORT (3202): the page names these addresses, so keep the defaults.
 * PEER_RECEIVER_HOME, PEER_SENDER_HOME: instance homes (default: new temp dirs).
 */
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, existsSync, createWriteStream, readFileSync, writeFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (f) => { const i = args.indexOf(f); return i === -1 ? undefined : args[i + 1]; };
const has = (f) => args.includes(f);

// --at: prepare the product checkout once, in the parent; the two instance children inherit PAPERCLIP_REPO.
if (flag("--at") && !flag("--instance")) {
  const { prepareCheckout } = await import("./lib/checkout.mjs");
  try {
    process.env.PAPERCLIP_REPO = prepareCheckout({ at: flag("--at") }).dir;
  } catch (err) {
    console.error(`peer: ${err.message}`);
    process.exit(2);
  }
}

/** What each instance holds. */
const ROLES = {
  receiver: { company: "saltmarsh", until: "sal-tasks", authenticated: true },
  sender: { company: "larkspoon", until: null },
};

/** Sign up (or in) as the demo account, then claim the board with the link from the server log. */
async function ensureClaimedAccount(baseUrl, serverLog) {
  const { RECEIVER_ACCOUNT: account } = await import("./peer-flow.mjs");
  const headers = { "content-type": "application/json", origin: baseUrl };
  let res = await fetch(`${baseUrl}/api/auth/sign-in/email`, { method: "POST", headers, body: JSON.stringify({ email: account.email, password: account.password }) });
  if (!res.ok) {
    res = await fetch(`${baseUrl}/api/auth/sign-up/email`, { method: "POST", headers, body: JSON.stringify(account) });
    if (!res.ok) throw new Error(`sign-up on ${baseUrl} failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
  }
  const cookie = res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  // The claim link is printed once per boot while local-board is still the only admin.
  const text = readFileSync(serverLog, "utf8").replace(/\x1b\[[0-9;]*m/g, "");
  const links = [...text.matchAll(/\/board-claim\/([a-f0-9]+)\?code=([a-f0-9]+)/g)];
  const last = links.at(-1);
  if (!last) { console.log("peer: no board-claim link in this boot (already claimed)"); return; }
  const claim = await fetch(`${baseUrl}/api/board-claim/${last[1]}/claim`, { method: "POST", headers: { ...headers, cookie }, body: JSON.stringify({ code: last[2] }) });
  const body = await claim.text();
  if (!claim.ok && !/no longer available|not found/i.test(body)) throw new Error(`board claim failed: ${claim.status} ${body.slice(0, 200)}`);
  console.log(`peer: board claim → ${claim.status} ${body.slice(0, 120)}`);
}

// ── Child: one instance ──────────────────────────────────────────────────────
// Runs with PAPERCLIP_SCREENSHOT_PORT/HOME set by the parent, so every pipeline module points at it.
if (flag("--instance")) {
  const role = ROLES[flag("--instance")];
  const { startInstance } = await import("./lib/instance.mjs");
  const { COMPANIES } = await import("./seed/index.mjs");
  const { runSeed } = await import("./lib/engine.mjs");
  const port = process.env.PAPERCLIP_SCREENSHOT_PORT;
  let instance = null;
  const stop = async (code) => { if (instance) await instance.stop(); process.exit(code); };
  process.on("SIGTERM", () => stop(0));
  process.on("SIGINT", () => stop(0));
  const home = process.env.PAPERCLIP_SCREENSHOT_HOME;
  const env = { PAPERCLIP_PUBLIC_URL: `http://localhost:${port}` };
  try {
    instance = await startInstance({ home, reuse: has("--reuse"), env });
    console.log("PEER_BOOTED");
    if (!has("--skip-seed")) {
      const company = (await COMPANIES[role.company]()).default;
      await runSeed(company, { until: role.until });
    }
    if (role.authenticated) {
      // The receiver's assistant connection needs real user accounts. Take the product's own path from a
      // local instance to an authenticated one: restart in authenticated mode, sign up, open the one-time
      // board-claim link the server prints, which makes the new account the owner of the existing company.
      await instance.stop();
      instance = await startInstance({ home, reuse: true, env: { ...env, PAPERCLIP_DEPLOYMENT_MODE: "authenticated" } });
      await ensureClaimedAccount(`http://localhost:${port}`, instance.paths.serverLog);
    }
    console.log("PEER_SEEDED");
  } catch (err) {
    console.error(`PEER_FAILED ${err.message}`);
    await stop(1);
  }
  await new Promise(() => {});
}

// ── Parent: both instances, the connection, the captures ─────────────────────
const RECEIVER_PORT = Number(process.env.PEER_RECEIVER_PORT ?? 3201);
const SENDER_PORT = Number(process.env.PEER_SENDER_PORT ?? 3202);
export const RECEIVER_URL = `http://localhost:${RECEIVER_PORT}`;
export const SENDER_URL = `http://localhost:${SENDER_PORT}`;
const homes = {
  receiver: process.env.PEER_RECEIVER_HOME || mkdtempSync(resolve(tmpdir(), "paperclip-docs-peer-receiver-")),
  sender: process.env.PEER_SENDER_HOME || mkdtempSync(resolve(tmpdir(), "paperclip-docs-peer-sender-")),
};
const keep = has("--keep") || has("--serve") || has("--reuse");

const children = {};
function startChild(role, port) {
  const home = homes[role];
  mkdirSync(home, { recursive: true });
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), "--instance", role,
    ...(has("--reuse") ? ["--reuse"] : []), ...(has("--skip-seed") ? ["--skip-seed"] : [])], {
    env: { ...process.env, PAPERCLIP_SCREENSHOT_PORT: String(port), PAPERCLIP_SCREENSHOT_HOME: home },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const log = createWriteStream(resolve(home, "peer-child.log"), { flags: "a" });
  const waiters = [];
  let failed = null;
  const seen = new Set();
  const onLine = (line) => {
    log.write(line + "\n");
    const m = /^PEER_(BOOTED|SEEDED|FAILED)/.exec(line);
    if (m) { seen.add(m[1]); if (m[1] === "FAILED") failed = line; for (const w of waiters) w(); }
  };
  for (const stream of [child.stdout, child.stderr]) {
    let buf = "";
    stream.on("data", (d) => { buf += d; let i; while ((i = buf.indexOf("\n")) >= 0) { onLine(buf.slice(0, i)); buf = buf.slice(i + 1); } });
  }
  let exited = false;
  child.on("exit", (code) => { exited = true; if (!seen.has("SEEDED") && !failed) failed = `${role} exited (${code})`; for (const w of waiters) w(); });
  const until = (marker) => new Promise((res, rej) => {
    const check = () => { if (seen.has(marker)) res(); else if (failed) rej(new Error(`${role}: ${failed}; log ${log.path}`)); };
    waiters.push(check); check();
  });
  const stop = async () => {
    if (exited) return;
    child.kill("SIGTERM");
    for (let i = 0; i < 60 && !exited; i++) await new Promise((r) => setTimeout(r, 250));
    if (!exited) child.kill("SIGKILL");
  };
  console.log(`peer: ${role} on ${role === "receiver" ? RECEIVER_URL : SENDER_URL} (home ${home}, log ${log.path})`);
  children[role] = { until, stop, home };
  return children[role];
}

let stopping = false;
async function teardown(code) {
  if (stopping) return;
  stopping = true;
  console.log("peer: stopping both instances…");
  await Promise.all(Object.values(children).map((c) => c.stop()));
  for (const home of Object.values(homes)) {
    if (!keep && existsSync(home)) rmSync(home, { recursive: true, force: true });
  }
  console.log(keep ? `peer: kept homes ${Object.values(homes).join(", ")}` : "peer: removed both instance homes");
  process.exit(code);
}

// Compare real paths: check.mjs runs a copy under /tmp, which macOS resolves to /private/tmp in import.meta.url.
const isMain = !!process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain && !flag("--instance")) {
  process.on("SIGINT", () => teardown(130));
  process.on("SIGTERM", () => teardown(143));
  const t0 = Date.now();
  let code = 0;
  const dryDir = flag("--out") ? resolve(flag("--out")) : null;
  if (dryDir) mkdirSync(dryDir, { recursive: true });
  const outcome = { captured: [], failures: [], texts: {}, error: null };
  try {
    // One after the other: each boot picks a free Postgres port, and two scans at once could pick the same one.
    const receiver = startChild("receiver", RECEIVER_PORT);
    await receiver.until("BOOTED");
    const sender = startChild("sender", SENDER_PORT);
    await Promise.all([receiver.until("SEEDED"), sender.until("SEEDED")]);
    console.log(`peer: both instances seeded after ${Math.round((Date.now() - t0) / 1000)} s`);
    if (has("--serve")) {
      console.log(`peer: serving ${RECEIVER_URL} (Saltmarsh Studio) and ${SENDER_URL} (Larkspoon); Ctrl-C stops both`);
      await new Promise(() => {});
    }
    const { shootPeer } = await import("./peer-flow.mjs");
    const r = await shootPeer({ receiverUrl: RECEIVER_URL, senderUrl: SENDER_URL, homes, theme: flag("--theme") ?? "both", ...(dryDir ? { outDir: dryDir } : {}) });
    Object.assign(outcome, { captured: r.ok, failures: r.failures, texts: r.texts });
    if (r.failures.length) code = 1;
    if (!dryDir) {
      // A real capture: the images are in the docs tree, so record what they were shot from.
      const { stampRegistry } = await import("./capture.mjs");
      const { updateBaseline } = await import("./lib/fingerprint.mjs");
      const stamped = await stampRegistry(r.ok);
      updateBaseline(r.texts);
      console.log(`peer: stamped ${stamped} registry entries; text baseline updated for ${Object.keys(r.texts).length} shot(s).`);
    }
  } catch (err) {
    console.error(`peer: FAILED: ${err.message}`);
    outcome.error = err.message;
    code = 1;
  }
  if (dryDir) {
    const { texts, ...rest } = outcome;
    writeFileSync(resolve(dryDir, "peer-text.json"), JSON.stringify(texts, null, 1) + "\n");
    writeFileSync(resolve(dryDir, "peer-result.json"), JSON.stringify({ ...rest, seconds: Math.round((Date.now() - t0) / 1000) }, null, 2) + "\n");
  }
  console.log(`peer: finished in ${Math.round((Date.now() - t0) / 1000)} s`);
  await teardown(code);
}
