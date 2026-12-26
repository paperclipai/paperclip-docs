/** Format 1: the product fills the frame; one sentence per step below it. */
import { el, Screen, Captions, Steps, esc, reveal } from "./kit.js";
export default function (root, d, theme) {
  const W = 1344, H = 840, X = (1920 - W) / 2, Y = 48;
  const screen = new Screen(root, { x: X, y: Y, w: W, h: H, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut });
  const nums = d.cut.captions.map((c, i) => ({ c, e: el(root, "mono", { left: `${X}px`, top: "929px", fontSize: "25px", color: "var(--muted)" }, esc(`${i + 1}/${d.cut.captions.length}`)) }));
  const caps = new Captions(root, d.cut.captions, { left: `${X + 92}px`, top: "920px", width: `${W - 92}px` }, 38);
  const steps = new Steps(root, d.cut.captions, { x: X, y: 1040, w: W });
  return async (t) => { await screen.seek(t); caps.seek(t); steps.seek(t); for (const { c, e } of nums) reveal(e, t, c.t0 + .05, c.t1 + .02, { dur: .4, out: .18 }); };
}
