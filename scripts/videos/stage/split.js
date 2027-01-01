/** Format 3: the terminal on the left, what it did to the board on the right. */
import { el, Screen, Captions, Steps, esc, clamp } from "./kit.js";
export default function (root, d, theme) {
  const top = 48, H = 820, TW = 830, GAP = 28, X = 60, SX = X + TW + GAP, SW = 1920 - 60 - SX;
  const screen = new Screen(root, { x: SX, y: top, w: SW, h: H, viewport: d.viewport, footage: d.footage, theme, tracks: d.cut, home: d.home });
  const term = el(root, "term", { left: `${X}px`, top: `${top}px`, width: `${TW}px`, height: `${H}px` });
  el(term, "bar mono", {}, "Terminal");
  const view = el(term, "abs", { left: 0, right: 0, top: "60px", bottom: 0, overflow: "hidden" });
  const body = el(view, "body", {});
  const blocks = d.cut.term.map((c) => {
    const wrap = el(body, "", {});
    const cmd = document.createElement("pre"); cmd.className = "cmd";
    const out = document.createElement("pre"); out.className = "out"; out.textContent = c.output;
    wrap.append(cmd, out);
    return { c, wrap, cmd, out };
  });
  const prompt = document.createElement("pre"); prompt.className = "cmd"; body.append(prompt);
  const caps = new Captions(root, d.cut.captions, { left: `${X}px`, top: "908px", width: `${1920 - 2 * X}px` }, 40);
  const steps = new Steps(root, d.cut.captions, { x: X, y: 1040, w: 1920 - 2 * X });
  const cursor = (on) => `<span style="background:${on ? "var(--text)" : "transparent"}"> </span>`;
  return async (t) => {
    await screen.seek(t); caps.seek(t); steps.seek(t);
    let busy = false;
    for (const { c, wrap, cmd, out } of blocks) {
      const shown = t >= c.t, k = clamp((t - c.t) / c.typed), done = t >= c.t + c.typed + .35;
      wrap.style.display = shown ? "block" : "none";
      cmd.innerHTML = `<span style="color:var(--muted)">$ </span>${esc(c.command.slice(0, Math.round(k * c.command.length)))}${shown && !done ? cursor(true) : ""}`;
      out.style.display = done ? "block" : "none";
      if (shown && !done) busy = true;
    }
    prompt.style.display = busy ? "none" : "block";
    prompt.innerHTML = `<span style="color:var(--muted)">$ </span>${cursor(Math.floor(t / .6) % 2 === 0)}`;
    const over = Math.max(0, body.scrollHeight + 48 - (H - 60));
    body.style.top = `${24 - over}px`;
  };
}
