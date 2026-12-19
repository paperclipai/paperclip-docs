/**
 * plan.mjs — turn content/runs.mjs + content/tasks.mjs into concrete runs with times, tasks, beats and costs.
 * Deterministic (seeded PRNG). Guarantees: runs/day = dayProfile, runs/agent = runsPerAgent,
 * month-to-date USD per agent×project = spend (exact cents), pre-month runs cost outside the month.
 */
import { T, D0, NOW, DAY, M, monthStart } from "../../content/larkspoon/time.mjs";
import * as R from "../../content/larkspoon/runs.mjs";
import { tasks, taskByKey } from "../../content/larkspoon/tasks.mjs";
import { agents as AG } from "../../content/larkspoon/company.mjs";

let s = 20261217;
const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const dayStart = (k) => new Date(D0.getTime() + k * DAY);
const dayOf = (d) => Math.floor((d.getTime() - D0.getTime()) / DAY);
// Quiet days come two in every seven at fixed offsets from the story's day, not from the calendar, so the plan
// (which run happens when, and on which task) is the same whatever weekday the capture runs on.
const isQuietDay = (k) => [0, 6].includes((((4 + k) % 7) + 7) % 7);

function openTasks(agent, at) {
  return tasks.filter((t) => t.assignee === agent && t.status !== "backlog" && T(t.created).getTime() + 5 * M <= at.getTime()
    && (!t.closed || T(t.closed).getTime() >= at.getTime() + 10 * M));
}

