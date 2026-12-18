/**
 * engine.mjs — the small seeding engine.
 *
 * - One state file per instance home (seed-state.json) holds every id the seed
 *   created, so a phase can be re-run against a live instance (--serve) and
 *   skip what already exists.
 * - step(name, fn) runs one best-effort piece and records the outcome. Any
 *   failure is collected; runSeed() prints them all and throws at the end, so a
 *   broken seed never goes on to capture.
 * - Companies are declared as { key, phases: [{ name, run }] }. A company with
 *   several capture phases (a day-one company photographed as it grows) lists
 *   them with `capturePhase` markers; runSeed(company, { until }) stops after a
 *   given phase so capture can run in between (see seed/index.mjs).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BASE_URL, HOME, openDb } from "./env.mjs";

export const STATE_PATH = resolve(HOME, "seed-state.json");

export function loadIds() {
  return existsSync(STATE_PATH) ? JSON.parse(readFileSync(STATE_PATH, "utf8")) : {};
}
export function saveIds(ids) {
  writeFileSync(STATE_PATH, JSON.stringify(ids, null, 2));
}

export async function withDb(fn) {
  const sql = openDb();
  try { return await fn(sql); } finally { await sql.end(); }
}

/** Failures recorded by step() during this process. */
export const failures = [];

/**
 * Run one seed step. Returns the step's value, or null when it threw; the
 * failure is recorded and reported by runSeed().
 */
export function step(log = null) {
  return async (name, fn) => {
    try {
      const r = await fn();
      log?.push([name, "ok"]);
      return r;
    } catch (e) {
      const msg = String(e?.message ?? e).slice(0, 300);
      log?.push([name, msg]);
      failures.push({ step: name, error: msg });
      console.log(`seed: FAIL ${name}: ${msg}`);
      return null;
    }
  };
}

/** Throw if a required value is missing (a seed step the capture depends on). */
export function must(value, what) {
  if (value === null || value === undefined || value === false) throw new Error(`missing: ${what}`);
  return value;
}

/** multipart upload (Buffer or a file under ASSETS) to an API path. */
export const ASSETS = resolve(import.meta.dirname, "..", "assets", "out");
export async function upload(path, name, type, body, fields = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  fd.append("file", new Blob([body ?? readFileSync(resolve(ASSETS, name))], { type }), name);
  const r = await fetch(`${BASE_URL}/api${path}`, { method: "POST", body: fd });
  const t = await r.text();
  if (!r.ok) throw new Error(`upload ${path} ${name} → ${r.status}: ${t.slice(0, 300)}`);
  return JSON.parse(t);
}

export const mime = (n) =>
  n.endsWith(".png") ? "image/png" : n.endsWith(".pdf") ? "application/pdf" : n.endsWith(".csv") ? "text/csv"
    : n.endsWith(".html") ? "text/html" : "application/octet-stream";

/**
 * Run a company's phases in order. `from`/`until` select a slice by phase name
 * (for multi-phase companies and for re-running one phase). Throws, after all
 * selected phases ran, if any phase or step failed.
 */
export async function runSeed(company, { from = null, until = null, only = null, log = console.log } = {}) {
  const names = company.phases.map((p) => p.name);
  const start = from ? names.indexOf(from) : 0;
  const end = until ? names.indexOf(until) : names.length - 1;
  if (start < 0 || end < 0) throw new Error(`seed: unknown phase ${from ?? until} for ${company.key}`);
  const timings = [];
  for (const phase of company.phases.slice(start, end + 1)) {
    if (only && !only.includes(phase.name)) continue;
    const t0 = Date.now();
    log(`seed: ${company.key} › ${phase.name}`);
    try {
      await phase.run();
    } catch (e) {
      failures.push({ step: `${company.key} › ${phase.name}`, error: String(e?.stack ?? e).slice(0, 600) });
      log(`seed: PHASE FAILED ${phase.name}: ${e?.message ?? e}`);
      if (phase.critical !== false) break;
    }
    timings.push([phase.name, Date.now() - t0]);
    log(`seed: ${phase.name} done in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  if (failures.length) {
    const lines = failures.map((f) => `  - ${f.step}: ${f.error.split("\n")[0]}`).join("\n");
    const err = new Error(`seed: ${failures.length} step(s) failed:\n${lines}`);
    err.failures = [...failures];
    err.timings = timings;
    throw err;
  }
  return timings;
}
