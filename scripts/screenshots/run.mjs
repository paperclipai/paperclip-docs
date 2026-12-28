/**
 * run.mjs — one-command orchestrator for the screenshot pipeline.
 *
 *   1. Boot an isolated, offline Paperclip instance (lib/instance.mjs): fresh
 *      home, scheduler off, telemetry off, agent CLIs stubbed, free Postgres port.
 *   2. Capture `phase: "pre-seed"` targets (onboarding) while no company exists.
 *   3. Seed every demo company (seed/index.mjs). A phase that declares
 *      `capture: "<name>"` is followed by capturing the targets with that
 *      `phase`, so a company can be photographed as it grows.
 *   4. Capture the post-seed targets, sync the registry, tear down.
 *
 * Flags:
 *   --only a,b     only targets whose name contains a or b
 *   --theme t      light | dark | both (default both)
 *   --all          recapture every target (default: only stale ones — no PNG, or
 *                  captured against a different parent commit)
 *   --stale list   only these registry files
 *   --keep         keep the instance home after the run
 *   --serve        boot + seed, then stay up for iterating (Ctrl-C to stop)
 *   --skip-seed    with --serve/--reuse: do not seed
 *   --reuse        reuse PAPERCLIP_SCREENSHOT_HOME if it already holds an instance
 *   --at ref       capture from the pipeline's own checkout of this product commit or tag, prepared on the
 *                  spot (clone, install, plugin builds: lib/checkout.mjs). Without it, PAPERCLIP_REPO is used.
 *   --any-time     capture outside the window (09:40–24:00 UTC, the story's day); see clockProblem()
 *   --out dir      dry run: write the images, `text.json` and `result.json` to `dir` and leave the docs images,
 *                  the registry and the text baseline alone. A failed seed phase is recorded and the run goes
 *                  on, so one report shows everything that broke. `check.mjs` compares the result.
 *
 * Environment (also read from ~/.config/paperclip-docs/screenshots.env, see lib/local-env.mjs):
 * PAPERCLIP_REPO (parent checkout, dependencies installed; not needed with --at),
 * PAPERCLIP_SCREENSHOT_HOME (instance home; default: a new temp dir),
 * PAPERCLIP_SCREENSHOT_NODE (Node >= 24.11 for the server),
 * PAPERCLIP_SCREENSHOT_CHROMIUM (optional Chromium executable),
 * PAPERCLIP_SCREENSHOT_PORT (default 3197).
 *
 * Exit code: 0 only when every seed step and every selected target succeeded.
 */
import { mkdtempSync, mkdirSync, rmSync, existsSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (f) => { const i = args.indexOf(f); return i === -1 ? undefined : args[i + 1]; };
const has = (f) => args.includes(f);

// --at: the product checkout is prepared here, before config.mjs reads PAPERCLIP_REPO.
if (flag("--at")) {
  const { prepareCheckout } = await import("./lib/checkout.mjs");
  try {
    process.env.PAPERCLIP_REPO = prepareCheckout({ at: flag("--at") }).dir;
  } catch (err) {
    console.error(`run: ${err.message}`);
    process.exit(2);
  }
}

// The home must be fixed before any module that reads it is imported.
const reuse = has("--reuse");
if (!process.env.PAPERCLIP_SCREENSHOT_HOME) {
  process.env.PAPERCLIP_SCREENSHOT_HOME = mkdtempSync(resolve(tmpdir(), "paperclip-docs-shots-"));
}
const home = process.env.PAPERCLIP_SCREENSHOT_HOME;
const keep = has("--keep") || has("--serve") || reuse;

const { startInstance, stubCalls } = await import("./lib/instance.mjs");
const { BASE_URL } = await import("./config.mjs");
const { default: capture, parentHeadSha, parentRefName } = await import("./capture.mjs");
const { updateBaseline } = await import("./lib/fingerprint.mjs");
const { COMPANIES, writeRouteIds } = await import("./seed/index.mjs");
const { runSeed } = await import("./lib/engine.mjs");

// Dry run: everything lands in `dryDir`, nothing in the repo changes.
const dryDir = flag("--out") ? resolve(flag("--out")) : null;
if (dryDir) mkdirSync(dryDir, { recursive: true });

const captureOpts = {
  all: has("--all") || Boolean(dryDir),
  only: flag("--only"),
  theme: flag("--theme") ?? "both",
  staleFiles: flag("--stale")?.split(","),
  baseUrl: BASE_URL,
  ...(dryDir ? { outDir: dryDir, stamp: false } : {}),
};

// The instance writes some files read-only (runtime-context skill bundles), so a plain recursive remove can
// fail with EACCES. Make the tree writable and try again; a home that still can't go is reported, not fatal,
// so a run that was stopped still exits through its normal path.
function removeHome(dir) {
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    try {
      spawnSync("chmod", ["-R", "u+w", dir]);
      rmSync(dir, { recursive: true, force: true });
    } catch (err) {
      console.warn(`run: could not remove instance home ${dir}: ${err.message.split("\n")[0]}`);
      return;
    }
  }
  console.log("run: removed instance home", dir);
}

