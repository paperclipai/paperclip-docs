/** Format 1: the product fills the frame and one short line per step sits below it, large. */
import { el, Screen, Words, Steps, lerp, seg } from "./kit.js";
export default function (root, d, theme) {
  const W = 1376, H = 860, X = (1920 - W) / 2, Y = 40;
  const lift = el(root, "layer", { inset: 0 }); // the window comes up as the title card goes
  const screen = new Screen(lift, { x: X, y: Y, w: W, h: H, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut, pad: 1.2 });
  const cues = d.cut.captions.map((c, i, all) => (i === all.length - 1 ? { ...c, t1: d.cut.end + .4 } : c)); // the last line stays until the end card covers it
  const caps = new Words(root, cues, { left: `${X}px`, top: "934px", width: `${W}px` }, 56);
  const steps = new Steps(root, d.cut.captions, { x: X, y: 1036, w: W, h: 6 });
  return async (t) => {
    lift.style.transform = `translateY(${Math.round(lerp(150, 0, seg(t, d.intro - .4, .6)))}px)`;
    await screen.seek(t); caps.seek(t); steps.seek(t);
  };
}
