/**
 * run.mjs — record, cut and render the video tutorials.
 *
 *   node scripts/videos/run.mjs                    render what changed since the last run
 *   node scripts/videos/run.mjs --check            record only; report what a new release changed (exit 1 if anything did)
 *   node scripts/videos/run.mjs --only 1,5 --all   render the named tutorials, changed or not
 *
 * Flags: --at <npm version or tag> (default: latest) · --out <dir> (default: scripts/videos/out)
 *        --fps <n> · --attach (use the seeded instance already on PAPERCLIP_SCREENSHOT_PORT/HOME)
 *
 * What makes a video "changed": a new Paperclip release (it can restyle a screen without touching a word), the
 * text on screen (dates, numbers and ids aside), the tutorial's own files, or the docs page it is built from. A tutorial that can no longer be recorded keeps its old video and fails the
 * run by name, so a broken step is reported and never published.
 */
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { cpus, tmpdir } from "node:os";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { promisify } from "node:util";

const HERE = import.meta.dirname, REPO = resolve(HERE, "../.."), SHOTS = resolve(REPO, "docs/user-guides/screenshots");
const args = process.argv.slice(2);
const has = (f) => args.includes(f), flag = (f, d) => (args.includes(f) ? args[args.indexOf(f) + 1] : d);
const out = resolve(flag("--out", resolve(HERE, "out")));
const only = flag("--only")?.split(",");

const { prepareProduct } = await import("./lib/product.mjs");
const all = await Promise.all(readdirSync(resolve(HERE, "tutorials")).filter((f) => f.endsWith(".mjs")).sort()
  .map(async (f) => ({ ...(await import(`./tutorials/${f}`)).default, file: resolve(HERE, "tutorials", f) })));
const tutorials = all.filter((t) => !only || only.some((o) => t.id.includes(o))).sort((a, b) => a.id.localeCompare(b.id));
if (!tutorials.length) throw new Error(`no tutorial matches --only ${only}`);

const manifestPath = resolve(out, "manifest.json");
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { tutorials: {} };
const hash = (...parts) => createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 16);
const files = (dir) => readdirSync(resolve(HERE, dir)).filter((f) => /\.(m?js|css|html)$/.test(f)).sort().map((f) => readFileSync(resolve(HERE, dir, f), "utf8")).join("\0");
const engine = hash(files("stage"), readFileSync(resolve(HERE, "lib/timing.mjs"), "utf8"));

// Films only need the release; the demo homes and seeds are the screenshot pipeline's.
const product = prepareProduct(flag("--at", "latest"));
process.env.PAPERCLIP_REPO = product.dir;
const work = mkdtempSync(resolve(tmpdir(), "paperclip-videos-"));
const attach = has("--attach");
if (!attach) { process.env.PAPERCLIP_SCREENSHOT_HOME = resolve(work, "home"); process.env.PAPERCLIP_SCREENSHOT_SEED_IDS = resolve(work, "seed-ids.json"); }

const { BASE_URL, SEED_IDS_PATH } = await import("../screenshots/config.mjs");
const { createRecorder } = await import("./lib/recorder.mjs");
const { cut, vtt, readTime, PACE } = await import("./lib/timing.mjs");
const { diffLines } = await import("../screenshots/lib/fingerprint.mjs");
const { render, serveStage } = await import("./lib/render.mjs");
const { readChapters, pageCut } = await import("./lib/page-cut.mjs");
const { withDb } = await import("../screenshots/lib/engine.mjs");
const { launchBrowser } = await import("../screenshots/lib/browser.mjs");

const browser = await launchBrowser();
const failures = [];
let instance = null, dirty = false;

/** Bundled plugins live in the source tree, not in the npm package. No tutorial shows one. */
const EXPECTED_SEED_GAPS = /install bundled plugins|LLM Wiki plugin/;

/** The demo has no accounts and no internet; lib/stand-in.mjs answers for the two services tutorials connect to. */
const boot = async (reuse) => {
  const { startInstance } = await import("../screenshots/lib/instance.mjs");
  instance = await startInstance({ reuse, env: { NODE_OPTIONS: `--import ${resolve(HERE, "lib/stand-in.mjs")}` } });
};

/** Put the demo back as it was seeded, after a tutorial that changed it (`changes: true`). */
async function restoreDemo() {
  const home = process.env.PAPERCLIP_SCREENSHOT_HOME;
  await instance.stop();
  rmSync(home, { recursive: true, force: true });
  cpSync(resolve(work, "home-seeded"), home, { recursive: true, preserveTimestamps: true });
  await boot(true);
  dirty = false;
}

