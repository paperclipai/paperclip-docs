/**
 * render.mjs — draw a cut to video. The stage (stage/index.html) is a page whose picture depends only on
 * `seek(t)`, so frames are drawn one by one and never dropped, on any machine. Frames that did not change since
 * the last one are reused, which is most of a tutorial.
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, dirname } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };

/** Serve scripts/videos plus the folders a render needs, on loopback only. */
export async function serveStage(mounts = {}) {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const [, first, ...rest] = path.split("/");
    const base = mounts[first] ?? null;
    const file = base ? resolve(base, rest.join("/")) : resolve(ROOT, `.${path}`);
    if (!file.startsWith(base ?? ROOT)) { res.writeHead(403).end(); return; }
    try { const body = await readFile(file); res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" }).end(body); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

export async function openStage(browser, stageUrl, data, theme) {
  const [width, height] = data.size;
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: theme });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => errors.push(`${r.url()} ${r.failure()?.errorText}`));
  page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${stageUrl}/stage/index.html`);
  const duration = await page.evaluate(([d, th]) => window.load(d, th), [data, theme]);
  if (errors.length) throw new Error(`stage: ${errors.join("; ")}`);
  return { page, duration, errors };
}

/** Render one theme to `out` (mp4) and a poster beside it. Returns { duration, frames, drawn }. */
export async function render(browser, stageUrl, data, theme, out, { fps = 30, posterAt } = {}) {
  mkdirSync(dirname(out), { recursive: true });
  const { page, duration, errors } = await openStage(browser, stageUrl, data, theme);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(fps), "-i", "-",
    "-vf", "scale=in_range=pc:in_color_matrix=bt601:flags=accurate_rnd+full_chroma_int,format=gbrp,scale=out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p",
    "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-threads", "2", "-tune", "animation", "-g", String(fps * 4),
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => ff.on("exit", (c) => (c ? no(new Error(`ffmpeg exited ${c}`)) : ok())));
  const frames = Math.round(duration * fps);
  let last = null, key = null, drawn = 0;
  for (let i = 0; i < frames; i++) {
    const k = await page.evaluate((t) => window.seek(t), i / fps);
    if (k !== key || !last) { last = await page.screenshot({ type: "jpeg", quality: 96 }); key = k; drawn++; }
    if (!ff.stdin.write(last)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await done;
  // The poster is the title card, before it starts to leave.
  await page.evaluate((t) => window.seek(t), posterAt ?? Math.min(1.6, data.intro - 0.45));
  writeFileSync(out.replace(/\.mp4$/, ".jpg"), await page.screenshot({ type: "jpeg", quality: 88 }));
  await page.close();
  if (errors.length) throw new Error(`stage: ${errors.join("; ")}`);
  return { duration, frames, drawn };
}
