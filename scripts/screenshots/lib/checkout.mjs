/**
 * checkout.mjs — a Paperclip checkout at one exact commit, ready for the pipeline to run the server from.
 *
 * The pipeline needs the product's source with its dependencies installed and two bundled plugins built.
 * Doing that by hand for every release (and every night, for the dry capture) is the step that used to be
 * skipped, so it is one call here: clone once, then for each requested commit check it out, install when the
 * lockfile changed, and rebuild what the commit changed.
 *
 * The checkout is the pipeline's own: it lives in a cache directory, carries a marker file, and this module
 * refuses to touch a directory without that marker. It never reads or changes any other clone.
 *
 * Environment:
 *   PAPERCLIP_SCREENSHOT_CHECKOUT   where the checkout lives (default ~/.cache/paperclip-sync/screenshots-checkout)
 *   PAPERCLIP_SYNC_PARENT_GIT       a local clone to copy from first (default: the one sync:prepare keeps)
 *   PAPERCLIP_SCREENSHOT_NODE       Node >= 24.11, also used for the install and the builds
 */
import "./local-env.mjs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";

export const UPSTREAM = "https://github.com/paperclipai/paperclip.git";
const MARKER = ".docs-screenshots-checkout.json";

/** Packages whose build output the seed installs or the server loads. Built in this order when present. */
const BUILDS = [
  { dir: "packages/plugins/sdk", script: ["ensure-build-deps", "build"] },
  { dir: "packages/plugins/plugin-llm-wiki", script: ["build"] },
  { dir: "packages/plugins/examples/plugin-file-browser-example", script: ["build"] },
];

export const defaultCheckoutDir = () =>
  resolve(process.env.PAPERCLIP_SCREENSHOT_CHECKOUT || join(homedir(), ".cache/paperclip-sync/screenshots-checkout"));

const localSource = () => resolve(process.env.PAPERCLIP_SYNC_PARENT_GIT || join(homedir(), ".cache/paperclip-sync/paperclip.git"));

function run(cmd, args, { cwd, env, timeoutMin = 30 } = {}) {
  const r = spawnSync(cmd, args, { cwd, env, encoding: "utf8", maxBuffer: 1024 * 1024 * 256, timeout: timeoutMin * 60_000 });
  return { ok: r.status === 0, out: (r.stdout || "").trim(), err: (r.stderr || (r.error ? String(r.error) : "")).trim() };
}

function fail(step, r) {
  const tail = `${r.out}\n${r.err}`.trim().split("\n").slice(-15).join("\n");
  throw new Error(`screenshots checkout: ${step} failed\n${tail}`);
}

/** Captures still running from this checkout: the entries of `marker.in_use` whose process is alive. */
export function liveUsers(marker, self = process.pid) {
  return (marker.in_use ?? []).filter((u) => {
    if (u.pid === self) return false;
    try {
      process.kill(u.pid, 0);
      return true;
    } catch (err) {
      return err.code === "EPERM";
    }
  });
}

/**
 * Make `dir` a checkout of `at` (a commit, tag or branch of the product) with dependencies installed.
 * The calling process is recorded as using the checkout until it exits: a second capture may share it at the
 * same commit, and one that wants another commit is refused while the first is still running.
 * Returns { dir, sha, cloned, installed, built }. Throws with the failing command's last lines.
 */