async function startDemo() {
  if (attach) return;
  const { COMPANIES, writeRouteIds } = await import("../screenshots/seed/index.mjs");
  const { runSeed } = await import("../screenshots/lib/engine.mjs");
  await boot(false);
  for (const key of Object.keys(COMPANIES)) {
    try { await runSeed((await COMPANIES[key]()).default); } catch (err) {
      const bad = (err.failures ?? [{ step: key, error: err.message }]).filter((f) => !EXPECTED_SEED_GAPS.test(f.step));
      if (bad.length) throw new Error(`demo seed failed: ${bad.map((f) => `${f.step}: ${f.error}`).join("; ")}`);
    }
  }
  writeRouteIds();
  if (!tutorials.some((t) => t.changes)) return;
  await instance.stop(); // copy it at rest, so the database files are whole
  cpSync(process.env.PAPERCLIP_SCREENSHOT_HOME, resolve(work, "home-seeded"), { recursive: true, preserveTimestamps: true });
  await boot(true);
}

/** Run a `paperclipai …` line (pipes included) in a shell against the demo instance and return what it printed. */
async function cli(line) {
  const home = resolve(work, "cli-home"), bin = resolve(home, "bin");
  if (!existsSync(bin)) {
    mkdirSync(bin, { recursive: true });
    writeFileSync(resolve(bin, "paperclipai"), `#!/bin/sh\nexec "${process.env.PAPERCLIP_SCREENSHOT_NODE || process.execPath}" "${resolve(product.dir, "../node_modules/paperclipai/dist/index.js")}" "$@"\n`, { mode: 0o755 });
  }
  const { stdout } = await promisify(execFile)("bash", ["-o", "pipefail", "-c", line],
    { env: { PATH: `${bin}:${process.env.PATH}`, HOME: home, PAPERCLIP_TELEMETRY_DISABLED: "1", NO_COLOR: "1" }, cwd: home });
  return stdout.trim();
}

