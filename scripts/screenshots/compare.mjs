/**
 * compare.mjs — what a dry capture (`run.mjs --out <dir>`) found, measured against the committed images.
 *
 * For every capture target it answers one of:
 *   failed      the target could not be shot (a wait text is gone, a selector no longer matches, the seed broke)
 *   changed     the shot differs from the committed image in a way the calendar does not explain:
 *                 text    labels, headings or copy appeared or disappeared (dates, numbers and ids ignored)
 *                 size    the crop has other dimensions, so the layout moved
 *                 pixels  more than 10% of the pixels differ with the same text and size: a restyle
 *   unchanged   none of the above
 *
 * Why not pixels alone: two captures of the same product on different days differ in up to about 5% of their
 * pixels (dates on chart axes, weekday names, amounts around the first of the month), measured over the full
 * set. A renamed button changes far fewer. The text fingerprint (lib/fingerprint.mjs) separates the two.
 *
 * Usage:
 *   node scripts/screenshots/compare.mjs <dryDir> [--json] [--md <file>] [--write-baseline]
 *
 *   --write-baseline   adopt the dry run's text as the committed baseline (baseline-text.json). Only for a dry
 *                      run of the same product commit and pipeline as the committed images.
 *
 *   node scripts/screenshots/compare.mjs --since <git ref>
 *
 *   After a real capture: the screenshots whose text fingerprint differs from the one committed at <ref>, with
 *   the lines that went and came. These are the images to open before committing a recapture.
 *
 * Exit 0 when nothing failed and nothing changed, 1 otherwise, 2 when the dry run's files are missing.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REPO_ROOT, SHOTS_DIR } from "./config.mjs";
import { CAPTURE_TARGETS, PEER_SHOTS } from "./routes.mjs";
import { comparePng } from "./lib/png.mjs";
import { TEXT_BASELINE_PATH, diffLines, normalizeLines, readBaseline, updateBaseline } from "./lib/fingerprint.mjs";

/** Above this share of differing pixels, with the same text and size, a shot counts as restyled. */
export const RESTYLE_SHARE = 0.1;

const themesOf = (target) => target.themes ?? ["light", "dark"];

/**
 * Compare one dry run. `targets` defaults to every capture target the run was asked to shoot.
 * Returns the full result; nothing is written.
 */
