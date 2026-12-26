/** Full frame: the product runs edge to edge and the words sit on it in one solid block. */
import { el, Screen, Words, reveal, esc, clamp, seg, lerp, logo } from "../kit.js";
export default function (root, d, theme) {
  const screen = new Screen(root, { x: 0, y: 0, w: 1920, h: 1080, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut, pad: 1.45, maxZoom: 1.7 });
  Object.assign(screen.el.style, { border: 0, borderRadius: 0 });
  // The whole window is lifted by the height of the words, so they never cover the bottom of the product.
  const frame = screen.frame.bind(screen);
  screen.frame = (r) => (r ? frame(r) : { ...screen.home, cy: d.viewport.height - (1080 - 150) / screen.base + 540 / screen.base });
  const ink = theme === "dark" ? "#fff" : "#0a0a0a", paper = theme === "dark" ? "#0a0a0a" : "#fff";
  const block = el(root, "abs", { left: 0, bottom: 0, background: ink, zIndex: 6 });
  const title = el(block, "display abs", { left: "72px", bottom: "64px", width: "1240px", fontSize: "132px", color: paper }, d.title.split(" ").map((w) => `<span class="word">${esc(w)}</span>`).join(" "));
  const mark = logo(block, theme === "dark" ? "light" : "dark", 40, { position: "absolute", left: "76px", top: "60px" });
  const caps = new Words(block, d.cut.captions, { left: "56px", top: "0", lineHeight: "150px", whiteSpace: "nowrap", color: paper }, 68);
  const width = caps.cues.map(({ e }) => e);
  const bar = el(root, "abs", { left: 0, top: 0, height: "8px", background: ink, zIndex: 7 });
  return async (t) => {
    await screen.seek(t); caps.seek(t);
    const k = seg(t, d.intro - .2, .4);
    const i = Math.max(0, d.cut.captions.findLastIndex((c) => c.t0 <= t)), w = width.map((e) => e.scrollWidth + 112);
    const to = lerp(w[Math.max(0, i - 1)], w[i], seg(t, d.cut.captions[i].t0, .3));
    Object.assign(block.style, { width: `${Math.round(lerp(1400, to, k))}px`, height: `${Math.round(lerp(560, 150, k))}px` });
    [...title.children].forEach((s, n) => reveal(s, t + .25, n * .06, d.intro - .12, { dy: 40, dur: .35, out: .12 }));
    mark.style.opacity = 1 - seg(t, d.intro - .24, .12);
    bar.style.width = `${clamp((t - d.intro) / (d.cut.end - d.intro)) * 100}%`;
  };
}
export const ownTitle = true;
