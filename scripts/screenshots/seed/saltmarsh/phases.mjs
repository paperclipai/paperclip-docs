// Saltmarsh Studio phases. Everything goes through the product's REST API where a path exists (company, goal,
// agent, onboarding chat + welcome card, approval, tasks, comments); runs are inserted like Larkspoon's
// (02-history) because no real CLI may run. Each phase ends by dating the whole company onto story time: a
// later phase is a later snapshot, so the timeline moves earlier to leave room for the newer events.
import { randomUUID } from "node:crypto";
import { post, patch } from "../../lib/api.mjs";
import { NO_WAKE, markReady } from "../../lib/agents.mjs";
import { RUN_LOG_BASE } from "../../lib/env.mjs";
import { loadIds, saveIds, withDb, upload } from "../../lib/ctx.mjs";
import { writeRunLog, toChunks } from "../../lib/transcripts.mjs";
import { envelopes, insertEvents } from "../../lib/native-events.mjs";
import { beatOps, nativeSteps, legacySteps } from "../../lib/beats.mjs";
import { company, ceo, strategy, tasks, sal1Thread, runs as RUNS, runCents } from "../../content/saltmarsh/company.mjs";
import { humans } from "../../content/larkspoon/company.mjs";
import { T, NOW } from "../../lib/story-time.mjs";

const state = () => { const all = loadIds(); return [all, (all.saltmarsh ??= {})]; };

/** Story timelines, one per snapshot (minutes are D0 09:xx unless written in full). */
const TIMELINES = {
  empty: { company: "D0 09:36" },
  ceo: { company: "D0 09:31", ceo: "D0 09:36" },
  strategy: { company: "D0 09:02", ceo: "D0 09:05", runs: { first: ["D0 09:06:14", "D0 09:13:52"], second: ["D0 09:36:41", null] }, approval: "D0 09:13" },
  tasks: { company: "D0 08:31", ceo: "D0 08:34", runs: { first: ["D0 08:35:14", "D0 08:42:52"], second: ["D0 08:48:09", "D0 08:56:37"], third: ["D0 09:05:23", null] },
    approval: "D0 08:42", approved: "D0 09:04", tasks: ["D0 09:08", "D0 09:10", "D0 09:12", "D0 09:14", "D0 09:16"], sal1Started: "D0 09:17" },
};

// ── Phase 1: the company exists, nothing else ──
export async function empty() {
  const [all, s] = state();
  const C = await companyId(all, s);
  // Same instance flags as Larkspoon sets (01-org); Saltmarsh is seeded first, so they must hold from its first shot.
  await patch(`/instance/settings/experimental`, { enableBuiltInAgents: true, enableSummaries: true, enableStatusCards: true, enableDecisions: true,
    enableEnvironments: true, enableIsolatedWorkspaces: true, enableResponsibilities: false });
  // The board user is Nora (Larkspoon's founder) on this instance too; Larkspoon's 01-org re-applies the same profile.
  if (!s.profile) {
    const a = await upload(`/companies/${C}/assets/images`, humans.nora.avatar, "image/png", undefined, { namespace: "avatars" }).catch(() => null);
    const image = a ? (a.contentPath ?? `/api/assets/${a.assetId ?? a.id}/content`) : null;
    await patch(`/auth/profile`, { name: humans.nora.name, ...(image ? { image } : {}) });
    s.profile = true; saveIds(all);
  }
  if (!s.goalId) {
    const g = await post(`/companies/${C}/goals`, { title: company.goal.title, level: company.goal.level, status: company.goal.status });
    s.goalId = g.id; saveIds(all);
  }
  await settle(s, TIMELINES.empty);
}

async function companyId(all, s) {
  if (!s.companyId) {
    const c = await post("/companies", { name: company.name, description: company.description, budgetMonthlyCents: company.budgetMonthlyCents });
    s.companyId = c.id; s.prefix = c.issuePrefix; saveIds(all);
    console.log("saltmarsh company", c.id, c.issuePrefix);
  }
  return s.companyId;
}