export function compareDryRun(dryDir, { shotsDir = SHOTS_DIR, baseline = readBaseline(), targets = CAPTURE_TARGETS, peerShots = PEER_SHOTS } = {}) {
  const result = JSON.parse(readFileSync(resolve(dryDir, "result.json"), "utf8"));
  const texts = JSON.parse(readFileSync(resolve(dryDir, "text.json"), "utf8"));
  // The two-instance shots, when `peer.mjs --out` ran into the same directory.
  const peerPath = resolve(dryDir, "peer-result.json");
  const peer = existsSync(peerPath) ? JSON.parse(readFileSync(peerPath, "utf8")) : null;
  if (peer) {
    targets = [...targets, ...peerShots.map((name) => ({ name }))];
    result.captured.push(...peer.captured);
    result.failures.push(...peer.failures);
    Object.assign(texts, JSON.parse(readFileSync(resolve(dryDir, "peer-text.json"), "utf8")));
    // The flow stopped before these were reached: they failed with the flow.
    if (peer.error) {
      const seen = new Set([...peer.captured, ...peer.failures.map((f) => f.file)]);
      for (const name of peerShots) for (const theme of ["light", "dark"]) {
        if (!seen.has(`${theme}/${name}.png`)) result.failures.push({ file: `${theme}/${name}.png`, error: `the two-instance flow stopped: ${peer.error.split("\n")[0]}` });
      }
    }
  }
  const needles = result.only ? String(result.only).split(",").map((n) => n.trim()).filter(Boolean) : null;
  const wantedThemes = result.theme && result.theme !== "both" ? [result.theme] : ["light", "dark"];
  const failedBy = new Map(result.failures.map((f) => [f.file, f.error]));
  const captured = new Set(result.captured);

  const out = { failed: [], changed: [], unchanged: [], not_shot: [], no_baseline: [] };
  for (const target of targets) {
    if (needles && !needles.some((n) => target.name.includes(n))) continue;
    const themes = themesOf(target).filter((t) => wantedThemes.includes(t));
    const files = themes.map((t) => `${t}/${target.name}.png`);
    const errors = files.filter((f) => failedBy.has(f)).map((f) => ({ file: f, error: failedBy.get(f) }));
    if (errors.length) {
      out.failed.push({ name: target.name, error: errors[0].error, themes: errors.map((e) => e.file.split("/")[0]) });
      continue;
    }
    if (!files.some((f) => captured.has(f))) {
      // Not attempted: the run stopped first (see result.error) or the target's phase never ran.
      out.not_shot.push(target.name);
      continue;
    }

    const reasons = [];
    const entry = { name: target.name };

    if (!(target.name in baseline.targets)) out.no_baseline.push(target.name);
    else if (target.name in texts) {
      const d = diffLines(baseline.targets[target.name], normalizeLines(texts[target.name]));
      if (d.changed) {
        reasons.push("text");
        entry.text = { removed: d.removed, added: d.added };
      }
    }

    let worst = 0;
    for (const f of files) {
      if (!captured.has(f)) continue;
      const committed = resolve(shotsDir, f);
      if (!existsSync(committed)) {
        if (!reasons.includes("new")) reasons.push("new");
        continue;
      }
      const c = comparePng(committed, resolve(dryDir, f));
      if (!c.same_size) {
        if (!reasons.includes("size")) reasons.push("size");
        entry.size = { was: c.was.join("×"), now: c.now.join("×") };
      } else worst = Math.max(worst, c.differing);
    }
    entry.pixels = Math.round(worst * 10000) / 10000;
    if (!reasons.length && worst > RESTYLE_SHARE) reasons.push("pixels");

    if (reasons.length) out.changed.push({ ...entry, reasons });
    else out.unchanged.push(target.name);
  }

  return {
    parent_sha: result.parent_sha,
    parent_ref: result.parent_ref,
    story_day: result.story_day,
    finished_at: result.finished_at,
    seconds: result.seconds,
    only: result.only ?? null,
    window_problem: result.window_problem ?? null,
    run_error: result.error ?? null,
    seed_failures: result.seed_failures ?? [],
    retried: (result.retried ?? []).map((r) => r.file),
    targets: out.failed.length + out.changed.length + out.unchanged.length + out.not_shot.length,
    ...out,
    clean: !result.error && !(result.seed_failures ?? []).length && !out.failed.length && !out.changed.length && !out.not_shot.length,
  };
}

const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
const quote = (lines, max = 4) => lines.slice(0, max).map((l) => `"${cell(l.length > 70 ? `${l.slice(0, 67)}…` : l)}"`).join(", ") + (lines.length > max ? ` and ${lines.length - max} more` : "");

