/**
 * instance.mjs — boot and stop the isolated, offline Paperclip instance the
 * screenshot pipeline seeds and captures.
 *
 * Guards built in (none of them optional):
 *   - Scheduler off (HEARTBEAT_SCHEDULER_ENABLED=false): no timers, recovery
 *     sweeps or monitors fire, so seeded state stays exactly as written.
 *   - Telemetry off (env + config.json).
 *   - Agent CLIs stubbed: every adapter's default command on PATH is a script
 *     that logs the call and exits 127, so no real agent can ever start. The
 *     stub log is checked at the end of a run (see stubCalls()).
 *   - Boundless answered locally: boundless-stub.mjs is preloaded into the
 *     server and answers Boundless's key check and model catalog with demo data.
 *   - Embedded Postgres pinned to a free port, never the default a real local
 *     instance uses.
 *   - Node >= 24.11 (the server refuses older runtimes). Resolved from
 *     PAPERCLIP_SCREENSHOT_NODE, else the Node running this script.
 */
import { spawn, execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync, chmodSync, symlinkSync, createWriteStream, appendFileSync } from "node:fs";
import { resolve, delimiter } from "node:path";
import { pathToFileURL } from "node:url";
import {
  BASE_URL,
  PORT,
  isPortFree,
  PARENT_REPO,
  scratchHome,
  instanceEnv,
  instanceConfigPath,
  findFreeEmbeddedPostgresPort,
} from "../config.mjs";

const MIN_NODE = [24, 11];

/** Resolve the Node binary for the server and check its version. Throws with a clear message. */
export function resolveNode() {
  const bin = process.env.PAPERCLIP_SCREENSHOT_NODE || process.execPath;
  let version;
  try {
    version = execFileSync(bin, ["-p", "process.versions.node"], { encoding: "utf8" }).trim();
  } catch (err) {
    throw new Error(`screenshots: cannot run Node at ${bin}: ${err.message}`);
  }
  const [maj, min] = version.split(".").map(Number);
  if (maj < MIN_NODE[0] || (maj === MIN_NODE[0] && min < MIN_NODE[1])) {
    throw new Error(
      `screenshots: Paperclip needs Node >= ${MIN_NODE.join(".")}, but ${bin} is ${version}. ` +
        "Run the pipeline with a newer Node, or point PAPERCLIP_SCREENSHOT_NODE at one.",
    );
  }
  return { bin, version };
}

/** Every default `command` an agent adapter resolves. All are replaced by stubs. */
const AGENT_CLIS = [
  "claude", "codex", "gemini", "opencode", "cursor-agent", "agent", "cursor", "hermes", "grok", "kimi", "pi",
  "copilot", "acpx", "qwen", "amp", "goose", "droid", "aider", "openclaw", "antigravity", "agy",
];

function which(name) {
  for (const dir of (process.env.PATH ?? "").split(delimiter)) {
    const p = resolve(dir, name);
    if (dir && existsSync(p)) return p;
  }
  return null;
}

export function runtimePaths(home = scratchHome()) {
  return {
    home,
    shimDir: resolve(home, "bin"),
    stubLog: resolve(home, "cli-stub-calls.log"),
    boundlessLog: resolve(home, "boundless-stub-calls.log"),
    serverLog: resolve(home, "server.log"),
  };
}

/** Write the PATH shim dir: real node/git, logging stubs for agent CLIs. */
function prepareShims(paths, nodeBin) {
  mkdirSync(paths.shimDir, { recursive: true });
  const real = { node: nodeBin, git: which("git") };
  for (const [name, target] of Object.entries(real)) {
    const p = resolve(paths.shimDir, name);
    if (target && !existsSync(p)) symlinkSync(target, p);
  }
  for (const name of AGENT_CLIS) {
    const p = resolve(paths.shimDir, name);
    writeFileSync(
      p,
      `#!/bin/sh\necho "$(date -u +%Y-%m-%dT%H:%M:%SZ) ${name} $*" >> '${paths.stubLog}'\n` +
        `echo "docs screenshots: the real ${name} CLI is disabled" >&2\nexit 127\n`,
    );
    chmodSync(p, 0o755);
  }
}

/** Environment for the server: config.mjs isolation + the offline guards. */
export function offlineEnv(home = scratchHome(), extra = {}) {
  const paths = runtimePaths(home);
  return {
    ...instanceEnv(home),
    PATH: [paths.shimDir, "/usr/bin", "/bin", "/usr/sbin", "/sbin"].join(delimiter),
    HEARTBEAT_SCHEDULER_ENABLED: "false",
    PAPERCLIP_TELEMETRY_DISABLED: "1",
    DO_NOT_TRACK: "1",
    TZ: "UTC",
    NODE_OPTIONS: `--import=${pathToFileURL(resolve(import.meta.dirname, "boundless-stub.mjs")).href}`,
    PAPERCLIP_SCREENSHOT_BOUNDLESS_LOG: paths.boundlessLog,
    ...extra,
  };
}

const CLI = ["server/node_modules/tsx/dist/cli.mjs", "cli/src/index.ts"];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function waitHealthy(timeoutMs = 420_000, baseUrl = BASE_URL) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const r = await fetch(`${baseUrl}/api/health`, { signal: AbortSignal.timeout(3000) });
      if (r.ok) return Date.now() - t0;
    } catch {}
    await sleep(1000);
  }
  throw new Error(`screenshots: server at ${baseUrl} not healthy after ${Math.round(timeoutMs / 1000)} s`);
}