let instance = null;
let stopping = false;
async function teardown(code) {
  if (stopping) return;
  stopping = true;
  if (instance) {
    console.log("run: stopping instance…");
    await instance.stop();
  }
  if (!keep && existsSync(home)) {
    removeHome(home);
  } else {
    console.log("run: kept instance home", home);
  }
  process.exit(code);
}
process.on("SIGINT", () => teardown(130));
process.on("SIGTERM", () => teardown(143));

// What the run did, for the summary and for a dry run's result.json.
const report = { captured: [], failures: [], retried: [], seed_failures: [], texts: {} };

// Capture window. The browser clock is pinned to the story's "now" (D0 09:40 UTC), but the server uses the
// real clock: 14-day charts end on the server's date, status cards count today's usage by it, and task
// runtimes count live runs up to it. Shots match the story only while the server's UTC day is D0, i.e.
// from 09:40 UTC to midnight; runtimes drift by the minutes past 09:40, so start soon after 09:40.
const { NOW: STORY_NOW } = await import("./lib/story-time.mjs");
function clockProblem() {
  const real = new Date();
  const day = (d) => d.toISOString().slice(0, 10);
  if (day(real) !== day(STORY_NOW) || real < STORY_NOW) {
    return `the server's UTC date is ${day(real)} but the story's day D0 is ${day(STORY_NOW)}; charts and today's usage would be off by a day. Run between 09:40 and 24:00 UTC.`;
  }
  const late = Math.round((real - STORY_NOW) / 60_000);
  if (late > 60) console.warn(`run: warning: ${late} min past the story's 09:40 UTC; server-counted runtimes on live-run pages run ahead by that much.`);
  return null;
}
{
  const problem = clockProblem();
  report.window_problem = problem;
  if (problem && !has("--serve") && !has("--any-time")) {
    console.error(`run: outside the capture window: ${problem}\nrun: pass --any-time to capture anyway, or --serve to iterate.`);
    process.exit(2);
  }
  if (problem) console.warn(`run: warning: ${problem}`);
}

const problems = [];
async function shoot(phase) {
  const r = await capture({ ...captureOpts, phase });
  for (const f of r?.failures ?? []) problems.push(`capture ${f.file}: ${f.error}`);
  report.captured.push(...(r?.ok ?? []));
  report.failures.push(...(r?.failures ?? []));
  report.retried.push(...(r?.retried ?? []));
  Object.assign(report.texts, r?.texts ?? {});
}

