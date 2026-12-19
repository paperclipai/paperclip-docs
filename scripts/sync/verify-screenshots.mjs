#!/usr/bin/env node
// Screenshot coverage gate for paperclip-docs.
//
// Asserts that every screenshot REFERENCED in docs/**/*.md is also:
//   1. captured by the pipeline: a CAPTURE_TARGET in scripts/screenshots/routes.mjs,
//      or one of the two-instance PEER_SHOTS; or, for the images no script can
//      make, listed in MANUAL_CAPTURES (hand-made, a closed list) or
//      OUTSIDE_PAPERCLIP (another product's screen); and
//   2. indexed in docs/user-guides/screenshots/registry.json with a non-empty
//      depends_on (so /sync-docs flags it stale when the underlying UI changes).
//
// With --base <ref> it also fails when MANUAL_CAPTURES has a name the base ref
// does not have. A hand-made image of a Paperclip screen cannot be refreshed
// and goes out of date silently; that list only shrinks. Add a capture target
// instead, or, for another product's screen, list the image in OUTSIDE_PAPERCLIP.
//
// Theme is collapsed — a doc reference to either light/<x> or dark/<x> is
// satisfied by a target named <x> (which captures both themes).
//
// Exits 1 if any check fails. Use --json for machine output.
//
// Usage: node scripts/sync/verify-screenshots.mjs [--base REF] [--json]

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { CAPTURE_TARGETS, MANUAL_CAPTURES, OUTSIDE_PAPERCLIP, PEER_SHOTS, STATIC_DIAGRAMS } from "../screenshots/routes.mjs";
import { newManualCaptures } from "./lib/screenshots.mjs";

const ROOT = resolve(new URL("../..", import.meta.url).pathname);
const DOCS = join(ROOT, "docs");
const REGISTRY = join(DOCS, "user-guides/screenshots/registry.json");
const ROUTES_FILE = "scripts/screenshots/routes.mjs";
const IMAGE_RE = /!\[[^\]]*\]\(([^)]+)\)/g;
const argv = process.argv.slice(2);
const JSON_OUT = argv.includes("--json");
const BASE = argv.includes("--base") ? argv[argv.indexOf("--base") + 1] : null;

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, acc);
    else if (entry.endsWith(".md")) acc.push(p);
  }
  return acc;
}

// "<theme>/<group>/<name>.png" -> "<group>/<name>" (theme-collapsed target name)
function toTargetName(screenshotPath) {
  const m = screenshotPath.match(/screenshots\/(?:light|dark)\/(.+)\.png$/);
  return m ? m[1] : null;
}

const targetNames = new Set([...CAPTURE_TARGETS.map((t) => t.name), ...PEER_SHOTS]);
const handMade = new Set([...MANUAL_CAPTURES, ...OUTSIDE_PAPERCLIP]);

// Build the set of registry files that carry a non-empty depends_on.
const registry = JSON.parse(readFileSync(REGISTRY, "utf8"));
const indexedFiles = new Set(
  registry.entries.filter((e) => Array.isArray(e.depends_on) && e.depends_on.length).map((e) => e.file),
);

// Collect every screenshot referenced from a guide page (exclude the planning
// doc SCREENSHOTS_TODO.md, which lists shots by bare filename, not real refs).
const refs = new Map(); // targetName -> { doc, raw }
for (const file of walk(DOCS)) {
  if (file.endsWith("SCREENSHOTS_TODO.md")) continue;
  const src = readFileSync(file, "utf8");
  let m;
  IMAGE_RE.lastIndex = 0;
  while ((m = IMAGE_RE.exec(src))) {
    const raw = m[1].trim();
    if (!/screenshots\/(light|dark)\//.test(raw)) continue;
    const name = toTargetName(raw);
    // Hand-authored diagrams served from the screenshots tree are intentionally
    // not captured from the UI — skip them (they have no route / registry entry).
    if (name && STATIC_DIAGRAMS.has(name)) continue;
    if (name && !refs.has(name)) refs.set(name, { doc: relative(ROOT, file), raw });
  }
}

const untracked = []; // referenced but not a capture target
const unindexed = []; // is a target but no registry entry with depends_on (either theme)
const manual = []; // hand-made: must be indexed, cannot be a capture target
for (const [name, info] of refs) {
  if (handMade.has(name)) manual.push(name);
  else if (!targetNames.has(name)) {
    untracked.push({ name, ...info });
    continue;
  }
  const lightIndexed = indexedFiles.has(`light/${name}.png`);
  const darkIndexed = indexedFiles.has(`dark/${name}.png`);
  if (!lightIndexed && !darkIndexed) unindexed.push({ name, ...info });
}

// The closed list: nothing may have been added to MANUAL_CAPTURES since the base ref.
let addedManual = [];
let baseError = null;
if (BASE) {
  const r = spawnSync("git", ["-C", ROOT, "show", `${BASE}:${ROUTES_FILE}`], { encoding: "utf8", maxBuffer: 1024 * 1024 * 64 });
  if (r.status !== 0) baseError = `could not read ${ROUTES_FILE} at ${BASE}: ${(r.stderr || "").trim().split("\n")[0]}`;
  else addedManual = newManualCaptures(r.stdout, MANUAL_CAPTURES);
}
// A name cannot be both a hand-made image and something the pipeline captures.
const both = [...handMade].filter((n) => targetNames.has(n)).sort();

const failed = untracked.length || unindexed.length || addedManual.length || both.length || baseError;

if (JSON_OUT) {
  console.log(JSON.stringify({ referenced: refs.size, manual, untracked, unindexed, added_manual: addedManual, both, base: BASE, base_error: baseError }, null, 2));
} else {
  console.log(`verify-screenshots: ${refs.size} screenshots referenced in guide docs.`);
  if (manual.length) console.log(`  ${manual.length} are hand-made (MANUAL_CAPTURES, OUTSIDE_PAPERCLIP): staleness is tracked, no script can refresh them.`);
  if (untracked.length) {
    console.log(`\n✗ ${untracked.length} referenced screenshot(s) are NOT capture targets (will go stale silently):`);
    for (const u of untracked) console.log(`   - ${u.name}  (in ${u.doc})  → add a target in ${ROUTES_FILE}`);
  }
  if (unindexed.length) {
    console.log(`\n✗ ${unindexed.length} target(s) have no registry entry with depends_on (run npm run screenshots:sync-registry):`);
    for (const u of unindexed) console.log(`   - ${u.name}`);
  }
  if (addedManual.length) {
    console.log(`\n✗ ${addedManual.length} hand-made image(s) were added to MANUAL_CAPTURES since ${BASE}. That list is closed:`);
    for (const n of addedManual) console.log(`   - ${n}`);
    console.log("   A Paperclip screen gets a capture target in CAPTURE_TARGETS (scripts/screenshots/README.md → \"Adding a target\").");
    console.log("   An image of another product's screen (Slack, GitHub) goes in OUTSIDE_PAPERCLIP instead.");
  }
  if (both.length) console.log(`\n✗ ${both.length} name(s) are listed as hand-made and are also captured by the pipeline; remove them from the hand-made list: ${both.join(", ")}`);
  if (baseError) console.log(`\n✗ ${baseError}`);
  if (!failed) {
    console.log(`✓ every documented screenshot is tracked and indexed${BASE ? `, and no hand-made image was added since ${BASE}` : ""}.`);
  }
}

process.exit(failed ? 1 : 0);