export function planRuns() {
  s = 20261217;
  const runs = [];
  const add = (r) => { runs.push(r); return r; };
  // 1. fixed runs
  for (const r of R.d0Runs) add({ agent: r.agent, task: r.task ?? null, start: T(r.at), end: r.end ? T(r.end) : null, status: r.end ? "succeeded" : "running",
    kind: r.kind ?? (r.routine ? "routine" : "task"), routine: r.routine ?? null, live: r.live ?? null, beatKey: r.beat ?? null, fixed: true });
  for (const f of R.failures) {
    const st = T(f.at);
    const fr = add({ agent: f.agent, task: f.task ?? null, start: st, end: new Date(st.getTime() + (f.code === "timeout" ? 10 : 1.2) * M), status: "failed",
      errorCode: f.code, error: f.error, kind: f.routine ? "routine" : "task", routine: f.routine ?? null, fixed: true, failure: f });
    if (f.retry) add({ agent: f.agent, task: f.task, start: new Date(st.getTime() + 3 * M), end: new Date(st.getTime() + 21 * M), status: "succeeded", retryOf: fr, kind: "task", fixed: true });
  }
  for (const c of R.cancelled) add({ agent: c.agent, task: c.task, start: T(c.at), end: T(c.end), status: "cancelled", error: c.reason, kind: "task", fixed: true });
  for (const p of R.pinnedRuns) add({ agent: p.agent, task: p.task, start: T(p.at), end: T(p.end), status: "succeeded", usd: p.usd, beatKey: p.beat ?? null, kind: "task", fixed: true, pinned: true });
  // routine checks: Hal digest every weekday from D-16 (D-16 is the failure, D0 is in d0Runs)
  const dg = R.routineChecks.digest;
  for (let k = dg.weekdaysFrom; k < 0; k++) if (!isQuietDay(k) && k !== -16) add({ agent: dg.agent, task: null, start: T(`D${k} ${dg.hhmm}`), end: T(`D${k} 06:39`), status: "succeeded", kind: "routine", routine: "digest", fixed: true });
  for (const k of R.routineChecks.payout.days) add({ agent: "iris", task: null, start: T(`D${k} 08:05`), end: T(`D${k} 08:12`), status: "succeeded", kind: "routine", routine: "payout", fixed: true });
  for (const k of R.summarizerDays) add({ agent: "summarizer", task: null, start: T(`D${k} 06:00`), end: T(`D${k} 06:02`), status: "succeeded", kind: "status-cards", fixed: true });
  // routine-created tasks: one run each by the assignee, right after creation
  for (const t of tasks.filter((x) => x.routine && x.status !== "cancelled")) {
    const st = new Date(T(t.created).getTime() + 4 * M);
    add({ agent: t.assignee, task: t.key, start: st, end: new Date(Math.min(st.getTime() + 25 * M, (t.closed ? T(t.closed).getTime() : Infinity) - 2 * M)), status: "succeeded", kind: "task", fixed: true });
  }

  // 2. remaining quotas
  const perDay = {}; for (const [k, n] of Object.entries(R.dayProfile)) perDay[k] = n;
  const perAgent = { ...R.runsPerAgent };
  for (const r of runs) { perDay[dayOf(r.start)]--; perAgent[r.agent]--; }
  for (const [k, n] of Object.entries(perDay)) if (n < 0) throw new Error(`day ${k} over by ${-n}`);
  for (const [a, n] of Object.entries(perAgent)) if (n < 0) throw new Error(`agent ${a} over by ${-n}`);

  // 3. coverage: every task with a window (not backlog) gets ≥1 run by its assignee
  const covered = new Set(runs.filter((r) => r.task).map((r) => r.task));
  const slotTime = (k, lo = null, hi = null) => {
    const base = dayStart(k).getTime();
    const [h0, h1] = isQuietDay(k) ? [10, 16] : [8, 18];
    let a = base + h0 * 3600e3, b = base + h1 * 3600e3;
    if (lo) a = Math.max(a, lo); if (hi) b = Math.min(b, hi);
    if (k === 0) b = Math.min(b, NOW.getTime() - 60 * M);
    if (b <= a) return null;
    return new Date(a + rnd() * (b - a));
  };
  for (const t of tasks) {
    if (covered.has(t.key) || !t.assignee || t.status === "backlog" || t.status === "cancelled") continue;
    const c = T(t.created).getTime(), e = t.closed ? T(t.closed).getTime() : NOW.getTime();
    // pick the day in [created, closed] with most remaining slots
    let best = null;
    for (let k = dayOf(new Date(c)); k <= dayOf(new Date(e)); k++) if ((perDay[k] ?? 0) > 0 && (!best || perDay[k] > perDay[best])) best = k;
    if (best == null || perAgent[t.assignee] <= 0) continue;
    const st = slotTime(best, c + 10 * M, e - 30 * M) ?? new Date(c + 10 * M);
    add({ agent: t.assignee, task: t.key, start: st, status: "succeeded", kind: "task" });
    perDay[best]--; perAgent[t.assignee]--; covered.add(t.key);
  }

  // 4. fill remaining slots day by day; agent with the highest remaining/eligible-days ratio wins
  const eligible = (a, k) => a !== "summarizer" && !(a === "lena" && k < -12) && !(a === "felix" && (k > -1 || (k === -1 && false)));
  const days = Object.keys(perDay).map(Number).sort((x, y) => x - y);
  for (const k of days) {
    while (perDay[k] > 0) {
      let pick = null, score = -1;
      for (const a of Object.keys(perAgent)) {
        if (perAgent[a] <= 0 || !eligible(a, k)) continue;
        const left = days.filter((d) => d >= k && eligible(a, d) && perDay[d] > 0).length || 1;
        const sc = perAgent[a] / left + rnd() * 0.01;
        if (sc > score) { score = sc; pick = a; }
      }
      if (!pick) throw new Error(`no agent for day ${k}`);
      let st = slotTime(k);
      if (pick === "felix" && k === -1) st = new Date(Math.min(st.getTime(), T("D-1 15:00").getTime()));
      const open = openTasks(pick, st);
      const task = open.length ? open[Math.floor(rnd() * open.length)].key : null;
      add({ agent: pick, task, start: st, status: "succeeded", kind: task ? "task" : (pick === "wren" ? "timer" : "chat") });
      perDay[k]--; perAgent[pick]--;
    }
  }
  const leftover = Object.entries(perAgent).filter(([, n]) => n !== 0);
  if (leftover.length) throw new Error(`agent quotas not met: ${JSON.stringify(leftover)}`);

  // 5. durations, clamp to task window
  for (const r of runs) {
    if (!r.end && r.status !== "running") r.end = new Date(r.start.getTime() + (5 + rnd() * 35) * M);
    const t = r.task && taskByKey[r.task];
    if (t?.closed && r.end > T(t.closed) && r.status !== "running") {
      const shift = r.end.getTime() - T(t.closed).getTime() + 3 * M;
      r.start = new Date(r.start.getTime() - shift); r.end = new Date(r.end.getTime() - shift);
    }
  }
  runs.sort((a, b) => a.start - b.start);
  assignCosts(runs);
  assignBeats(runs);
  return runs;
}