// ── Phase 2a: the wizard hired the CEO and opened the chat with its welcome card; no run yet ──
export async function ceoHired() {
  const [all, s] = state();
  const C = s.companyId;
  if (!s.ceo) {
    const a = await post(`/companies/${C}/agents`, { name: ceo.name, role: ceo.role, budgetMonthlyCents: ceo.budgetMonthlyCents,
      adapterType: ceo.adapter, adapterConfig: { model: ceo.model }, runtimeConfig: NO_WAKE, onboardingFirstAgent: true,
      // A fixed palette (none of Larkspoon's), so the CEO looks the same in every run.
      appearance: { schemaVersion: 1, characterVersion: "cap-v1", paletteId: ceo.palette } });
    s.ceo = { id: a.id, adapterType: a.adapterType }; saveIds(all);
    console.log("saltmarsh CEO", a.adapterType);
  }
  await new Promise((r) => setTimeout(r, 1500)); // let the lifecycle probe settle before forcing ready
  await markReady(C);
  // The wizard's last step: open the onboarding chat, then post the greeting (welcome + "What would you like to do first?").
  if (!s.chatId) {
    const chat = await post(`/companies/${C}/chats/${s.ceo.id}/onboarding`, {});
    s.chatId = chat.id; saveIds(all);
    await post(`/companies/${C}/chats/${s.ceo.id}/onboarding/greeting`, {});
  }
  await settle(s, TIMELINES.ceo);
}

// ── Phase 2: first heartbeat done (strategy proposed), a second run in progress ──
export async function strategyPending() {
  const [all, s] = state();
  const C = s.companyId, tl = TIMELINES.strategy;
  if (!s.approvalId) {
    const r = await post(`/companies/${C}/approvals`, { type: "approve_ceo_strategy", requestedByAgentId: s.ceo.id, payload: strategy });
    s.approvalId = r.id; saveIds(all);
  }
  await withDb(async (sql) => {
    await putRun(sql, s, "first", { at: tl.runs.first, status: "succeeded" });
    await putRun(sql, s, "second", { at: tl.runs.second, status: "running" });
  });
  saveIds(all);
  await costs(all, s, ["first"], tl);
  await settle(s, tl);
}

// ── Phase 3: strategy approved, SAL-1..5 created by the CEO (all todo/backlog) ──
export async function tasksCreated() {
  const [all, s] = state();
  const C = s.companyId, tl = TIMELINES.tasks;
  // Approve as the board (SQL, like Larkspoon's approvals: the approve endpoint would wake a real CLI).
  await withDb((sql) => sql`update approvals set status = 'approved', decided_at = ${T(tl.approved)}, decided_by_user_id = 'local-board', updated_at = ${T(tl.approved)}
    where id = ${s.approvalId}`);
  s.tasks ??= {};
  for (const t of tasks) {
    if (s.tasks[t.key]) continue;
    const r = await post(`/companies/${C}/issues`, { title: t.title, description: t.description, status: t.status, goalId: s.goalId,
      assigneeAgentId: t.assignee ? s.ceo.id : null });
    if (r.identifier !== t.key) console.log("saltmarsh KEY MISMATCH", t.key, r.identifier);
    s.tasks[t.key] = r.id; saveIds(all);
  }
  await withDb(async (sql) => {
    await putRun(sql, s, "second", { at: tl.runs.second, status: "succeeded" });
    await putRun(sql, s, "third", { at: tl.runs.third, status: "running" });
  });
  saveIds(all);
  await costs(all, s, ["first", "second"], tl);
  await settle(s, tl);
}

// ── Phase 3b: the CEO picks up SAL-1 (in progress) and posts three messages while it works ──
export async function workStarted() {
  const [all, s] = state();
  const tl = TIMELINES.tasks;
  await withDb(async (sql) => {
    await putRun(sql, s, "third", { at: tl.runs.third, status: "running", issueId: s.tasks["SAL-1"] });
    await sql`update issues set status = 'in_progress', started_at = ${T(tl.sal1Started)}, execution_run_id = ${s.runs.third.id} where id = ${s.tasks["SAL-1"]}`;
  });
  saveIds(all);
  s.comments ??= [];
  for (const [i, cm] of sal1Thread.entries()) {
    if (s.comments[i]) continue;
    const r = await post(`/issues/${s.tasks["SAL-1"]}/comments`, { body: cm.body });
    s.comments[i] = r.id; saveIds(all);
  }
  await costs(all, s, ["first", "second", "third"], tl);
  await settle(s, tl);
}

