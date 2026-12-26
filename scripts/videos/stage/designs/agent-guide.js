/** Agent guide: the CEO shows you round. Its capsule replaces the pointer and speaks the lines. */
import { el, Screen, esc, reveal, seg, lerp, glide, clamp, capsule, logo } from "../kit.js";
export default function (root, d, theme) {
  const W = 1600, H = 1000, X = 160, Y = 40, w = 54;
  const screen = new Screen(root, { x: X, y: Y, w: W, h: H, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut, pad: 1.35, maxZoom: 1.6 });
  screen.pointer.style.visibility = "hidden";
  const veil = el(root, "", { inset: 0, background: "var(--bg)" });
  const mark = logo(root, theme, 38, { position: "absolute", left: "160px", top: "110px" });
  const title = el(root, "display", { left: "520px", top: "400px", width: "1240px", fontSize: "138px" }, d.title.split(" ").map((s) => `<span class="word">${esc(s)}</span>`).join(" "));
  const ink = theme === "dark" ? "#fff" : "#0a0a0a", paper = theme === "dark" ? "#0a0a0a" : "#fff";
  const says = d.cut.captions.map((c) => ({ c, e: el(root, "caption", { background: ink, color: paper, borderRadius: "18px", padding: "18px 30px", fontSize: "46px", whiteSpace: "nowrap", zIndex: 8, left: 0, top: 0 }, esc(c.text)) }));
  const cap = capsule(root, d.agent, w, { zIndex: 9, left: 0, top: 0, transformOrigin: "50% 50%" });
  const stops = d.cut.stops; // [{ t, x, y }] in the product's own coordinates: where the agent stands
  return async (t) => {
    await screen.seek(t);
    const open = seg(t, d.intro - .4, .5);
    veil.style.opacity = 1 - open; veil.style.visibility = open >= 1 ? "hidden" : "visible";
    mark.style.opacity = 1 - open;
    [...title.children].forEach((s, n) => reveal(s, t + .25, n * .06, d.intro - .05, { dy: 40, dur: .35, out: .15 }));
    let p = { x: stops[0].x, y: stops[0].y };
    for (const [i, s] of stops.entries()) if (i && s.t <= t) { const k = glide(clamp((Math.min(t, stops[i + 1]?.t ?? t) - s.t) / .45)); p = { x: lerp(p.x, s.x, k), y: lerp(p.y, s.y, k) }; }
    const c = screen.cameraAt(t), px = X + (p.x - c.cx) * c.z + W / 2, py = Y + (p.y - c.cy) * c.z + H / 2;
    const size = lerp(4.2, 1, open), x = lerp(300, clamp(px, 190, 1700), open), y = lerp(540, clamp(py + 62, 100, 960), open);
    const hit = d.cut.clicks.findLast((k) => k.t <= t && t < k.t + .28), press = hit ? 1 - .22 * Math.sin(Math.PI * clamp((t - hit.t) / .28)) : 1;
    const beat = 1 - .07 * (.5 - .5 * Math.cos(2 * Math.PI * t / 1.6)); // the brand's 1.6 s heartbeat
    cap.style.transform = `translate(${Math.round(x - w / 2)}px, ${Math.round(y - w)}px) scale(${(size * beat).toFixed(3)}, ${(size * beat * press).toFixed(3)})`;
    for (const { c: q, e } of says) {
      reveal(e, t, q.t0 + .05, q.t1, { dy: 0, dur: .2, out: .08 });
      const bw = e.offsetWidth, flip = x + w / 2 + 18 + bw > 1890;
      e.style.transform = `translate(${Math.round(flip ? x - w / 2 - 18 - bw : x + w / 2 + 18)}px, ${Math.round(y - 46)}px)`;
    }
  };
}
export const ownTitle = true;
