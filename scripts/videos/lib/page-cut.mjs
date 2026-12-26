/**
 * page-cut.mjs — read a guide in docs/ as a list of video chapters: every section that has a screenshot, with
 * its heading, its opening sentences and its labelled bullets, word for word. Nothing is written for the video.
 */
import { readFileSync } from "node:fs";
import { readTime } from "./timing.mjs";

const plain = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "").replace(/\s+/g, " ").trim();
const sentences = (s) => plain(s).match(/.+?(?:[.!?](?=\s|$)|:$|$)/g)?.map((x) => x.trim()).filter(Boolean) ?? [];

/** Opening sentences up to `max` words. One that ends in ":" introduces a list, so it stays only when the list follows. */
function opening(text, max, listFollows) {
  let out = "";
  for (const s of sentences(text)) {
    if (s.endsWith(":") && !listFollows) break;
    if (out && `${out} ${s}`.split(" ").length > max) break;
    out = `${out} ${s}`.trim();
  }
  return out;
}

export function readChapters(file, { max = 32 } = {}) {
  const md = readFileSync(file, "utf8").replace(/^---[\s\S]*?\n---\n/, "");
  const used = new Set();
  return md.split(/^(?=#{1,2} )/m).map((s) => {
    const heading = /^#{1,2} (.+)$/m.exec(s)?.[1];
    const image = /!\[[^\]]*\]\([^)]*screenshots\/light\/([^)\s]+)\)/.exec(s)?.[1];
    if (!heading || !image) return null;
    const para = s.split("\n\n").slice(1).find((p) => /^[A-Z]/.test(p.trim())) ?? "";
    const intro = s.split(/^### /m)[0];
    const items = [...intro.matchAll(/^- \*\*([^*]+)\*\*(?: \([^)]*\))? — (.+)$/gm)].slice(0, 3).map(([, label, text]) => {
      const first = sentences(`${text}`)[0] ?? plain(text);
      return { label: plain(label), text: first[0].toUpperCase() + first.slice(1) };
    });
    return { heading: plain(heading), body: opening(para, items.length ? 22 : max, items.length > 0), items, image };
  }).filter((c) => c && (c.body || c.items.length) && !used.has(c.image) && used.add(c.image));
}

/** Chapters → cues with times. */
export function pageCut(chapters, { start }) {
  let t = start;
  const captions = chapters.map((c) => {
    const text = [c.body, ...c.items.map((i) => `${i.label}: ${i.text}`)].join(" ");
    const t0 = t; t += Math.max(5, readTime(text) * 0.8 + 1);
    return { ...c, text, t0, t1: t };
  });
  return { captions, end: t + 0.2 };
}
