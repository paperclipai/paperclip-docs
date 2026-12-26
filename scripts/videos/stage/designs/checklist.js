/** Checklist: every step is in view from the first frame and ticks off as it happens. */
import { el, Screen, esc, reveal, clamp, seg, lerp, logo } from "../kit.js";
export default function (root, d, theme) {
  const M = 64, L = 570, X = M + L + 64, W = 1920 - X - M, H = 952;
  logo(root, theme, 38, { position: "absolute", left: `${M}px`, top: `${M}px` });
  const title = el(root, "display", { left: `${M}px`, top: "150px", width: `${L}px`, fontSize: "78px" }, d.title.split(" ").map((w) => `<span class="word">${esc(w)}</span>`).join(" "));
  const list = el(root, "", { left: `${M}px`, top: "400px", width: `${L}px` });
  const rows = d.cut.captions.map((c) => {
    const e = el(list, "", { display: "grid", gridTemplateColumns: "50px 1fr", padding: "12px 0", position: "relative" });
    const dot = el(e, "", { width: "28px", height: "28px", marginTop: "6px", position: "relative" }, `<svg viewBox="0 0 28 28" width="28" height="28"><circle cx="14" cy="14" r="12" fill="none" stroke-width="2.6"/><path d="M8.2 14.4l4 4 7.6-8.2" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/></svg>`);
    const text = el(e, "caption", { fontSize: "33px" }, esc(c.text));
    return { c, e, ring: dot.querySelector("circle"), tick: dot.querySelector("path"), text };
  });
  const lift = el(root, "layer", { inset: 0 });
  const screen = new Screen(lift, { x: X, y: M, w: W, h: H, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut, pad: 1.12, maxZoom: 1.75 });
  return async (t) => {
    [...title.children].forEach((s, n) => reveal(s, t + .25, n * .06, Infinity, { dy: 26, dur: .35 }));
    lift.style.transform = `translateX(${Math.round(lerp(W + M, 0, seg(t, .55, .6)))}px)`;
    rows.forEach(({ c, e, ring, tick, text }, i) => {
      reveal(e, t, .15 + i * .07, Infinity, { dy: 18, dur: .35 });
      const on = t >= c.t0, done = seg(t, c.t1 - .1, .3);
      ring.setAttribute("stroke", done > 0 ? "var(--signal)" : on ? "var(--blue)" : "var(--gray)");
      ring.setAttribute("fill", done > 0 ? "var(--signal)" : "none");
      tick.setAttribute("stroke-dashoffset", 1 - done); tick.style.opacity = done > 0 ? 1 : 0;
      text.style.color = on && t < c.t1 ? "var(--text)" : "var(--muted)";
    });
    await screen.seek(t);
  };
}
export const ownTitle = true;
