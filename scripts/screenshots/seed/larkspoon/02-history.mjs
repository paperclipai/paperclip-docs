// 02-history: agents ready, task statuses/ages, 210 runs (native + legacy transcripts), cost events in time order
// (so budgets, incidents and Felix's hard stop come from product code), live runs, comments with real authors.
import { randomUUID } from "node:crypto";
import { post, patch } from "../../lib/api.mjs";
import { markReady } from "../../lib/agents.mjs";
import { RUN_LOG_BASE } from "../../lib/env.mjs";
import { loadIds, saveIds, withDb, upload } from "../../lib/ctx.mjs";
import { writeRunLog, toChunks } from "../../lib/transcripts.mjs";
import { envelopes, insertEvents } from "../../lib/native-events.mjs";
import { beatOps, nativeSteps, legacySteps } from "../../lib/beats.mjs";
import { planRuns, summarize } from "./plan.mjs";
import { agents as AG, agentStatus, providerOf, humans } from "../../content/larkspoon/company.mjs";
import { tasks, taskByKey } from "../../content/larkspoon/tasks.mjs";
import { threads, heroRuns, liveRuns } from "../../content/larkspoon/threads.mjs";
import { T, NOW, M } from "../../content/larkspoon/time.mjs";

export default async function run() {
  const ids = loadIds();
  const C = ids.companyId;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ── 0. Summarizer id + agents ready (lifecycle worker probes run ~twice, 60 s apart) ──
  await withDb(async (sql) => {
    const [s] = await sql`select id from agents where company_id = ${C} and name = 'Summarizer'`;
    if (s) ids.agents.summarizer = { id: s.id, adapterType: "claude_local", model: "claude-haiku-5-5", name: "Summarizer" };
    await sql`update agents set runtime_config = jsonb_set(coalesce(runtime_config,'{}'::jsonb), '{heartbeat}', '{"enabled":false,"wakeOnDemand":false}'::jsonb) where company_id = ${C}`;
  });
  for (let i = 0; i < 7; i++) {
    const left = await withDb((sql) => sql`select count(*)::int n from agents where company_id = ${C} and lifecycle_state = 'verifying'`);
    if (!left[0].n) break;
    console.log("waiting for verification:", left[0].n); await sleep(10_000);
  }
  await sleep(5000);
  console.log("markReady", (await markReady(C)).map((r) => r.name).join(","));
  await withDb(async (sql) => {
    const a = await sql`select name, adapter_type, status from agents where company_id = ${C} order by name`;
    for (const r of a) ids.agents[Object.keys(ids.agents).find((k) => ids.agents[k].name === r.name)].adapterType = r.adapter_type;
  });
  saveIds(ids);

  const agentId = (k) => ids.agents[k].id;
  const taskId = (k) => ids.tasks[k].id;
  const userId = (k) => humans[k].id;

  // ── 1. Task ages, statuses, creators ──
  await withDb(async (sql) => {
    for (const t of tasks) {
      const created = T(t.created), closed = t.closed ? T(t.closed) : null;
      const started = ["in_progress", "in_review", "blocked", "done"].includes(t.status) ? new Date(created.getTime() + 15 * M) : null;
      const byAgent = AG[t.by] ? agentId(t.by) : null;
      const byUser = humans[t.by] ? userId(t.by) : null;
      // closed statuses are applied in 09-finalize: a REST comment on a done/cancelled task reopens it
      const st = ["done", "cancelled"].includes(t.status) ? "todo" : t.status;
      await sql`update issues set status = ${st}, created_at = ${created}, updated_at = ${closed ?? T("now-1h")},
        started_at = ${started}, completed_at = ${t.status === "done" ? closed : null}, cancelled_at = ${t.status === "cancelled" ? closed : null},
        created_by_agent_id = ${byAgent}, created_by_user_id = ${byUser}
        where id = ${taskId(t.key)}`;
    }
  });

  // ── 2. Runs ──
  const plan = planRuns();
  console.log("plan", JSON.stringify(summarize(plan)).slice(0, 400));
  const tokensFor = (cents, model) => {
    const k = model.includes("opus") ? 0.6 : model.includes("haiku") ? 4 : 1.6;
    return { in: Math.round(cents * 380 * k), out: Math.round(cents * 22 * k), cached: Math.round(cents * 900 * k) };
  };
  const runIdOf = new Map();
  const failureOf = (f, provider) => f && { schema: "paperclip.provider-failure.v1", provider, phase: f.code === "authentication" ? "startup" : "turn", category: f.code,
    message: f.error, ...(f.code === "authentication" ? { httpStatus: 401 } : f.code === "rate_limit" ? { httpStatus: 429 } : {}),
    retryability: ["authentication", "model_unavailable"].includes(f.code) ? "requires_action" : "transient" };

  await withDb(async (sql) => {
    for (const r of plan) {
      const a = ids.agents[r.agent];
      const id = randomUUID(); runIdOf.set(r, id);
      const model = r.model ?? AG[r.agent]?.model ?? "claude-haiku-5-5";
      const provider = providerOf[r.agent];
      const durationMs = r.end ? r.end - r.start : NOW - r.start;
      const costUsd = r.cents / 100;
      const tokens = tokensFor(Math.max(r.cents, 8), model);
      const beat = r.live ? liveRuns[r.live] : r.beatKey ? heroRuns[r.beatKey] : r.beat;
      const ops = beatOps(beat, { live: r.status === "running" });
      if (r.status === "failed") { ops.splice(2); }
      const native = a.adapterType === "paperclip_runner";
      let log;
      if (native) {
        const prov = model.startsWith("gpt") ? "codex" : "claude";
        const steps = nativeSteps(ops, { provider: prov, model, durationMs, costUsd, tokens, status: r.status, failure: r.failure && { message: r.failure.error } });
        const evs = envelopes({ runId: id, startedAt: r.start, steps });
        log = writeRunLog(RUN_LOG_BASE, { companyId: C, agentId: a.id, runId: id }, evs.map((e) => ({ ts: e.createdAt.toISOString(), stream: "stdout",
          chunk: JSON.stringify({ type: "paperclip.prp.event", event: e.envelope }) + "\n", seq: e.seq })));
        r._events = evs;
      } else {
        const steps = legacySteps(ops, { adapterType: a.adapterType, model, durationMs, costUsd, tokens, status: r.status, failure: r.failure && { message: r.failure.error } });
        log = writeRunLog(RUN_LOG_BASE, { companyId: C, agentId: a.id, runId: id }, toChunks(r.start.toISOString(), steps));
      }
      const issueId = r.task ? taskId(r.task) : null;
      const usage = { inputTokens: tokens.in, outputTokens: tokens.out, cachedInputTokens: tokens.cached, costUsd, provider, model };
      const result = r.status === "succeeded" ? { summary: (beat?.final ?? "Done").slice(0, 300) }
        : r.status === "failed" ? { providerFailure: failureOf(r.failure, provider === "cursor" ? "cursor" : provider), failureCause: `provider_${r.errorCode}` }
        : r.status === "cancelled" ? { summary: r.error } : {};
      const invocation = r.kind === "routine" ? "automation" : r.kind === "timer" ? "timer" : r.kind === "chat" ? "on_demand" : r.kind === "status-cards" ? "automation" : r.retryOf ? "automation" : "assignment";
      await sql`insert into heartbeat_runs (id, company_id, agent_id, scope_kind, issue_id, invocation_source, status, started_at, finished_at, created_at, updated_at,
          usage_json, result_json, error, error_code, exit_code, log_store, log_ref, log_bytes, context_snapshot, runtime_mode, last_output_at, retry_of_run_id)
        values (${id}, ${C}, ${a.id}, ${issueId ? "issue" : "company"}, ${issueId}, ${invocation}, ${r.status}, ${r.start}, ${r.end ?? null}, ${r.start}, ${r.end ?? NOW},
          ${sql.json(usage)}, ${sql.json(result)}, ${r.status === "failed" ? r.failure.error : r.status === "cancelled" ? r.error : null},
          ${r.status === "failed" ? "adapter_failed" : r.status === "cancelled" ? "budget_exceeded" : null}, ${r.status === "failed" ? 1 : r.status === "succeeded" ? 0 : null},
          ${log.logStore}, ${log.logRef}, ${log.logBytes}, ${sql.json(issueId ? { issueId, taskKey: issueId } : {})}, ${native ? "native" : "legacy"}, ${r.end ?? T("now-1m")},
          ${r.retryOf ? runIdOf.get(r.retryOf) : null})`;
      if (native) await insertEvents(sql, { companyId: C, agentId: a.id, runId: id, events: r._events });
    }
    await sql`update agents a set last_heartbeat_at = x.m from (select agent_id, max(coalesce(finished_at, started_at)) m from heartbeat_runs where company_id = ${C} group by 1) x where a.id = x.agent_id`;
  });
  ids.runs = plan.map((r) => ({ id: runIdOf.get(r), agent: r.agent, task: r.task, start: r.start, status: r.status, live: r.live ?? null, beatKey: r.beatKey ?? null, routine: r.routine ?? null, kind: r.kind }));
  saveIds(ids);

  // ── 3. Cost events, chronological, via REST (budgets/incidents/hard stop run in product code) ──
  let posted = 0;
  for (const r of [...plan].filter((x) => x.cents > 0).sort((a, b) => (a.end ?? a.start) - (b.end ?? b.start))) {
    const parts = r.splitModel ? [{ model: r.model, cents: r.cents - r.splitModel.cents }, { model: r.splitModel.model, cents: r.splitModel.cents }] : [{ model: r.model ?? AG[r.agent]?.model ?? "claude-haiku-5-5", cents: r.cents }];
    for (const [i, p] of parts.entries()) {
      const t = tokensFor(p.cents, p.model);
      const at = r.status === "cancelled" ? T("D-1 15:41") : (r.end ?? r.start);
      await post(`/companies/${C}/cost-events`, { idempotencyKey: `run:${runIdOf.get(r)}:${i}`, agentId: agentId(r.agent), issueId: r.task ? taskId(r.task) : null,
        projectId: r.costProject ? ids.projects[r.costProject] : null, heartbeatRunId: runIdOf.get(r), provider: providerOf[r.agent], model: p.model,
        billingType: "metered_api", inputTokens: t.in, cachedInputTokens: t.cached, outputTokens: t.out, costCents: p.cents, occurredAt: at.toISOString() })
        .catch((e) => console.log("cost", r.agent, e.message.slice(0, 200)));
      posted++;
    }
  }
  console.log("cost events", posted);

  // ── 4. Final agent statuses ──
  await withDb(async (sql) => {
    for (const [k, st] of Object.entries(agentStatus)) {
      if (st === "running") await sql`update agents set status = 'running' where id = ${agentId(k)}`;
      if (st === "error") await sql`update agents set status = 'error' where id = ${agentId(k)}`;
    }
    const s = await sql`select name, status, pause_reason from agents where company_id = ${C} order by name`.catch(() => sql`select name, status from agents where company_id = ${C} order by name`);
    console.log(s.map((x) => `${x.name}:${x.status}${x.pause_reason ? "(" + x.pause_reason + ")" : ""}`).join(" "));
    const inc = await sql`select threshold_type, status, scope_type, scope_id from budget_incidents where company_id = ${C}`.catch((e) => e.message);
    console.log("incidents", JSON.stringify(inc));
  });

  // ── 5. Comments with real authors (created via REST so mentions/activity work, then re-authored + dated by SQL) ──
  ids.comments ??= {};
  for (const [key, list] of Object.entries(threads)) {
    for (const [i, cm] of list.entries()) {
      const ck = `${key}#${i}`;
      if (ids.comments[ck]) continue;
      let body = cm.body;
      const r = await post(`/issues/${taskId(key)}/comments`, { body });
      ids.comments[ck] = r.id;
      if (cm.attach) {
        const att = await upload(`/companies/${C}/issues/${taskId(key)}/attachments`, cm.attach, "image/png", undefined, { issueCommentId: r.id }).catch((e) => { console.log("attach", e.message); return null; });
        if (att) ids.comments[ck + ":att"] = att.id;
      }
      const at = T(cm.at);
      await withDb(async (sql) => {
        const isAgent = !!AG[cm.by];
        // link agent comments to the run that just ended on this task, if any
        let runId = null;
        if (isAgent) {
          const run = plan.filter((p) => p.agent === cm.by && p.task === key && p.end && p.end <= at && at - p.end < 30 * M).pop();
          runId = run ? runIdOf.get(run) : null;
        }
        await sql`update issue_comments set author_type = ${isAgent ? "agent" : "user"}, author_agent_id = ${isAgent ? agentId(cm.by) : null},
          author_user_id = ${isAgent ? null : userId(cm.by)}, created_by_run_id = ${runId}, created_at = ${at}, updated_at = ${at} where id = ${r.id}`;
        await sql`update activity_log set created_at = ${at}, actor_type = ${isAgent ? "agent" : "user"}, actor_id = ${isAgent ? agentId(cm.by) : userId(cm.by)},
          agent_id = ${isAgent ? agentId(cm.by) : null} where company_id = ${C} and (entity_id = ${r.id} or details->>'commentId' = ${r.id})`;
        // An agent's comment records the write rule that let the agent through (authorization.ts): its own task,
        // or the default-open rule on a visible task. The board's rule from the REST call does not apply.
        if (isAgent) await sql`update activity_log a set details = jsonb_set(a.details, '{authorizationReason}',
            to_jsonb(case when i.assignee_agent_id = ${agentId(cm.by)} then 'allow_self' else 'allow_visible_issue_write' end))
          from issues i where i.id = ${taskId(key)} and a.company_id = ${C} and (a.entity_id = ${r.id} or a.details->>'commentId' = ${r.id})
            and a.details ? 'authorizationReason'`;
      });
    }
    saveIds(ids);
  }
  console.log("comments", Object.keys(ids.comments).length);
  saveIds(ids);
}