/** Insert (first time) or re-date (later phases) one CEO run, with a transcript the run page can read. */
async function putRun(sql, s, key, { at: [startAt, endAt], status, issueId = null }) {
  s.runs ??= {};
  const id = s.runs[key]?.id ?? randomUUID();
  const start = T(startAt), end = endAt ? T(endAt) : null;
  const native = s.ceo.adapterType === "paperclip_runner";
  const cents = runCents[key];
  const tokens = { in: cents * 230, out: cents * 13, cached: cents * 540 };
  const durationMs = (end ?? NOW) - start;
  const ops = beatOps(RUNS[key], { live: status === "running" });
  let log, events = null;
  if (native) {
    const steps = nativeSteps(ops, { provider: "claude", model: ceo.model, durationMs, costUsd: cents / 100, tokens, status });
    events = envelopes({ runId: id, startedAt: start, steps });
    log = writeRunLog(RUN_LOG_BASE, { companyId: s.companyId, agentId: s.ceo.id, runId: id }, events.map((e) => ({ ts: e.createdAt.toISOString(), stream: "stdout",
      chunk: JSON.stringify({ type: "paperclip.prp.event", event: e.envelope }) + "\n", seq: e.seq })));
  } else {
    const steps = legacySteps(ops, { adapterType: s.ceo.adapterType, model: ceo.model, durationMs, costUsd: cents / 100, tokens, status });
    log = writeRunLog(RUN_LOG_BASE, { companyId: s.companyId, agentId: s.ceo.id, runId: id }, toChunks(start.toISOString(), steps));
  }
  const usage = { inputTokens: tokens.in, outputTokens: tokens.out, cachedInputTokens: tokens.cached, costUsd: cents / 100, provider: "anthropic", model: ceo.model };
  const result = status === "succeeded" ? { summary: RUNS[key].final } : {};
  const invocation = key === "first" ? "assignment" : key === "second" ? "timer" : "automation";
  if (!s.runs[key]) {
    await sql`insert into heartbeat_runs (id, company_id, agent_id, scope_kind, issue_id, invocation_source, status, started_at, finished_at, created_at, updated_at,
        usage_json, result_json, exit_code, log_store, log_ref, log_bytes, context_snapshot, runtime_mode, last_output_at)
      values (${id}, ${s.companyId}, ${s.ceo.id}, ${issueId ? "issue" : "company"}, ${issueId}, ${invocation}, ${status}, ${start}, ${end}, ${start}, ${end ?? NOW},
        ${sql.json(usage)}, ${sql.json(result)}, ${status === "succeeded" ? 0 : null}, ${log.logStore}, ${log.logRef}, ${log.logBytes},
        ${sql.json(issueId ? { issueId, taskKey: issueId } : {})}, ${native ? "native" : "legacy"}, ${end ?? T("now-1m")})`;
  } else {
    await sql`update heartbeat_runs set status = ${status}, started_at = ${start}, finished_at = ${end}, created_at = ${start}, updated_at = ${end ?? NOW},
        result_json = ${sql.json(result)}, exit_code = ${status === "succeeded" ? 0 : null}, log_bytes = ${log.logBytes}, last_output_at = ${end ?? T("now-1m")},
        issue_id = ${issueId}, scope_kind = ${issueId ? "issue" : "company"}, context_snapshot = ${sql.json(issueId ? { issueId, taskKey: issueId } : {})}
      where id = ${id}`;
    if (native) await sql`delete from heartbeat_run_events where run_id = ${id}`;
  }
  if (native) await insertEvents(sql, { companyId: s.companyId, agentId: s.ceo.id, runId: id, events });
  s.runs[key] = { id, status };
}

/** Cost events for finished (or partly spent) runs, posted once through the product; dated with the run. */
async function costs(all, s, keys, tl) {
  s.costs ??= {};
  for (const key of keys) {
    const endAt = tl.runs[key][1];
    const at = T(endAt ?? "now-2m");
    if (!s.costs[key]) {
      const cents = runCents[key];
      await post(`/companies/${s.companyId}/cost-events`, { idempotencyKey: `run:${s.runs[key].id}:0`, agentId: s.ceo.id, heartbeatRunId: s.runs[key].id,
        issueId: key === "third" ? s.tasks?.["SAL-1"] ?? null : null, provider: "anthropic", model: ceo.model, billingType: "metered_api",
        inputTokens: cents * 230, cachedInputTokens: cents * 540, outputTokens: cents * 13, costCents: cents, occurredAt: at.toISOString() });
      s.costs[key] = true;
    }
    await withDb((sql) => sql`update cost_events set occurred_at = ${at}, created_at = ${at} where heartbeat_run_id = ${s.runs[key].id}`);
  }
  saveIds(all);
}

