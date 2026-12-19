#!/usr/bin/env node
// Release gate: every image the pipeline owns was captured from the release's commit.
//
// A release used to be allowed to ship its text when the capture did not run,
// and four releases in a row did. This gate is why that is no longer possible:
// on a release branch `sync:gates --release` fails until every capture target
// (both themes) and every two-instance shot is stamped in the registry with the
// tag's commit, its PNG is in the tree, and its text fingerprint is recorded.
//
// Usage: node scripts/sync/verify-screenshots-current.mjs --against <tag-or-sha> [--json]
//
//   --against  the release tag or its commit. A tag name is resolved through the
//              local parent clone (the one sync:prepare keeps).
//
// Exits 0 when everything is current, 1 when something is not, 2 on a usage error.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { CAPTURE_TARGETS, PEER_SHOTS } from "../screenshots/routes.mjs";
import { capturesNotAt, shotNames } from "./lib/screenshots.mjs";

const ROOT = resolve(new URL("../..", import.meta.url).pathname);
const SHOTS = join(ROOT, "docs/user-guides/screenshots");
const argv = process.argv.slice(2);
const JSON_OUT = argv.includes("--json");
const givenRef = argv.includes("--against") ? argv[argv.indexOf("--against") + 1] : null;
if (!givenRef) {
  console.error("usage: verify-screenshots-current.mjs --against <tag-or-sha> [--json]");
  process.exit(2);
}

// Resolve a tag name to its commit when the parent clone is at hand; a full SHA passes through.
let sha = givenRef;
const parentGit = process.env.PAPERCLIP_SYNC_PARENT_GIT || join(homedir(), ".cache/paperclip-sync/paperclip.git");
if (existsSync(join(parentGit, "HEAD"))) {
  const r = spawnSync("git", ["-C", parentGit, "rev-parse", "--verify", "--quiet", `${givenRef}^{commit}`], { encoding: "utf8" });
  if (r.status === 0) sha = r.stdout.trim();
}
if (!/^[0-9a-f]{7,40}$/.test(sha)) {
  console.error(`verify-screenshots-current: cannot resolve ${givenRef} to a commit (no parent clone at ${parentGit}); pass the commit SHA`);
  process.exit(2);
}

const files = [
  ...CAPTURE_TARGETS.flatMap((t) => (t.themes ?? ["light", "dark"]).map((theme) => `${theme}/${t.name}.png`)),
  ...PEER_SHOTS.flatMap((name) => ["light", "dark"].map((theme) => `${theme}/${name}.png`)),
];
const registry = JSON.parse(readFileSync(join(SHOTS, "registry.json"), "utf8"));
const stale = capturesNotAt({ entries: registry.entries, files, sha, exists: (f) => existsSync(join(SHOTS, f)) });

const baselinePath = join(ROOT, "scripts/screenshots/baseline-text.json");
const fingerprints = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, "utf8")).targets ?? {} : {};
const noFingerprint = shotNames(files).filter((name) => !(name in fingerprints)).sort();

const ok = !stale.length && !noFingerprint.length;
if (JSON_OUT) {
  console.log(JSON.stringify({ ok, against: sha, images: files.length, stale, no_fingerprint: noFingerprint }, null, 2));
} else if (ok) {
  console.log(`✓ all ${files.length} pipeline images were captured from ${sha.slice(0, 10)} and have a text fingerprint.`);
} else {
  if (stale.length) {
    const names = shotNames(stale.map((s) => s.file));
    console.log(`✗ ${stale.length} of ${files.length} pipeline images (${names.length} screenshots) were not captured from ${sha.slice(0, 10)}:`);
    for (const s of stale.slice(0, 20)) console.log(`   - ${s.file}: ${s.problem}`);
    if (stale.length > 20) console.log(`   … and ${stale.length - 20} more`);
  }
  if (noFingerprint.length) {
    console.log(`✗ ${noFingerprint.length} screenshot(s) have no text fingerprint in scripts/screenshots/baseline-text.json: ${noFingerprint.slice(0, 12).join(", ")}${noFingerprint.length > 12 ? ", …" : ""}`);
  }
  console.log("\n  Recapture on this branch (skills/sync-docs/release.md → \"Screenshots\"):");
  console.log(`    npm run screenshots:refresh -- --at ${givenRef} --all`);
  console.log(`    npm run screenshots:peer -- --at ${givenRef}`);
  console.log("  A target that fails is fixed, not skipped: a release does not ship with images of an older version.");
}
process.exit(ok ? 0 : 1);