export function prepareCheckout({ at, dir = defaultCheckoutDir(), nodeBin = process.env.PAPERCLIP_SCREENSHOT_NODE || process.execPath, log = console.log } = {}) {
  if (!at) throw new Error("screenshots checkout: no commit given (--at <sha|tag>)");
  const git = (...args) => run("git", ["-C", dir, ...args]);
  const markerPath = join(dir, MARKER);

  let cloned = false;
  if (!existsSync(join(dir, ".git"))) {
    if (existsSync(dir) && readdirSync(dir).length) {
      throw new Error(`screenshots checkout: ${dir} exists and is not a checkout this pipeline made. Point PAPERCLIP_SCREENSHOT_CHECKOUT at an empty or new directory.`);
    }
    mkdirSync(dirname(dir), { recursive: true });
    const source = existsSync(join(localSource(), "HEAD")) ? localSource() : UPSTREAM;
    log(`checkout: cloning ${source === UPSTREAM ? UPSTREAM : "the local parent clone"} into ${dir}`);
    const r = run("git", ["clone", "--no-checkout", "--quiet", source, dir], { timeoutMin: 30 });
    if (!r.ok) fail("git clone", r);
    writeFileSync(markerPath, JSON.stringify({ made_by: "scripts/screenshots/lib/checkout.mjs" }, null, 2) + "\n");
    cloned = true;
  } else if (!existsSync(markerPath)) {
    throw new Error(`screenshots checkout: ${dir} is a git checkout this pipeline did not make (no ${MARKER}); refusing to change it. Use PAPERCLIP_REPO to capture from your own checkout instead.`);
  }
  const marker = JSON.parse(readFileSync(markerPath, "utf8"));

  // Find the commit: what the clone has, then its origin, then upstream by name.
  const resolveAt = () => git("rev-parse", "--verify", "--quiet", `${at}^{commit}`);
  let found = resolveAt();
  if (!found.ok) {
    git("fetch", "--quiet", "--tags", "--force", "origin");
    found = resolveAt();
  }
  if (!found.ok) {
    git("fetch", "--quiet", "--tags", "--force", UPSTREAM, at);
    found = resolveAt();
    if (!found.ok) found = git("rev-parse", "--verify", "--quiet", "FETCH_HEAD^{commit}");
  }
  if (!found.ok) throw new Error(`screenshots checkout: cannot find ${at} in ${dir}, its origin or ${UPSTREAM}`);
  const sha = found.out;

  const head = git("rev-parse", "--verify", "--quiet", "HEAD");
  const others = liveUsers(marker);
  if (others.length && (!head.ok || head.out !== sha)) {
    throw new Error(`screenshots checkout: ${dir} is in use by a capture at ${String(others[0].sha).slice(0, 10)} (process ${others[0].pid}); it cannot move to ${sha.slice(0, 10)} until that one finishes.`);
  }
  if (!head.ok || head.out !== sha) {
    // The work tree is ours alone: discard anything a build left in tracked files.
    const r = git("checkout", "--quiet", "--force", "--detach", sha);
    if (!r.ok) fail(`git checkout ${sha.slice(0, 10)}`, r);
    log(`checkout: ${dir} is at ${sha.slice(0, 10)}`);
  }

  // Tools run with the server's Node first on PATH.
  const env = { ...process.env, PATH: [dirname(nodeBin), process.env.PATH ?? ""].join(delimiter), CI: "1" };
  const lockPath = join(dir, "pnpm-lock.yaml");
  const lockHash = existsSync(lockPath) ? createHash("sha256").update(readFileSync(lockPath)).digest("hex") : null;
  let installed = false;
  if (marker.lock !== lockHash || !existsSync(join(dir, "server/node_modules/tsx/dist/cli.mjs"))) {
    log("checkout: installing dependencies (pnpm install --frozen-lockfile)…");
    const r = run("pnpm", ["install", "--frozen-lockfile"], { cwd: dir, env, timeoutMin: 40 });
    if (!r.ok) fail("pnpm install --frozen-lockfile", r);
    installed = true;
  }

  const built = [];
  if (installed || marker.built !== sha) {
    for (const b of BUILDS) {
      const pkgPath = join(dir, b.dir, "package.json");
      if (!existsSync(pkgPath)) continue;
      const scripts = JSON.parse(readFileSync(pkgPath, "utf8")).scripts ?? {};
      const script = b.script.find((s) => scripts[s]);
      if (!script) continue;
      log(`checkout: building ${b.dir} (pnpm run ${script})…`);
      const r = run("pnpm", ["run", script], { cwd: join(dir, b.dir), env, timeoutMin: 20 });
      if (!r.ok) fail(`pnpm run ${script} in ${b.dir}`, r);
      built.push(b.dir);
    }
  }

  const in_use = [...liveUsers(marker), { pid: process.pid, sha }];
  writeFileSync(markerPath, JSON.stringify({ ...marker, lock: lockHash, built: sha, at, in_use }, null, 2) + "\n");
  return { dir, sha, cloned, installed, built };
}
