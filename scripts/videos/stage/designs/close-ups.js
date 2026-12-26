/** Close-ups: no window. Only the piece of the product that matters, cut out and large, beside the line about it. */
import { el, Screen, Words, Steps, glide, clamp, lerp, seg, reveal, esc, logo } from "../kit.js";
export default function (root, d, theme) {
  const { width: vw, height: vh } = d.viewport, M = 96, CX = 1290, CY = 520, BW = 1070, BH = 860;
  const lift = el(root, "layer", { inset: 0 });
  const screen = new Screen(lift, { x: 0, y: 0, w: vw, h: vh, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut });
  const pieces = d.cut.pieces; // [{ t, rect }]
  const at = (t) => {
    let r = pieces[0].rect;
    for (const [i, p] of pieces.entries()) if (p.t <= t && i) { const k = glide(clamp((Math.min(t, pieces[i + 1]?.t ?? t) - p.t) / .5)); r = Object.fromEntries(["x", "y", "w", "h"].map((q) => [q, lerp(r[q], p.rect[q], k)])); }
    return r;
  };
  screen.cameraAt = (t) => {
    const r = at(t), z = Math.min(BW / r.w, BH / r.h, 3), w = r.w * z, h = r.h * z;
    screen.w = w; screen.h = h;
    Object.assign(screen.el.style, { left: `${CX - w / 2}px`, top: `${CY - h / 2}px`, width: `${w}px`, height: `${h}px`, borderRadius: "28px" });
    return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, z };
  };
  logo(root, theme, 38, { position: "absolute", left: `${M}px`, top: "72px" });
  const box = { left: `${M}px`, top: "300px", width: "560px", lineHeight: "1.04", letterSpacing: "-.035em", textWrap: "wrap" };
  const caps = new Words(root, d.cut.captions, box, 92);
  const title = el(root, "display", { ...box, width: "600px" }, d.title.split(" ").map((w) => `<span class="word">${esc(w)}</span>`).join(" ")); title.style.fontSize = "104px";
  const steps = new Steps(root, d.cut.captions, { x: M, y: 1004, w: 500, h: 6 });
  const mid = (e) => { e.style.top = `${CY - e.offsetHeight / 2}px`; };
  return async (t) => {
    for (const { e } of caps.cues) mid(e); mid(title);
    await screen.seek(t); caps.seek(t); steps.seek(t);
    [...title.children].forEach((s, n) => reveal(s, t + .25, n * .06, d.intro, { dy: 40, dur: .35, out: .12 }));
    lift.style.transform = `translateX(${Math.round(lerp(1300, 0, seg(t, .35, .6)))}px)`;
  };
}
export const ownTitle = true;
