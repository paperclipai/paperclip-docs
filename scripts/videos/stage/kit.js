/** kit.js — shared drawing helpers. Everything here is a function of time; nothing animates by itself. */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;

/** cubic-bezier(x1,y1,x2,y2) solved for x: the brand's --ease-enter and --ease-exit. */
function bezier(x1, y1, x2, y2) {
  const f = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (f(x1, x2, m) < x) lo = m; else hi = m; } return f(y1, y2, (lo + hi) / 2); };
}
export const enter = bezier(.2, .8, .2, 1);
export const exit = bezier(.4, 0, 1, .6);
export const glide = bezier(.45, 0, .2, 1); // camera and pointer: long moves need a soft start
export const seg = (t, t0, dur, ease = enter) => ease(clamp((t - t0) / dur));

export function el(parent, cls = "", style = {}, html) {
  const e = document.createElement("div");
  if (cls) e.className = cls;
  Object.assign(e.style, style);
  if (html !== undefined) e.innerHTML = html;
  parent.append(e);
  return e;
}
export const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const r3 = (v) => Math.round(v * 1000) / 1000;

/** The brand entrance: fade in with a 12 px rise; optional exit. */
export function reveal(e, t, t0, t1 = Infinity, { dy = 12, dur = .45, out = .25 } = {}) {
  const a = seg(t, t0, dur), b = t1 === Infinity ? 0 : seg(t, t1 - out, out, exit);
  e.style.opacity = r3(a * (1 - b));
  e.style.transform = `translateY(${r3((1 - a) * dy)}px)`;
  e.style.visibility = a * (1 - b) <= 0.001 ? "hidden" : "visible";
}
export const img = (src) => { const i = new Image(); i.src = src; i.alt = ""; return i; };
export function logo(parent, theme, h, style = {}, kind = "lockup") {
  const e = el(parent, "", style);
  const i = img(`../brand/paperclip-${kind}-${theme === "dark" ? "white" : "black"}.svg`);
  i.style.height = `${h}px`; i.style.display = "block";
  e.append(i);
  return e;
}

/** Capsule gradients from the brand's agent palette (agents only). */
export const AGENT = { 1: ["#f7cfdc", "#1f7a3a"], 2: ["#c9a9e8", "#ee79a1"], 5: ["#1f4dd6", "#3aa35c"], 6: ["#e94b27", "#5a1122"], 7: ["#7eb6e3", "#ee79a1"], 8: ["#9ce8a7", "#bd7ff0"], 9: ["#f3b49e", "#1f4ed4"], 10: ["#f2d95f", "#4fbcba"] };
export const capsule = (parent, id, w, style = {}) => el(parent, "capsule abs", { width: `${w}px`, height: `${w * 2}px`, background: `linear-gradient(to bottom, ${AGENT[id].join(", ")})`, ...style });
export const chipHtml = (tone, label) => `<span class="chip" style="background:var(--chip-${tone});color:var(--chip-${tone}-t);border-color:var(--chip-${tone}-b)">${esc(label)}</span>`;