/** Date every Saltmarsh row onto this snapshot's story timeline (wall-clock writes would read "in 14h"). */
async function settle(s, tl) {
  const C = s.companyId;
  const at = (k) => T(tl[k]);
  await withDb(async (sql) => {
    await sql`update companies set created_at = ${at("company")}, updated_at = ${at("company")} where id = ${C}`;
    if (s.goalId) await sql`update goals set created_at = ${at("company")}, updated_at = ${at("company")} where id = ${s.goalId}`;
    if (s.ceo) {
      const last = tl.runs ? Object.values(tl.runs).map(([a, b]) => T(b ?? a)).sort((x, y) => y - x)[0] : null;
      const running = Object.values(s.runs ?? {}).some((r) => r.status === "running");
      await sql`update agents set created_at = ${at("ceo")}, updated_at = ${last ?? at("ceo")}, last_heartbeat_at = ${last},
        status = ${running ? "running" : "idle"} where id = ${s.ceo.id}`;
    }
    if (s.chatId) {
      const t = at("ceo");
      await sql`update issues set created_at = ${t}, updated_at = ${t} where id = ${s.chatId}`;
      await sql`update issue_comments set created_at = ${t}, updated_at = ${t} where issue_id = ${s.chatId}`;
      await sql`update issue_thread_interactions set created_at = ${t}, updated_at = ${t} where issue_id = ${s.chatId}`;
    }
    if (s.approvalId) {
      await sql`update approvals set created_at = ${at("approval")}, updated_at = ${tl.approved ? at("approved") : at("approval")}, decided_at = ${tl.approved ? at("approved") : null}
        where id = ${s.approvalId}`;
      await sql`update approvals set requested_by_agent_id = ${s.ceo.id} where id = ${s.approvalId}`;
    }
    for (const [i, t] of tasks.entries()) {
      const id = s.tasks?.[t.key];
      if (!id) continue;
      const created = T(tl.tasks[i]);
      const updated = t.key === "SAL-1" && s.comments?.length ? T(sal1Thread[sal1Thread.length - 1].at) : created;
      await sql`update issues set created_at = ${created}, updated_at = ${updated}, created_by_agent_id = ${s.ceo.id}, created_by_user_id = null,
        origin_run_id = ${s.runs?.third?.id ?? null} where id = ${id}`.catch(() =>
        sql`update issues set created_at = ${created}, updated_at = ${updated}, created_by_agent_id = ${s.ceo.id}, created_by_user_id = null where id = ${id}`);
    }
    for (const [i, cid] of (s.comments ?? []).entries()) {
      const t = T(sal1Thread[i].at);
      // No run link: the thread folds comments from a still-running run into that run's live block, so
      // they would not show (an agent posting with its API key outside a run writes the same row).
      await sql`update issue_comments set author_type = 'agent', author_agent_id = ${s.ceo.id}, author_user_id = null, created_by_run_id = null,
        created_at = ${t}, updated_at = ${t} where id = ${cid}`;
      await sql`update activity_log set actor_type = 'agent', actor_id = ${s.ceo.id}, agent_id = ${s.ceo.id}
        where company_id = ${C} and (entity_id = ${cid} or details->>'commentId' = ${cid})`;
    }
    if (s.tasks) await sql`update activity_log set actor_type = 'agent', actor_id = ${s.ceo.id}, agent_id = ${s.ceo.id}
      where company_id = ${C} and action = 'issue.created' and entity_id = any(${Object.values(s.tasks)})`;
    // Decision queues (the Inbox may seed them) date from their source.
    await sql`update decision_queue_items i set created_at = coalesce((select created_at from approvals where id::text = i.source_id::text),
        (select created_at from issue_thread_interactions where id::text = i.source_id::text), ${NOW}) + interval '2 minutes' where i.company_id = ${C}`.catch(() => {});
    await sql`update decision_queues dq set created_at = x.first, updated_at = x.last
      from (select queue_id, min(created_at) first, max(created_at) last from decision_queue_items where company_id = ${C} group by queue_id) x
      where dq.id = x.queue_id and dq.company_id = ${C}`.catch(() => {});
    // Activity rows follow the row they describe; anything else is setup at company creation.
    await sql`update activity_log a set created_at = coalesce(
        (select c.created_at from issue_comments c where c.id::text = a.details->>'commentId'),
        (select case when a.action like '%approved%' then x.decided_at else x.created_at end from approvals x where x.id::text = a.entity_id),
        (select x.created_at from agents x where x.id::text = a.entity_id),
        (select case when a.action = 'issue.created' then x.created_at else x.updated_at end from issues x where x.id::text = a.entity_id),
        (select x.created_at from goals x where x.id::text = a.entity_id),
        (select x.started_at from heartbeat_runs x where x.id::text = a.entity_id),
        ${at("company")})
      where a.company_id = ${C}`;
  });
}