/** The result as the "Measured" part of SCREENSHOTS_PENDING.md. */
export function renderMeasured(r) {
  const out = [];
  const at = `\`${String(r.parent_sha).slice(0, 8)}\`${r.parent_ref ? ` (${r.parent_ref})` : ""}`;
  out.push("## Measured by a dry capture", "");
  out.push(
    `Dry capture of ${r.targets} target(s) against parent ${at} on ${String(r.finished_at).slice(0, 10)}` +
      `${r.only ? ` (only \`${r.only}\`)` : ""}: ` +
      `${r.failed.length} could not be shot, ${r.changed.length} differ from the committed image, ${r.unchanged.length} match it.`,
    "",
  );
  if (r.window_problem) out.push(`Run outside the capture window: ${r.window_problem}`, "");
  if (r.run_error) out.push(`**The run stopped early:** ${cell(r.run_error.split("\n")[0])}. ${r.not_shot.length} target(s) were not attempted.`, "");
  if (r.seed_failures.length) {
    out.push("### Demo data that no longer seeds", "");
    for (const s of r.seed_failures) out.push(`- \`${s.company} › ${s.phase}\`: ${cell(String(s.error).split("\n").slice(0, 6).join("; "))}`);
    out.push("");
  }
  if (r.failed.length) {
    out.push("### Targets that fail", "", "These block the next recapture. Fix the target or the demo data it needs (`scripts/screenshots/README.md`).", "");
    out.push("| Screenshot | Why it failed |", "|---|---|");
    for (const f of r.failed) out.push(`| \`${f.name}\`${f.new ? " (new)" : ""} | ${cell(f.error)}${f.themes.length === 1 ? ` (${f.themes[0]} only)` : ""} |`);
    out.push("");
  }
  if (r.changed.length) {
    out.push("### Images that no longer match the product", "");
    out.push("| Screenshot | What differs |", "|---|---|");
    for (const c of r.changed) {
      const parts = [];
      if (c.text?.removed.length) parts.push(`gone: ${quote(c.text.removed)}`);
      if (c.text?.added.length) parts.push(`new: ${quote(c.text.added)}`);
      if (c.size) parts.push(`size ${c.size.was} → ${c.size.now}`);
      if (c.reasons.includes("pixels")) parts.push(`${Math.round(c.pixels * 100)}% of pixels differ, same text and size`);
      if (c.reasons.includes("new")) parts.push("no committed image yet");
      out.push(`| \`${c.name}\`${c.new ? " (new)" : ""} | ${parts.join("<br>")} |`);
    }
    out.push("");
  }
  if (r.no_baseline.length) out.push(`No text fingerprint is committed for ${r.no_baseline.length} target(s), so only size and pixels were compared: ${r.no_baseline.map((n) => `\`${n}\``).join(", ")}.`, "");
  return out.join("\n");
}

/** Targets whose committed fingerprint at `ref` differs from the working tree's. */
export function fingerprintChangesSince(before, now) {
  const out = [];
  for (const name of [...new Set([...Object.keys(before), ...Object.keys(now)])].sort()) {
    if (!(name in before)) out.push({ name, added_target: true });
    else if (!(name in now)) out.push({ name, removed_target: true });
    else {
      const d = diffLines(before[name], now[name]);
      if (d.changed) out.push({ name, removed: d.removed, added: d.added });
    }
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  if (args.includes("--since")) {
    const ref = args[args.indexOf("--since") + 1];
    const r = spawnSync("git", ["-C", REPO_ROOT, "show", `${ref}:${relative(REPO_ROOT, TEXT_BASELINE_PATH)}`], { encoding: "utf8", maxBuffer: 1024 * 1024 * 64 });
    const before = r.status === 0 ? JSON.parse(r.stdout).targets ?? {} : {};
    if (r.status !== 0) console.log(`compare: ${ref} has no text baseline; every screenshot counts as new.`);
    const changes = fingerprintChangesSince(before, readBaseline().targets);
    if (args.includes("--json")) console.log(JSON.stringify(changes, null, 2));
    else {
      console.log(`${changes.length} screenshot(s) show different text than at ${ref}:`);
      for (const c of changes) {
        if (c.added_target) console.log(`- ${c.name}: new screenshot`);
        else if (c.removed_target) console.log(`- ${c.name}: no longer captured`);
        else console.log(`- ${c.name}${c.removed.length ? `\n    gone: ${quote(c.removed, 6)}` : ""}${c.added.length ? `\n    new:  ${quote(c.added, 6)}` : ""}`);
      }
    }
    process.exit(0);
  }
  const dir = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--md");
  if (!dir || !existsSync(resolve(dir, "result.json")) || !existsSync(resolve(dir, "text.json"))) {
    console.error("usage: compare.mjs <dryDir> [--json] [--md <file>] [--write-baseline]\n  <dryDir> must hold result.json and text.json from `run.mjs --out <dryDir>`.");
    process.exit(2);
  }
  if (args.includes("--write-baseline")) {
    const texts = JSON.parse(readFileSync(resolve(dir, "text.json"), "utf8"));
    const peerText = resolve(dir, "peer-text.json");
    if (existsSync(peerText)) Object.assign(texts, JSON.parse(readFileSync(peerText, "utf8")));
    const n = updateBaseline(texts, { keep: new Set([...CAPTURE_TARGETS.map((t) => t.name), ...PEER_SHOTS]) });
    console.log(`compare: text baseline written for ${n} target(s).`);
    process.exit(0);
  }
  const r = compareDryRun(resolve(dir));
  const md = args.indexOf("--md");
  if (md !== -1) writeFileSync(resolve(args[md + 1]), renderMeasured(r) + "\n");
  if (args.includes("--json")) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(renderMeasured(r));
    if (r.retried.length) console.log(`Shot on the second attempt (${r.retried.length}): ${r.retried.join(", ")}`);
  }
  process.exit(r.clean ? 0 : 1);
}
