#!/usr/bin/env node
// screenshots-pending.mjs — write SCREENSHOTS_PENDING.md again, now with this run's dry capture.
//
// prepare.mjs writes the file's first version at the start of a run, before the
// dry capture of that run's pin exists. The nightly run calls this once the dry
// capture has finished (or has failed to run), so the committed file leads with
// what was measured.
//
// Usage: node scripts/sync/screenshots-pending.mjs --prepare <path to prepare.json> [--json]
//
// It rewrites SCREENSHOTS_PENDING.md in the repo root and prints one line on the
// state of the measurement. Exit 0 when the file was written, 2 on a usage error.
// The exit code does not judge the capture: read `state` and `stale_days`.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dryCaptureStatus, readDryCapture, renderScreenshotsPending } from "./lib/screenshots-pending.mjs";
import { MANUAL_CAPTURES, OUTSIDE_PAPERCLIP } from "../screenshots/routes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE_ROOT = process.env.PAPERCLIP_SYNC_CACHE_DIR || "/tmp/paperclip-sync";
const argv = process.argv.slice(2);
const preparePath = argv.includes("--prepare") ? argv[argv.indexOf("--prepare") + 1] : null;
if (!preparePath || !existsSync(preparePath)) {
  console.error("usage: screenshots-pending.mjs --prepare <path to prepare.json> [--json]");
  process.exit(2);
}
const prepare = JSON.parse(readFileSync(preparePath, "utf8"));
const dataFile = prepare.screenshots?.data_file;
if (!dataFile || !existsSync(dataFile)) {
  console.error(`screenshots-pending: ${preparePath} names no screenshot data (a nightly run writes it; run sync:prepare first)`);
  process.exit(2);
}
const { ctx, shots, coverage } = JSON.parse(readFileSync(dataFile, "utf8"));
const dry = readDryCapture(CACHE_ROOT);
const target = join(ROOT, "SCREENSHOTS_PENDING.md");
const text = renderScreenshotsPending({
  shots, coverage, ...dry, ctx,
  existing: existsSync(target) ? readFileSync(target, "utf8") : "",
  handMade: [...MANUAL_CAPTURES, ...OUTSIDE_PAPERCLIP],
});
writeFileSync(target, text);
if (prepare.screenshots.generated_pending) writeFileSync(prepare.screenshots.generated_pending, text);

const status = dryCaptureStatus({ ...dry, target: ctx.target });
const m = status.state === "measured" ? dry.measured : null;
const summary = {
  ...status,
  written: "SCREENSHOTS_PENDING.md",
  dir: m ? (JSON.parse(readFileSync(join(CACHE_ROOT, "screenshots-dry/latest.json"), "utf8")).dir) : null,
  failed: m ? m.failed.map((f) => f.name) : null,
  changed: m ? m.changed.map((c) => c.name) : null,
  new_failed: m ? m.failed.filter((f) => f.new).map((f) => f.name) : null,
  new_changed: m ? m.changed.filter((c) => c.new).map((c) => c.name) : null,
  seed_failures: m ? m.seed_failures.length : null,
};
if (argv.includes("--json")) console.log(JSON.stringify(summary, null, 2));
else {
  console.log(`sync:screenshots-pending — wrote SCREENSHOTS_PENDING.md. ${status.line}`);
  if (m && (summary.new_failed.length || summary.new_changed.length)) {
    console.log(`  new since the previous dry capture: ${summary.new_failed.length} failing, ${summary.new_changed.length} differing`);
  }
  if (status.state !== "measured" && (status.stale_days === null || status.stale_days >= 3)) {
    console.log("  NOTHING HAS BEEN MEASURED FOR 3 DAYS OR MORE: say so in the summary and the notification.");
  }
}
