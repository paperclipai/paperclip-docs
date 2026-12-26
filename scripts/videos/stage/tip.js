/** Format 5: one shortcut, one payoff, square. Large keys above, a tight crop of the product below. */
import { el, Screen, Captions, reveal, esc, seg } from "./kit.js";
export default function (root, d, theme) {
  const S = 1080, M = 60;
  const caps = new Captions(root, d.cut.captions, { left: `${M}px`, top: "56px", width: `${S - 2 * M}px` }, 56);
  const screen = new Screen(root, { x: M, y: 330, w: S - 2 * M, h: S - 330 - M, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut, home: d.home, maxZoom: 2, pad: 1.08 });
  const keys = d.cut.keys.map((k) => ({ k, e: el(root, "abs", { left: `${M}px`, top: "216px", display: "flex", gap: "14px" },
    k.label.map((x) => `<span class="keycap" style="height:84px;min-width:84px;padding:0 24px;font-size:36px">${esc(x)}</span>`).join("")) }));
  return async (t) => {
    await screen.seek(t); caps.seek(t);
    keys.forEach(({ k, e }, i) => {
      reveal(e, t, k.t - .75, keys[i + 1] ? keys[i + 1].k.t - .75 : k.t + 2.2);
      const down = t > k.t && t < k.t + .22;
      for (const c of e.children) { c.style.transform = down ? "translateY(4px)" : "none"; c.style.borderBottomWidth = down ? "2px" : "6px"; }
    });
  };
}