/**
 * Generate config.json without touching the embedded cluster (an unreachable
 * external DATABASE_URL makes onboard write config only), then pin Postgres to
 * a free port and switch telemetry off.
 */
async function generateConfig(env, nodeBin, home) {
  const port = await findFreeEmbeddedPostgresPort();
  const cfgPath = instanceConfigPath(home);
  const gen = spawn(nodeBin, [...CLI, "onboard", "--yes"], {
    cwd: PARENT_REPO,
    env: { ...env, DATABASE_URL: "postgres://paperclip:paperclip@127.0.0.1:1/none" },
    stdio: "ignore",
    detached: true,
  });
  const deadline = Date.now() + 120_000;
  while (!existsSync(cfgPath) && Date.now() < deadline) await sleep(50);
  try { process.kill(-gen.pid, "SIGKILL"); } catch {}
  if (!existsSync(cfgPath)) throw new Error(`screenshots: config not written at ${cfgPath}`);
  let cfg;
  for (let i = 0; i < 10; i++) {
    try { cfg = JSON.parse(readFileSync(cfgPath, "utf8")); break; } catch { await sleep(100); }
  }
  if (!cfg) throw new Error(`screenshots: could not parse ${cfgPath}`);
  cfg.database = { ...cfg.database, mode: "embedded-postgres", embeddedPostgresPort: port };
  delete cfg.database.connectionString;
  cfg.telemetry = { ...(cfg.telemetry ?? {}), enabled: false };
  writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + "\n", { mode: 0o600 });
  return port;
}

/**
 * Boot the instance. Refuses to reuse an existing home (a stale database would
 * make the seed skip one-shot steps): callers pick a fresh home or pass reuse.
 * `env` adds server environment on top of the offline guards (e.g. PAPERCLIP_PUBLIC_URL).
 * Returns { stop(), child, paths, pgPort, bootMs }.
 */
export async function startInstance({ home = scratchHome(), reuse = false, log = console.log, env: extraEnv = {} } = {}) {
  const { bin: nodeBin, version } = resolveNode();
  if (!existsSync(resolve(PARENT_REPO, CLI[0]))) {
    throw new Error(`screenshots: ${PARENT_REPO} has no installed dependencies (missing ${CLI[0]}). Run pnpm install there.`);
  }
  const paths = runtimePaths(home);
  if (!reuse && existsSync(instanceConfigPath(home))) {
    throw new Error(`screenshots: ${home} already holds an instance. Use a new PAPERCLIP_SCREENSHOT_HOME (or remove it).`);
  }
  // Something already listening here would answer the health check, and the seed would write into it.
  // A restart on the same home (reuse) may find its own previous server still letting go of the port: wait.
  let portFree = await isPortFree(PORT);
  for (let i = 0; i < 30 && !portFree; i++) { await sleep(500); portFree = await isPortFree(PORT); }
  if (!portFree) {
    throw new Error(`screenshots: port ${PORT} is in use (another capture, or another program). Wait for it, or set PAPERCLIP_SCREENSHOT_PORT.`);
  }
  mkdirSync(home, { recursive: true });
  prepareShims(paths, nodeBin);
  const env = offlineEnv(home, extraEnv);
  const t0 = Date.now();
  let pgPort = null;
  if (!existsSync(instanceConfigPath(home))) pgPort = await generateConfig(env, nodeBin, home);
  log(`instance: node ${version}, home ${home}${pgPort ? `, postgres port ${pgPort}` : ""}`);
  const out = createWriteStream(paths.serverLog, { flags: "a" });
  out.write(`\n===== start ${new Date().toISOString()} =====\n`);
  const child = spawn(nodeBin, [...CLI, "onboard", "--yes", "--run"], {
    cwd: PARENT_REPO,
    env,
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  child.stdout.pipe(out);
  child.stderr.pipe(out);
  let exited = null;
  child.on("exit", (code, sig) => { exited = { code, sig }; });
  const stop = async () => {
    if (exited) return;
    try { process.kill(-child.pid, "SIGTERM"); } catch {}
    for (let i = 0; i < 40 && !exited; i++) await sleep(250);
    try { process.kill(-child.pid, "SIGKILL"); } catch {}
  };
  try {
    await Promise.race([
      waitHealthy(),
      (async () => { while (!exited) await sleep(500); throw new Error(`screenshots: server exited during boot (${JSON.stringify(exited)}); see ${paths.serverLog}`); })(),
    ]);
  } catch (err) {
    await stop();
    throw err;
  }
  const bootMs = Date.now() - t0;
  appendFileSync(resolve(home, "boot-times.log"), `${new Date().toISOString()} boot=${bootMs}ms\n`);
  log(`instance: healthy after ${Math.round(bootMs / 1000)} s (log: ${paths.serverLog})`);
  return { stop, child, paths, pgPort, bootMs, isRunning: () => !exited };
}

/** Lines the CLI stubs logged. Any line means something tried to start a real agent CLI. */
export function stubCalls(home = scratchHome()) {
  const p = runtimePaths(home).stubLog;
  return existsSync(p) ? readFileSync(p, "utf8").split("\n").filter(Boolean) : [];
}
