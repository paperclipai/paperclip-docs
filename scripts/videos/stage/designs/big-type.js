/** Big type: each line lands full screen on the beat, then moves up as the product comes in under it. */
import { el, Screen, esc, reveal, seg, lerp, logo, glide, clamp } from "../kit.js";
const spans = (s) => s.split(" ").map((w) => `<span class="word">${esc(w)}</span>`).join(" ");
export default function (root, d, theme) {
  const GAP = d.cut.gap, W = 1800, H = 868;
  const mark = logo(root, theme, 38, { position: "absolute", left: "96px", top: "72px" });
  const title = el(root, "display", { left: "90px", bottom: "80px", width: "1740px", fontSize: "212px", lineHeight: "1", letterSpacing: "-.045em" }, spans(d.title));
  const lift = el(root, "layer", { inset: 0 });
  const screen = new Screen(lift, { x: 60, y: 170, w: W, h: H, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut, pad: 1.3, maxZoom: 1.7 });
  const caps = d.cut.captions.map((c) => ({ c, e: el(root, "display", { left: 0, top: 0, width: "1700px", fontSize: "190px", lineHeight: "1.02", letterSpacing: "-.045em", transformOrigin: "0 0", textWrap: "balance" }, spans(c.text)) }));
  const small = d.cut.captions.map((c) => ({ c, e: el(root, "display", { left: "62px", top: "52px", fontSize: "72px", whiteSpace: "nowrap" }, esc(c.text)) }));
  return async (t) => {
    await screen.seek(t);
    [...title.children].forEach((s, n) => reveal(s, t + .18, n * .12, Infinity, { dy: 60, dur: .3 }));
    const intro = t < d.intro; title.style.display = mark.style.display = intro ? "block" : "none";
    let y = 1080;
    for (const { c, e } of caps) {
      const on = t >= c.t0 && t < c.t0 + GAP; e.style.display = on ? "block" : "none";
      if (!on) continue;
      [...e.children].forEach((s, n) => reveal(s, t, c.t0 + n * .055 - .03, Infinity, { dy: 60, dur: .25 }));
      e.style.transform = `translate(90px, ${Math.round((1080 - e.offsetHeight) / 2)}px)`;
    }
    for (const { c, e } of small) reveal(e, t, c.t0 + GAP, c.t1, { dy: 34, dur: .25, out: .01 });
    const cue = d.cut.captions.findLast((c) => c.t0 <= t);
    if (cue) y = lerp(1080, 0, seg(t, cue.t0 + GAP - .06, .34));
    lift.style.transform = `translateY(${Math.round(y)}px)`; lift.style.visibility = y >= 1079 ? "hidden" : "visible";
  };
}
export const ownTitle = true;