/** The product window: stills, camera, pointer and clicks. */
export class Screen {
  constructor(parent, { x, y, w, h, viewport, footage, theme, tracks, maxZoom = 1.9, home = null, pad = 1.35 }) {
    Object.assign(this, { w, h, viewport, tracks, maxZoom, pad });
    this.el = el(parent, "screen", { position: "absolute", left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    this.cam = el(this.el, "cam", { width: `${viewport.width}px`, height: `${viewport.height}px` });
    this.stills = new Map();
    for (const s of tracks.screens) if (!this.stills.has(s.img)) {
      const i = img(`${footage}/${s.img}-${theme}.png`); i.style.display = "none"; this.cam.append(i); this.stills.set(s.img, i);
    }
    this.base = Math.max(w / viewport.width, h / viewport.height);
    this.home = this.frame(home);
    this.pointer = el(this.el, "pointer abs", {}, `<svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 3l14 8.2-6.3 1.5L9.2 19z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`);
    this.click = el(this.el, "click abs");
    this.marks = (tracks.marks ?? []).map((m) => ({ m, e: el(this.el, "mark abs") }));
  }
  /** Camera state (centre and zoom) that frames a rectangle; null is the whole window. */
  frame(rect) {
    const { width: vw, height: vh } = this.viewport;
    if (!rect) return this.home ?? { cx: vw / 2, cy: vh / 2, z: this.base };
    const z = clamp(Math.min(this.w / (rect.w * this.pad), this.h / (rect.h * this.pad)), this.base, this.base * this.maxZoom);
    const hw = this.w / z / 2, hh = this.h / z / 2;
    return { cx: clamp(rect.x + rect.w / 2, hw, vw - hw), cy: clamp(rect.y + rect.h / 2, hh, vh - hh), z };
  }
  cameraAt(t) {
    let c = { ...this.home };
    const kf = this.tracks.camera;
    for (let i = 0; i < kf.length && kf[i].t <= t; i++) {
      const until = Math.min(t, kf[i + 1]?.t ?? Infinity), k = glide(clamp((until - kf[i].t) / (this.tracks.cameraMove ?? .9))), to = this.frame(kf[i].rect);
      c = { cx: lerp(c.cx, to.cx, k), cy: lerp(c.cy, to.cy, k), z: lerp(c.z, to.z, k) };
    }
    return c;
  }
  async seek(t) {
    const { screens, pointer, clicks } = this.tracks;
    let i = screens.findLastIndex((s) => s.t <= t);
    if (i < 0) i = 0;
    const cur = screens[i], prev = screens[i - 1], k = cur.fade ? clamp((t - cur.t) / cur.fade) : 1;
    for (const [n, e] of this.stills) {
      const on = n === cur.img || (k < 1 && prev && n === prev.img);
      e.style.display = on ? "block" : "none";
      if (n === cur.img) { e.style.opacity = prev ? r3(k) : 1; e.style.zIndex = 2; } else { e.style.opacity = 1; e.style.zIndex = 1; }
      if (on) await e.decode();
    }
    const c = this.cameraAt(t);
    const px = (x) => (x - c.cx) * c.z + this.w / 2, py = (y) => (y - c.cy) * c.z + this.h / 2;
    this.cam.style.transform = `translate(${r3(px(0))}px, ${r3(py(0))}px) scale(${r3(c.z * 1000) / 1000})`;
    let p = { x: this.viewport.width * .62, y: this.viewport.height * 1.08 }, moved = false;
    for (const s of pointer) if (s.t <= t) { const m = glide(clamp((t - s.t) / s.dur)); p = { x: lerp(p.x, s.x, m), y: lerp(p.y, s.y, m) }; moved = true; }
    this.pointer.style.display = moved ? "block" : "none";
    this.pointer.style.transform = `translate(${r3(px(p.x) - 8)}px, ${r3(py(p.y) - 5)}px)`;
    const hit = clicks.findLast((s) => s.t <= t && t < s.t + .45);
    this.click.style.display = hit ? "block" : "none";
    if (hit) { const m = seg(t, hit.t, .45), d = 18 + 58 * m; Object.assign(this.click.style, { width: `${r3(d)}px`, height: `${r3(d)}px`, left: `${r3(px(hit.x) - d / 2)}px`, top: `${r3(py(hit.y) - d / 2)}px`, opacity: r3(1 - m) }); }
    for (const { m, e } of this.marks) {
      reveal(e, t, m.t, m.t1, { dy: 0, dur: .3, out: .12 });
      const g = lerp(16, 4, seg(t, m.t, .35)), { x, y, w, h } = m.rect; // closes in on its target
      Object.assign(e.style, { left: `${r3(px(x) - g)}px`, top: `${r3(py(y) - g)}px`, width: `${r3(w * c.z + 2 * g)}px`, height: `${r3(h * c.z + 2 * g)}px` });
    }
  }
}

/** Captions that arrive word by word, for a brisk video. Out fast, so the next line is never late. */
export class Words {
  constructor(parent, cues, style, size) {
    this.cues = cues.map((c) => ({ c, e: el(parent, "caption abs", { ...style, fontSize: `${size}px` }, c.text.split(" ").map((w) => `<span class="word">${esc(w)}</span>`).join(" ")) }));
  }
  seek(t) {
    for (const { c, e } of this.cues) {
      reveal(e, t, c.t0 - .01, c.t1, { dy: 0, dur: .01, out: .1 });
      [...e.children].forEach((w, i) => reveal(w, t, c.t0 + i * .045, Infinity, { dy: 26, dur: .32 }));
    }
  }
}

/** Captions that replace one another in place. */
export class Captions {
  constructor(parent, cues, style, size, extra = "") {
    this.cues = cues.map((c) => ({ c, e: el(parent, `caption abs ${extra}`, { ...style, fontSize: `${size}px` }, esc(c.text)) }));
  }
  seek(t) { for (const { c, e } of this.cues) reveal(e, t, c.t0 + .05, c.t1 + .02, { dur: .4, out: .18 }); }
}

/** Progress as one hairline segment per step. */
export class Steps {
  constructor(parent, cues, { x, y, w, gap = 10, h = 4 }) {
    const n = cues.length, sw = (w - gap * (n - 1)) / n;
    this.bars = cues.map((c, i) => { const b = el(parent, "track abs", { left: `${x + i * (sw + gap)}px`, top: `${y}px`, width: `${sw}px`, height: `${h}px`, borderRadius: "2px", overflow: "hidden" }); return { c, f: el(b, "fill", { height: "100%", width: "0" }) }; });
  }
  seek(t) { for (const { c, f } of this.bars) f.style.width = `${r3(clamp((t - c.t0) / (c.t1 - c.t0)) * 100)}%`; }
}
