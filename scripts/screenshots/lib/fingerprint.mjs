/**
 * fingerprint.mjs — the text fingerprint of a shot, and the committed baseline of fingerprints.
 *
 * capture.mjs records the text a reader can see in each shot. Two captures of the same product on different
 * days differ in dates, weekday names, amounts and generated ids, so those are replaced by placeholders before
 * anything is compared. What is left is labels, headings and copy: a difference there means the product (or
 * the demo) changed, not the calendar.
 *
 * The baseline (`baseline-text.json`) holds the fingerprint of every committed image. A real capture rewrites
 * the entries of the targets it shot; a dry capture is compared against it.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const TEXT_BASELINE_PATH = resolve(dirname(fileURLToPath(import.meta.url)), "../baseline-text.json");

const MONTH = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const WEEKDAY = "(?:Mon(?:day)?|Tue(?:s(?:day)?)?|Wed(?:nesday)?|Thu(?:r(?:s(?:day)?)?)?|Fri(?:day)?|Sat(?:urday)?|Sun(?:day)?)";

/** One line with everything that moves between capture days replaced by a placeholder. */
export function normalizeLine(line) {
  return String(line)
    // generated ids: UUIDs, then hex runs that mix letters and digits (run ids, commit hashes)
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "<id>")
    .replace(/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/g, "<id>")
    // dates: a month name next to a number, in either order; weekday names, plural or not
    .replace(new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTH}\\b\\.?(?:,?\\s*\\d{4})?`, "g"), "<date>")
    .replace(new RegExp(`\\b${MONTH}\\.?\\s*\\d{1,4}(?:(?:st|nd|rd|th)\\b)?(?:,?\\s*\\d{4})?`, "g"), "<date>")
    .replace(new RegExp(`\\b${WEEKDAY}s?\\b`, "g"), "<day>")
    // every other number, with its separators and a magnitude letter: 1,204.50 · 12/18 · 09:40 · 3 · 348.9k · 2.7M.
    // The magnitude goes with the number: a rolling total reads "348.9k" in the morning and "2.7M" by evening.
    .replace(/\d+(?:[.,:/]\d+)*(?:[kKMB]\b)?/g, "#")
    .replace(/\s+/g, " ")
    .trim();
}

/** Lines of a shot, normalized, without the ones that hold nothing but placeholders and punctuation. */
export function normalizeLines(lines) {
  return (lines ?? []).map(normalizeLine).filter((l) => /[A-Za-z]/.test(l.replace(/<(?:id|date|day)>/g, "")));
}

/**
 * Distinct lines that are in one fingerprint and not in the other. Order does not count (a row that moved a few
 * pixels changes its place in the reading order), and neither does how often a line appears: a list is a row
 * longer or shorter from one hour to the next (a rolling 5-hour total has a row only while there was activity
 * in the last five hours), which says nothing about the product. A label that is gone, or a new one, does.
 */
export function diffLines(base, now) {
  const a = new Set(base), b = new Set(now);
  const removed = [...a].filter((l) => !b.has(l));
  const added = [...b].filter((l) => !a.has(l));
  return { removed, added, changed: removed.length + added.length > 0 };
}

export function readBaseline(path = TEXT_BASELINE_PATH) {
  if (!existsSync(path)) return { targets: {} };
  const data = JSON.parse(readFileSync(path, "utf8"));
  return { ...data, targets: data.targets ?? {} };
}

/**
 * Store the fingerprints of freshly captured targets (raw lines from capture.mjs, keyed by target name).
 * Targets not in `texts` keep their entry; `keep` (a set of names) removes the entries of every other target.
 */
export function updateBaseline(texts, { path = TEXT_BASELINE_PATH, keep = null } = {}) {
  const baseline = readBaseline(path);
  for (const [name, lines] of Object.entries(texts)) baseline.targets[name] = normalizeLines(lines);
  if (keep) for (const name of Object.keys(baseline.targets)) if (!keep.has(name)) delete baseline.targets[name];
  const sorted = Object.fromEntries(Object.keys(baseline.targets).sort().map((k) => [k, baseline.targets[k]]));
  const out = {
    note: "Text fingerprint of every committed screenshot, written by the capture pipeline. Dates, numbers and ids are placeholders. Do not edit by hand.",
    targets: sorted,
  };
  writeFileSync(path, JSON.stringify(out, null, 1) + "\n");
  return Object.keys(texts).length;
}
