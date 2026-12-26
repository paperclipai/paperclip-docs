/** stage.js — load(data, theme) builds a video; seek(t) draws the moment t and returns a key for that picture. */
import { el, esc, reveal, logo } from "./kit.js";
import walkthrough from "./walkthrough.js";
import explainer from "./explainer.js";
import split from "./split.js";
import page from "./page.js";
import tip from "./tip.js";

const FORMATS = { walkthrough, explainer, split, page, tip };
const stage = document.getElementById("stage");
let draw, total;

/** Title card. The same opening for every format is what makes five formats one series. */
export function titleCard(root, d, theme, t1) {
  const [w, h] = d.size, m = w * .083;
  const card = el(root, "", { inset: 0, background: "var(--bg)", zIndex: 20 });
  const parts = [
    logo(card, theme, h * .036, { position: "absolute", left: `${m}px`, top: `${m * .75}px` }),
    el(card, "eyebrow abs", { left: `${m}px`, bottom: `${h * .36 + 0}px` }, ""),
  ];
  parts[1].remove();
  const box = el(card, "abs", { left: `${m}px`, right: `${m}px`, bottom: `${m * .75}px` });
  const eyebrow = el(box, "eyebrow", { marginBottom: "22px" }, esc(d.eyebrow));
  const title = el(box, "display", { fontSize: `${w * (w === h ? .082 : .06)}px`, maxWidth: "17em" }, esc(d.title));
  return (t) => {
    // The logo and words are there on frame one, so the poster and the first frame are never blank.
    card.style.display = t < t1 + .4 ? "block" : "none";
    card.style.opacity = t < t1 ? 1 : 1 - Math.min(1, (t - t1) / .4);
    reveal(eyebrow, t + .3, 0); reveal(title, t + .3, .14);
  };
}

export function endCard(root, d, theme, t0) {
  const [w, h] = d.size, m = w * .083;
  const card = el(root, "", { inset: 0, background: "var(--bg)", zIndex: 21 });
  const box = el(card, "abs", { left: `${m}px`, right: `${m}px`, bottom: `${m * .75}px` });
  const next = el(box, "display", { fontSize: `${w * (w === h ? .062 : .043)}px`, marginBottom: "26px" }, esc(d.end));
  const url = el(box, "mono", { fontSize: `${w === h ? 27 : 29}px`, color: "var(--text-2)" }, esc(d.url));
  const mark = logo(card, theme, h * .036, { position: "absolute", left: `${m}px`, top: `${m * .75}px` });
  const ver = d.version ? el(card, "mono abs", { right: `${m}px`, top: `${m * .75 + 6}px`, fontSize: "20px", color: "var(--muted)" }, esc(d.version)) : null;
  return (t) => {
    card.style.display = t >= t0 ? "block" : "none";
    card.style.opacity = Math.min(1, Math.max(0, (t - t0) / .4));
    reveal(mark, t, t0); reveal(next, t, t0 + .14); reveal(url, t, t0 + .28); if (ver) reveal(ver, t, t0 + .28);
  };
}

window.load = async (d, theme) => {
  document.documentElement.dataset.theme = theme;
  Object.assign(stage.style, { width: `${d.size[0]}px`, height: `${d.size[1]}px` });
  const design = d.design ? await import(`./designs/${d.design}.js`) : null;
  const body = await (design?.default ?? FORMATS[d.format])(stage, d, theme);
  const first = design?.ownTitle ? () => {} : titleCard(stage, d, theme, d.intro - .4), last = endCard(stage, d, theme, d.cut.end);
  total = d.cut.end + d.outro;
  draw = async (t) => { await body(t); first(t); last(t); };
  await Promise.all(["600 40px 'Inter Tight'", "400 20px Inter", "500 20px Inter", "400 20px 'JetBrains Mono'", "500 20px 'JetBrains Mono'"].map((f) => document.fonts.load(f)));
  await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r, no) => { i.onload = r; i.onerror = () => no(new Error(`missing image ${i.src}`)); })));
  await draw(0);
  return total;
};

window.seek = async (t) => {
  await draw(t);
  const s = stage.innerHTML;
  let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = (Math.imul(b, 33) + c) | 0; }
  await new Promise((r) => requestAnimationFrame(r));
  return `${a}:${b}:${s.length}`;
};
