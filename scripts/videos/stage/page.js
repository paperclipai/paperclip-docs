/** Format 4: a docs page, read as chapters. Every word and picture comes from the page. */
import { el, esc, img, reveal, seg, lerp, Steps, clamp } from "./kit.js";
export default function (root, d, theme) {
  const BX = 790, BY = 64, BW = 1066, BH = 890;
  const chapters = d.cut.captions.map((c, i) => {
    const left = el(root, "abs", { left: "64px", top: "64px", width: "660px" });
    const n = el(left, "mono", { fontSize: "24px", color: "var(--muted)", marginBottom: "26px" }, esc(`${i + 1}/${d.cut.captions.length}`));
    const h = el(left, "display", { fontSize: "60px", marginBottom: "28px" }, esc(c.heading));
    const p = el(left, "lede", { fontSize: "30px", marginBottom: "34px" }, esc(c.body));
    const items = c.items.map((x) => el(left, "item", {}, `<b>${esc(x.label)}</b> ${esc(x.text)}`));
    const [iw, ih] = c.imageSize, k = Math.min(BW / iw, BH / ih), w = iw * k, hgt = ih * k;
    const box = el(root, "shot", { left: `${BX + (BW - w) / 2}px`, top: `${BY + (BH - hgt) / 2}px`, width: `${w}px`, height: `${hgt}px` });
    const pic = img(`${d.shots}/${theme}/${c.image}`); box.append(pic);
    return { c, parts: [n, h, p], items, box, pic, left };
  });
  const steps = new Steps(root, d.cut.captions, { x: 64, y: 1010, w: 1792 });
  return async (t) => {
    steps.seek(t);
    for (const { c, parts, items, box, pic, left } of chapters) {
      const on = t >= c.t0 - .05 && t < c.t1 + .05;
      left.style.display = box.style.display = on ? "block" : "none";
      if (!on) continue;
      parts.forEach((e, i) => reveal(e, t, c.t0 + i * .14, c.t1));
      items.forEach((e, i) => reveal(e, t, c.t0 + 1.4 + i * .9, c.t1));
      reveal(box, t, c.t0 + .1, c.t1);
    }
  };
}
