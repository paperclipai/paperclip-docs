/** Format 2: motion graphics. One org chart, built scene by scene; capsules are agents and nothing else is. */
import { el, esc, reveal, seg, glide, lerp, clamp, capsule, chipHtml, Captions, Steps, AGENT } from "./kit.js";

const CX = 1330, AGENTS = [{ id: 7, x: 1010, name: "Writer", task: "Draft two issues" }, { id: 10, x: 1330, name: "Researcher", task: "Study 10 newsletters" }, { id: 9, x: 1650, name: "Editor", task: "Edit Tuesday's issue" }];
const LIFE = [["amber", "todo"], ["blue", "in progress"], ["violet", "in review"], ["green", "done"]];

export default function (root, d, theme) {
  const at = Object.fromEntries(d.cut.captions.map((c) => [c.scene, c]));
  const caps = new Captions(root, d.cut.captions, { left: "100px", top: "330px", width: "640px" }, 60, "display");
  const steps = new Steps(root, d.cut.captions, { x: 100, y: 1000, w: 560 });
  const caption = root; root = el(caption, "layer", { inset: 0, transformOrigin: `${CX}px 0` }); // the drawing, moved as one
  const line = (x, y, w, h) => { const e = el(root, "track", { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); return { e, w, h, grow(k) { e.style.width = w > h ? `${w * k}px` : `${w}px`; e.style.height = h >= w ? `${h * k}px` : `${h}px`; } }; };

  const you = el(root, "card", { left: `${CX - 58}px`, top: "100px", width: "116px", height: "116px", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", fontWeight: 600 }, "You");
  const goal = el(root, "card", { left: `${CX - 520}px`, top: "100px", width: "420px", height: "116px", padding: "20px 24px" }, `<div class="eyebrow" style="font-size:16px">Company goal</div><div style="font-size:25px;font-weight:500;margin-top:8px">Reach 2,000 subscribers</div>`);
  const goalLine = line(CX - 100, 158, 42, 2);

  const toCeo = line(CX - 1, 216, 2, 124);
  const ceo = capsule(root, 5, 60, { left: `${CX - 30}px`, top: "340px" });
  const ceoName = el(root, "mono", { left: `${CX - 112}px`, top: "388px", fontSize: "24px" }, "CEO");
  const plan = el(root, "card", { left: `${CX + 100}px`, width: "430px", height: "116px", padding: "20px 24px" }, `<div class="eyebrow" style="font-size:16px">Strategy</div><div style="font-size:25px;font-weight:500;margin-top:8px">Newsletter first</div>`);
  const planChip = [["amber", "Pending"], ["green", "Approved"]].map(([c, l]) => el(plan, "abs", { right: "18px", top: "18px" }, chipHtml(c, l)));

  const trunk = line(CX - 1, 460, 2, 80), barL = el(root, "track", { top: "540px", height: "2px" });
  const team = AGENTS.map((a, i) => {
    const drop = line(a.x - 1, 540, 2, 60);
    const c = capsule(root, a.id, 60, { left: `${a.x - 30}px`, top: "600px" });
    const n = el(root, "mono", { left: `${a.x - 140}px`, width: "280px", textAlign: "center", top: "734px", fontSize: "24px" }, esc(a.name));
    const card = el(root, "card", { left: `${a.x - 146}px`, top: "786px", width: "292px", height: "134px", padding: "20px 22px" }, `<div style="font-size:23px;font-weight:500;white-space:nowrap">${esc(a.task)}</div>`);
    const chips = LIFE.map(([tone, l]) => el(card, "abs", { left: "20px", bottom: "20px" }, chipHtml(tone, l)));
    return { ...a, i, drop, c, n, card, chips };
  });

  const meter = el(root, "card", { left: `${CX + 100}px`, top: "340px", width: "430px", height: "140px", padding: "20px 24px" }, `<div class="eyebrow" style="font-size:16px">Writer budget</div>`);
  const amount = el(meter, "mono abs", { left: "24px", top: "50px", fontSize: "25px" });
  const rail = el(meter, "track abs", { left: "24px", right: "24px", bottom: "22px", height: "10px", borderRadius: "5px", overflow: "hidden" });
  const fill = el(rail, "", { height: "100%" });
  const state = [["amber", "Warning"], ["red", "Paused"]].map(([c, l]) => el(meter, "abs", { right: "18px", top: "18px" }, chipHtml(c, l)));
  const verbs = ["Pause", "Resume", "Reassign", "Terminate"].map((v, i) => el(root, "card", { left: `${CX + 100 + (i % 2) * 222}px`, top: `${340 + Math.floor(i / 2) * 74}px`, width: "208px", height: "60px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: 500 }, v));

  const pulse = (t, t0) => 1 - .15 * (.5 - .5 * Math.cos(((t - t0) / 1.6) * 2 * Math.PI)); // the brand's 1.6 s heartbeat, 0.85 to 1
  return async (t) => {
    caps.seek(t); steps.seek(t);
    const { goal: g, strategy: s, team: m, heartbeat: h, budget: b, control: c } = at;
    reveal(you, t, g.t0); reveal(goal, t, g.t0 + .5); goalLine.grow(seg(t, g.t0 + .9, .4));
    toCeo.grow(seg(t, s.t0, .45)); reveal(ceo, t, s.t0 + .3); reveal(ceoName, t, s.t0 + .45);
    // Early scenes hold little, so the drawing starts closer and lower and settles as the org chart grows.
    const a1 = seg(t, s.t0, .9, glide), a2 = seg(t, m.t0 - .1, .9, glide);
    root.style.transform = `translateY(${Math.round((lerp(lerp(270, 190, a1), 0, a2)) * 100) / 100}px) scale(${Math.round(lerp(1.22, 1, a1) * 1e4) / 1e4})`;
    // The strategy travels up to the board, and the decision comes back.
    const up = seg(t, s.t0 + 1.9, .9, glide), okAt = s.t0 + 3.7;
    reveal(plan, t, s.t0 + .8, m.t0 + .1); plan.style.top = `${lerp(342, 100, up)}px`;
    reveal(planChip[0], t, s.t0 + 2.6, okAt, { dy: 0 }); reveal(planChip[1], t, okAt, Infinity, { dy: 0 });
    trunk.grow(seg(t, m.t0, .35));
    const spread = seg(t, m.t0 + .3, .5); barL.style.left = `${CX - 320 * spread}px`; barL.style.width = `${640 * spread}px`;

    const stopAt = b.t0 + 3.6;
    for (const a of team) {
      const t0 = m.t0 + .7 + a.i * .14;
      a.drop.grow(seg(t, t0, .3)); reveal(a.c, t, t0 + .15); reveal(a.n, t, t0 + .25); reveal(a.card, t, t0 + 1.0 + a.i * .14);
      const beat0 = h.t0 + .4 + a.i * .5, marks = [m.t0, beat0, beat0 + 1.9, beat0 + 3.3, Infinity];
      const paused = a.i === 0 && t >= stopAt;
      const live = t >= beat0 && !paused && (t < marks[3] || t >= b.t0);
      const y = a.c.style.transform.includes("translateY(0px)");
      if (y) a.c.style.transform = `scale(${live ? Math.round(pulse(t, beat0) * 1000) / 1000 : 1})`;
      if (a.i === 0) a.c.style.opacity = Number(a.c.style.opacity) * lerp(1, .35, seg(t, stopAt, .3) - seg(t, c.t0 + 2.2, .3));
      a.chips.forEach((e, j) => reveal(e, t, marks[j], marks[j + 1], { dy: 0, dur: .25, out: .12 }));
    }

    reveal(meter, t, b.t0 + .1, c.t0 + .1);
    const pct = lerp(.52, 1, seg(t, b.t0 + .9, 2.7, glide));
    fill.style.width = `${Math.round(pct * 1000) / 10}%`;
    fill.style.background = pct >= .999 ? "#dc2626" : pct >= .8 ? "var(--amber)" : "var(--text)";
    amount.textContent = `$${(25 * pct).toFixed(2)} / $25.00`;
    state[0].style.display = pct >= .8 && pct < .999 ? "block" : "none";
    state[1].style.display = pct >= .999 ? "block" : "none";
    verbs.forEach((v, i) => reveal(v, t, c.t0 + .4 + i * .14));
  };
}