/** Spread exact cents over runs by weight; largest remainder. */
function spread(cents, rs, w = (r) => 1) {
  if (!rs.length) throw new Error("spread over no runs");
  const ws = rs.map(w), tot = ws.reduce((a, b) => a + b, 0);
  const raw = ws.map((x) => (cents * x) / tot), fl = raw.map(Math.floor);
  let rem = cents - fl.reduce((a, b) => a + b, 0);
  raw.map((x, i) => [x - fl[i], i]).sort((a, b) => b[0] - a[0]).slice(0, rem).forEach(([, i]) => fl[i]++);
  rs.forEach((r, i) => { r.cents = (r.cents ?? 0) + fl[i]; });
}

function assignCosts(runs) {
  const inMonth = (r) => r.start >= monthStart && r.status !== "running";
  const zeroCost = (r) => r.status === "failed" && ["authentication", "model_unavailable", "rate_limit"].includes(r.errorCode);
  // pre-month: small spend outside the month (content plan days D-20..D-17 total), by duration
  const pre = runs.filter((r) => r.start < monthStart);
  const preUsd = Object.entries(R.daySpend).filter(([k]) => dayStart(Number(k)) < monthStart).reduce((a, [, v]) => a + v, 0);
  if (pre.length) spread(Math.round(preUsd * 100), pre, (r) => (r.end - r.start) / M);
  for (const r of pre) r.project = r.task ? taskByKey[r.task].project : null;

  for (const [agent, buckets] of Object.entries(R.spend)) {
    const mine = runs.filter((r) => r.agent === agent && inMonth(r) && !zeroCost(r));
    for (const r of mine) if (r.usd) { r.cents = Math.round(r.usd * 100); r.fixedCost = true; }
    // bucket per run: task project if the agent has that bucket, else round-robin over the agent's no-task buckets
    const keys = Object.keys(buckets);
    let rr = 0;
    for (const r of mine) {
      const p = r.task ? taskByKey[r.task].project : null;
      r.project = keys.includes(p) ? p : null;
    }
    const unplaced = mine.filter((r) => r.project === null);
    const taskless = keys.filter((k) => !mine.some((r) => r.project === k));
    for (const r of unplaced) {
      const pool = taskless.length ? taskless : keys;
      r.project = pool[rr++ % pool.length];
    }
    // make sure every bucket has ≥1 run
    for (const k of keys) if (!mine.some((r) => r.project === k)) {
      const donor = mine.filter((r) => !r.fixedCost && mine.filter((x) => x.project === r.project).length > 1)[0];
      if (!donor) throw new Error(`no run for ${agent}/${k}`); donor.project = k;
    }
    if (agent === "felix") {
      const fx = R.felixByDay;
      const before = mine.filter((r) => dayOf(r.start) < -2), d2 = mine.filter((r) => dayOf(r.start) === -2), d1 = mine.filter((r) => dayOf(r.start) === -1);
      spread(Math.round(fx.before * 100), before, (r) => (r.end - r.start) / M);
      spread(Math.round(fx["-2"] * 100), d2, (r) => (r.end - r.start) / M);
      spread(Math.round(fx["-1"] * 100), d1, (r) => (r.end - r.start) / M);
    } else {
      for (const [k, usd] of Object.entries(buckets)) {
        const rs = mine.filter((r) => r.project === k && !r.fixedCost);
        const fixed = mine.filter((r) => r.project === k && r.fixedCost).reduce((a, r) => a + r.cents, 0);
        spread(Math.round(usd * 100) - fixed, rs, (r) => 0.5 + (r.end - r.start) / M / 20);
      }
    }
    for (const r of mine) { r.costProject = r.project === "none" ? null : r.project; r.model = AG[agent]?.model ?? "claude-haiku-5-5"; }
    if (R.otherModels[agent]) {
      // move part of Otto's spend to Sonnet: whole runs whose cents sum exactly to the target are hard; split the last run's cost instead
      const om = R.otherModels[agent]; let need = Math.round(om.usd * 100);
      const cand = mine.filter((r) => !r.task || r.task === "LAR-22").concat(mine.filter((r) => r.task && r.task !== "LAR-22"));
      for (const r of cand) { if (need <= 0) break; if (r.cents <= need) { r.model = om.model; need -= r.cents; } else { r.splitModel = { model: om.model, cents: need }; need = 0; } }
    }
  }
  for (const r of runs) { r.cents ??= 0; r.costProject ??= r.project ?? null; }
}