/** Call the demo's own API, to put a screen in the state a tutorial starts from. */
async function api(method, path, body) {
  const res = await fetch(`${BASE_URL}/api${path}`, { method, headers: { "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

const pngSize = (file) => { const b = readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

/** Record (or read) one tutorial: returns what the stage draws plus its text, for the change check. */
async function take(t) {
  const pace = PACE[t.pace ?? "calm"], INTRO = pace.intro;
  const base = { id: t.id, size: t.size, format: t.format, eyebrow: t.eyebrow, title: t.title, end: t.end, url: t.url, intro: INTRO, outro: pace.outro };
  if (t.format === "page") {
    const chapters = readChapters(resolve(REPO, t.page)).map((c) => {
      const sizes = ["light", "dark"].map((th) => pngSize(resolve(SHOTS, th, c.image)));
      if (`${sizes[0]}` !== `${sizes[1]}`) throw new Error(`${c.image}: light and dark differ in size`);
      return { ...c, imageSize: sizes[0] };
    });
    if (chapters.length < 3) throw new Error(`${t.page}: only ${chapters.length} illustrated sections, not enough for a video`);
    const pictures = chapters.flatMap((c) => ["light", "dark"].map((th) => hash(readFileSync(resolve(SHOTS, th, c.image), "base64"))));
    return { data: { ...base, shots: "/shots", cut: pageCut(chapters, { start: INTRO }) }, text: [...chapters.flatMap((c) => [c.heading, c.body, ...c.items.map((i) => `${i.label}: ${i.text}`)]), ...pictures] };
  }
  if (t.format === "explainer") {
    for (const s of t.scenes) {
      const [file, ...quotes] = s.source, page = readFileSync(resolve(REPO, file), "utf8").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
      for (const q of quotes) if (!page.includes(q)) throw new Error(`scene "${s.scene}" rests on a sentence that is no longer in ${file}: "${q}"`);
    }
    let at = INTRO;
    const captions = t.scenes.map((s) => { const t0 = at; at += Math.max(s.min, readTime(s.caption)); return { scene: s.scene, text: s.caption, t0, t1: at }; });
    return { data: { ...base, cut: { captions, end: at + 0.3 } }, text: t.scenes.map((s) => s.caption) };
  }
  const ids = JSON.parse(readFileSync(SEED_IDS_PATH, "utf8"));
  const rec = await createRecorder({ browser, baseUrl: BASE_URL, ids, outDir: resolve(work, "takes", t.id), viewport: t.viewport });
  rec.baseUrl = BASE_URL;
  if (dirty && !attach) await restoreDemo();
  dirty = Boolean(t.changes);
  await t.record(rec, { cli, api, db: withDb });
  const footage = await rec.finish();
  return { data: { ...base, version: `Recorded on v${product.version}`, viewport: footage.viewport, footage: `/takes/${t.id}`, cut: cut(footage.beats, { start: INTRO, pace }) }, text: footage.text };
}

let changed = 0;
try {
  const filmed = tutorials.filter((t) => t.record);
  if (filmed.length) await startDemo();
  const jobs = [];
  for (const t of tutorials) {
    try {
      const { data, text } = await take(t);
      const before = manifest.tutorials[t.id], source = hash(readFileSync(t.file, "utf8"), engine);
      const diff = diffLines(before?.text ?? [], text);
      const why = !before ? "new" : diff.changed ? "screen text changed" : before.source !== source ? "script or design changed"
        : t.record && before.version !== product.version ? `new release, ${before.version} → ${product.version}` : null;
      if (why) changed++;
      console.log(`${t.id}: ${why ?? "unchanged"}${before && diff.changed ? `\n${diff.removed.map((l) => `    - ${l}`).concat(diff.added.map((l) => `    + ${l}`)).slice(0, 20).join("\n")}` : ""}`);
      if (has("--check") || (!why && !has("--all"))) continue;
      jobs.push({ t, data, entry: { title: t.title, format: t.format, version: t.record ? product.version : null, source, text } });
    } catch (err) {
      // A missing button is a Playwright timeout; the line that names it comes further down the message.
      const step = /waiting for .+/.exec(err.message.replace(/\x1b\[\d+m/g, ""))?.[0];
      failures.push(`${t.id}: ${err.message.split("\n")[0]}${step ? ` (${step})` : ""}`);
      console.error(`${t.id}: FAILED ${err.stack}`);
    }
  }
  if (instance) { await instance.stop(); instance = null; }

  const stage = await serveStage({ takes: resolve(work, "takes"), shots: SHOTS });
  const queue = jobs.flatMap((j) => ["light", "dark"].map((theme) => ({ ...j, theme })));
  const results = new Map();
  await Promise.all(Array.from({ length: Math.min(queue.length, Math.max(1, cpus().length)) }, async () => {
    const own = await launchBrowser(); // one browser per worker, so screenshots do not queue behind each other
    for (let q; (q = queue.shift());) {
      const t0 = Date.now();
      try {
        // Render beside the old file and move both themes into place together, below.
        const r = await render(own, stage.url, q.data, q.theme, resolve(work, "render", q.t.id, `${q.theme}.mp4`), { fps: Number(flag("--fps", 30)) });
        results.set(`${q.t.id}/${q.theme}`, r);
        console.log(`${q.t.id} ${q.theme}: ${r.duration.toFixed(1)} s, ${r.drawn} of ${r.frames} frames drawn, ${Math.round((Date.now() - t0) / 1000)} s`);
      } catch (err) { failures.push(`${q.t.id} ${q.theme}: ${err.message}`); console.error(err); }
    }
    await own.close();
  }));
  stage.close();
  for (const { t, data, entry } of jobs) {
    const pair = ["light", "dark"].map((th) => results.get(`${t.id}/${th}`));
    if (pair.some((r) => !r)) continue; // never publish one theme without the other
    const dir = resolve(out, t.id);
    mkdirSync(dir, { recursive: true });
    for (const th of ["light", "dark"]) for (const ext of ["mp4", "jpg"]) writeFileSync(resolve(dir, `${th}.${ext}`), readFileSync(resolve(work, "render", t.id, `${th}.${ext}`)));
    writeFileSync(resolve(dir, "captions.vtt"), vtt(data.cut.captions));
    manifest.tutorials[t.id] = { ...entry, seconds: Math.round(pair[0].duration * 10) / 10 };
  }
  if (jobs.length) { mkdirSync(out, { recursive: true }); writeFileSync(manifestPath, JSON.stringify(manifest, null, 1) + "\n"); }
} finally {
  if (instance) await instance.stop();
  await browser.close();
  if (!has("--keep")) rmSync(work, { recursive: true, force: true }); else console.log(`kept ${work}`);
}
if (failures.length) { console.error(`\n${failures.length} failure(s); the old videos were kept:\n${failures.map((f) => `  - ${f}`).join("\n")}`); process.exit(1); }
if (has("--check") && changed) { console.log(`\n${changed} tutorial(s) need a new render.`); process.exit(1); }