const t0 = Date.now();
try {
  instance = await startInstance({ home, reuse });

  if (!has("--skip-seed")) {
    console.log("run: capturing pre-seed targets…");
    await shoot("pre-seed");

    for (const key of Object.keys(COMPANIES)) {
      const company = (await COMPANIES[key]()).default;
      for (const phase of company.phases) {
        try {
          await runSeed(company, { from: phase.name, until: phase.name });
        } catch (err) {
          problems.push(err.message);
          report.seed_failures.push({ company: key, phase: phase.name, error: err.message });
          if (!dryDir) throw new Error(`seed failed in ${key} › ${phase.name}`);
          console.error(`run: seed failed in ${key} › ${phase.name}; dry run goes on`);
        }
        if (phase.capture) {
          writeRouteIds();
          console.log(`run: capturing phase "${phase.capture}"…`);
          await shoot(phase.capture);
        }
      }
    }
    writeRouteIds();
  }

  if (has("--serve")) {
    console.log(`\nrun: serving at ${BASE_URL} (home ${home})`);
    console.log("run:   re-seed one phase:  npm run screenshots:seed -- --from <phase> --until <phase>");
    console.log("run:   capture:            npm run screenshots:capture -- --only <name>");
    console.log("run:   stop:               Ctrl-C\n");
    await new Promise(() => {});
  }

  console.log("run: capturing post-seed targets…");
  await shoot("post-seed");
  // Classic-shell targets (`classic: true`) last, so the temporary preference never reaches another shot.
  console.log("run: capturing classic-shell targets…");
  await shoot("classic");

  // Late phases (a company's `late` list): demo data only their own targets may show, seeded after every other
  // shot and captured right after it.
  if (!has("--skip-seed")) {
    for (const key of Object.keys(COMPANIES)) {
      const company = (await COMPANIES[key]()).default;
      for (const phase of company.late ?? []) {
        try {
          await runSeed({ key, phases: [phase] });
        } catch (err) {
          problems.push(err.message);
          report.seed_failures.push({ company: key, phase: phase.name, error: err.message });
          if (!dryDir) throw new Error(`seed failed in ${key} › ${phase.name}`);
          console.error(`run: seed failed in ${key} › ${phase.name}; dry run goes on`);
        }
        writeRouteIds();
        console.log(`run: capturing phase "${phase.capture}"…`);
        await shoot(phase.capture);
      }
    }
  }

  if (!dryDir) {
    const sync = spawnSync(process.execPath, [resolve(here, "sync-registry.mjs")], { stdio: "inherit" });
    if (sync.status !== 0) problems.push(`sync-registry exited ${sync.status}`);
    const n = updateBaseline(report.texts);
    console.log(`run: text baseline updated for ${n} target(s).`);
  }

  const stubs = stubCalls(home);
  console.log(`run: ${stubs.length} agent CLI call(s) intercepted by stubs (setup checks); none reached a real CLI.`);
  console.log(`run: finished in ${Math.round((Date.now() - t0) / 1000)} s`);
} catch (err) {
  problems.push(err.message);
  report.error = err.message;
}

if (dryDir) {
  const { texts, ...rest } = report;
  writeFileSync(resolve(dryDir, "text.json"), JSON.stringify(texts, null, 1) + "\n");
  writeFileSync(resolve(dryDir, "result.json"), JSON.stringify({
    parent_sha: await parentHeadSha(),
    parent_ref: await parentRefName(),
    story_day: STORY_NOW.toISOString().slice(0, 10),
    finished_at: new Date().toISOString(),
    seconds: Math.round((Date.now() - t0) / 1000),
    only: captureOpts.only ?? null,
    theme: captureOpts.theme,
    ...rest,
  }, null, 2) + "\n");
  console.log(`run: dry run written to ${dryDir} (${report.captured.length} image(s), ${report.failures.length} failed).`);
}

if (problems.length) {
  console.error(`\nrun: FAILED (${problems.length}):`);
  for (const p of problems) console.error(`  - ${p.split("\n").join("\n    ")}`);
  await teardown(1);
} else {
  console.log("run: done.");
  await teardown(0);
}