function assignBeats(runs) {
  // Written beats go to a task's successful/live runs in time order; extra runs get follow-up beats
  // (task-specific text, see content/runs.mjs followUps). Failed runs reuse nothing: they get a follow-up too.
  const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fill = (tpl, r, n) => {
    const t = taskByKey[r.task];
    const sub = (x) => typeof x === "string" ? x.replaceAll("{key}", r.task).replaceAll("{title}", t.title).replaceAll("{day}", WD[r.start.getUTCDay()]).replaceAll("{n}", String(n + 1)) : x;
    return Object.fromEntries(Object.entries(tpl).map(([k, v]) => [k, sub(v)]));
  };
  const byKey = {};
  const lastOk = {};
  for (const r of [...runs].sort((x, y) => x.start - y.start)) if (r.task && !r.beatKey && r.status !== "failed") lastOk[r.task] = r;
  // A run pinned by the thread (e.g. Lena's fix right before her "Fixed both" comment) carries the task's last written
  // beat; generated runs after it read as follow-up checks, so the transcript never repeats work after hand-off.
  const lastPinned = {};
  for (const r of [...runs].sort((x, y) => x.start - y.start)) if (r.task && r.pinned && !r.beatKey && r.status !== "failed") lastPinned[r.task] = r;
  Object.assign(lastOk, lastPinned);
  for (const r of [...runs].sort((x, y) => x.start - y.start)) {
    if (r.beatKey) continue;
    if (!r.task) {
      const pool = R.agentBeats[r.agent];
      const k = `agent:${r.agent}`; byKey[k] = (byKey[k] ?? 0) + 1;
      r.beatIndex = pool ? (byKey[k] - 1) % pool.length : 0; r.beat = pool?.[r.beatIndex] ?? null;
      continue;
    }
    const pool = R.beats[r.task] ?? [];
    const st = (byKey[r.task] ??= { used: 0, extra: 0 });
    const last = pool.length - 1;
    if (pool.length && lastOk[r.task] === r) { r.beatIndex = last; r.beat = pool[last]; }
    else if (r.status !== "failed" && st.used < last) { r.beatIndex = st.used; r.beat = pool[st.used++]; }
    else { r.beatIndex = -1; r.beat = fill(R.followUps[st.extra % R.followUps.length], r, st.extra); st.extra++; }
  }
}

export function summarize(runs) {
  const byDay = {}, byAgent = {}, cents = {};
  for (const r of runs) {
    const k = dayOf(r.start); byDay[k] = (byDay[k] ?? 0) + 1; byAgent[r.agent] = (byAgent[r.agent] ?? 0) + 1;
    if (r.start >= monthStart) cents[r.agent] = (cents[r.agent] ?? 0) + r.cents;
  }
  return { total: runs.length, byDay, byAgent, monthUsd: Object.fromEntries(Object.entries(cents).map(([a, c]) => [a, c / 100])),
    monthTotal: Object.values(cents).reduce((a, b) => a + b, 0) / 100 };
}
