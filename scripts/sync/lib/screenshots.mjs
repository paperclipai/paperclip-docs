// screenshots.mjs — the rules the screenshot gates check, as plain functions (the gates are thin wrappers).

/** The names in `export const MANUAL_CAPTURES = new Set([...])` of a routes.mjs source text; null if it has no such list. */
export function manualCapturesIn(source) {
  const m = /export const MANUAL_CAPTURES = new Set\(\[([\s\S]*?)\]\)/.exec(source);
  if (!m) return null;
  const body = m[1].replace(/\/\/.*$/gm, "");
  return new Set([...body.matchAll(/["'`]([^"'`]+)["'`]/g)].map((x) => x[1]));
}

/** Hand-made images added since `baseSource` (the base ref's routes.mjs). The list is closed, so any is a failure. */
export function newManualCaptures(baseSource, current) {
  const before = manualCapturesIn(baseSource);
  if (!before) return [];
  return [...current].filter((name) => !before.has(name)).sort();
}

/**
 * Pipeline images that were not captured from `sha`. `files` are the registry file names the pipeline owns
 * ("light/agents/list.png"); `exists(file)` says whether the PNG is in the tree.
 */
export function capturesNotAt({ entries, files, sha, exists = () => true }) {
  const byFile = new Map(entries.map((e) => [e.file, e]));
  const out = [];
  for (const file of files) {
    const e = byFile.get(file);
    if (!e) out.push({ file, problem: "no registry entry" });
    else if (!exists(file)) out.push({ file, problem: "the image is missing" });
    else if (!e.captured_sha) out.push({ file, problem: "never captured by the pipeline" });
    else if (!(sha.startsWith(e.captured_sha) || e.captured_sha.startsWith(sha))) {
      out.push({ file, problem: `captured from ${e.captured_against ?? "?"} (${String(e.captured_sha).slice(0, 10)})` });
    }
  }
  return out;
}

/** "light/a/b.png" and "dark/a/b.png" → "a/b", once. */
export function shotNames(files) {
  return [...new Set(files.map((f) => f.replace(/^(light|dark)\//, "").replace(/\.png$/, "")))];
}
