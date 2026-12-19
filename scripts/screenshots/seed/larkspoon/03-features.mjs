// 03-features: finance, approvals, decisions, cards, execution stages, monitor, documents, artifacts, work products,
// routines + history, agent chats + unread, responsibilities. REST first (product side effects), then SQL re-authoring and dating.
import { randomUUID } from "node:crypto";
import { api, get, post, patch, put } from "../../lib/api.mjs";
import { BASE_URL, mintAgentJwt } from "../../lib/env.mjs";
import { loadIds, saveIds, withDb, upload, mime, step } from "../../lib/ctx.mjs";
import { agents as AG, humans } from "../../content/larkspoon/company.mjs";
import { taskByKey } from "../../content/larkspoon/tasks.mjs";
import * as F from "../../content/larkspoon/features.mjs";
import { T, NOW, M, words, wdNum } from "../../content/larkspoon/time.mjs";

export default async function run() {
  const ids = loadIds();
  const C = ids.companyId;
  const log = []; const S = step(log);
  const A = (k) => ids.agents[k].id;
  const I = (k) => ids.tasks[k].id;
  const U = (k) => humans[k].id;
  const sql0 = (fn) => withDb(fn);
  ids.f ??= {};

  await S("timezone pref (stops per-visit writes)", () => put(`/companies/${C}/workspace-preferences/me`, { timeZone: "UTC" }));
  await S("flags", () => patch(`/instance/settings/experimental`, { enableResponsibilities: true }));

  // ── finance ──
  if (!ids.f.finance) {
    for (const f of F.financeEvents) await S(`finance ${f.biller}`, () => post(`/companies/${C}/finance-events`, { eventKind: f.kind, direction: f.direction, biller: f.biller, provider: f.biller,
      amountCents: Math.round(f.usd * 100), description: f.note, occurredAt: T(f.at).toISOString() }));
    ids.f.finance = true; saveIds(ids);
  }

  // ── approvals (approve/reject by SQL: approving a hire would create a second Lena) ──
  ids.f.approvals ??= {};
  for (const ap of F.approvals) {
    if (ids.f.approvals[ap.key]) continue;
    const r = await S(`approval ${ap.key}`, () => post(`/companies/${C}/approvals`, { type: ap.type, requestedByAgentId: A(ap.by), payload: ap.payload, issueIds: ap.task ? [I(ap.task)] : undefined }));
    if (!r) continue;
    ids.f.approvals[ap.key] = r.id;
    for (const [who, at, body] of ap.comments ?? []) {
      const cm = await S(`approval comment ${ap.key}`, () => post(`/approvals/${r.id}/comments`, { body }));
      if (cm) await sql0((sql) => sql`update approval_comments set author_agent_id = ${AG[who] ? A(who) : null}, author_user_id = ${AG[who] ? null : U(who)}, created_at = ${T(at)}, updated_at = ${T(at)} where id = ${cm.id}`);
    }
    await sql0((sql) => sql`update approvals set status = ${ap.status}, created_at = ${T(ap.at)}, updated_at = ${T(ap.decidedAt ?? ap.at)},
      decided_at = ${ap.decidedAt ? T(ap.decidedAt) : null}, decided_by_user_id = ${ap.decidedAt ? "local-board" : null},
      decision_note = ${ap.status === "approved" || ap.status === "rejected" ? ap.comments?.[0]?.[2] ?? null : null} where id = ${r.id}`);
    saveIds(ids);
  }

  // ── cards (interactions) ──
  ids.f.cards ??= {};
  const qset = (c) => ({ version: 1, title: c.title, submitLabel: c.submitLabel ?? null, questionSet: { schema: "paperclip.question_set.v1", title: c.title, submitLabel: c.submitLabel,
    questions: c.questions.map((q) => q.text ? { id: q.id, prompt: q.prompt, required: q.required ?? false, answerMode: "text" }
      : { id: q.id, prompt: q.prompt, required: true, answerMode: "single_select", options: q.options.map(([id, label, description, recommended]) => ({ id, label, ...(description ? { description } : {}), ...(recommended ? { recommended: true } : {}) })) }) } });
  for (const [i, c] of F.cards.entries()) {
    const key = `${c.task}:${c.kind}`;
    if (ids.f.cards[key]) continue;
    const body = { kind: c.kind, continuationPolicy: "none", idempotencyKey: `lark-${key}`, title: c.title ?? null, addresseeUserId: "local-board",
      payload: c.kind === "ask_user_questions" ? qset(c)
        : c.kind === "request_checkbox_confirmation" ? { version: 1, prompt: c.prompt, options: c.options.map(([id, label]) => ({ id, label })) }
        : c.kind === "request_confirmation" ? { version: 1, prompt: c.prompt, acceptLabel: c.acceptLabel, rejectLabel: c.rejectLabel }
        : { version: 1, prompt: c.prompt, items: c.items.map(([id, label]) => ({ id, label })) } };
    const r = await S(`card ${key}`, () => post(`/issues/${I(c.task)}/interactions`, body));
    if (!r) continue;
    ids.f.cards[key] = r.id;
    if (c.answers) await S(`answer ${key}`, () => post(`/issues/${I(c.task)}/interactions/${r.id}/respond`, { answers: c.answers, summaryMarkdown: c.summary ?? null }));
    if (c.verdicts) await S(`verdicts ${key}`, () => post(`/issues/${I(c.task)}/interactions/${r.id}/verdicts`, { verdicts: Object.entries(c.verdicts).map(([id, v]) => Array.isArray(v) ? { id, verdict: v[0], reason: v[1] } : { id, verdict: v }) }));
    await sql0((sql) => sql`update issue_thread_interactions set created_by_agent_id = ${A(c.by)}, created_by_user_id = null, created_at = ${T(c.at)},
      updated_at = ${T(c.resolvedAt ?? c.at)}, resolved_at = case when resolved_at is not null then ${T(c.resolvedAt ?? c.at)}::timestamptz end where id = ${r.id}`);
    saveIds(ids);
  }

  // ── execution stages ──
  for (const [k, p] of Object.entries(F.policies)) {
    if (ids.f[`policy:${k}`]) continue;
    const prin = (x) => x.user ? { type: "user", userId: U(x.user) } : { type: "agent", agentId: A(x.agent) };
    const r = await S(`policy ${k}`, () => patch(`/issues/${I(k)}`, { executionPolicy: { mode: "normal", commentRequired: true, stages: p.stages.map((s) => ({ type: s.type, participants: [prin(s)] })) } }));
    if (!r) continue;
    const stages = r.executionPolicy?.stages ?? [];
    const cur = stages.findIndex((s) => s.type === p.state.current);
    const st = p.state;
    const state = { status: "pending", currentStageId: stages[cur]?.id ?? null, currentStageIndex: cur, currentStageType: st.current,
      currentParticipant: st.user ? { type: "user", userId: U(st.user) } : { type: "agent", agentId: A(st.agent) },
      returnAssignee: { type: "agent", agentId: A(st.returnTo) }, reviewRequest: null, completedStageIds: stages.slice(0, cur).map((s) => s.id),
      lastDecisionId: null, lastDecisionOutcome: cur > 0 ? "approved" : null, monitor: null, changesRequestedCount: st.changesRequested ?? 0 };
    // Entering a stage hands the task to its participant (issue-execution-policy patchForPrincipal); the
    // return assignee gets it back afterwards.
    const who = state.currentParticipant;
    await sql0((sql) => sql`update issues set execution_state = ${sql.json(state)}, status = 'in_review',
      assignee_agent_id = ${who.type === "agent" ? who.agentId : null}, assignee_user_id = ${who.type === "user" ? who.userId : null} where id = ${I(k)}`);
    ids.f[`policy:${k}`] = true; saveIds(ids);
  }

  // ── monitor on LAR-29 ──
  if (!ids.f.monitor) {
    const t = taskByKey["LAR-29"].monitor;
    const next = T(t.next);
    const mon = { nextCheckAt: new Date(Math.max(next.getTime(), Date.now() + 3600e3)).toISOString(), notes: t.notes, kind: "external_service", serviceName: t.service, scheduledBy: "assignee" };
    await S("monitor LAR-29", () => patch(`/issues/${I("LAR-29")}`, { executionPolicy: { mode: "normal", commentRequired: true, stages: [], monitor: mon } }));
    await sql0(async (sql) => {
      const [row] = await sql`select execution_state from issues where id = ${I("LAR-29")}`;
      const es = row.execution_state ?? {};
      if (es.monitor) es.monitor = { ...es.monitor, nextCheckAt: next.toISOString(), lastTriggeredAt: T("D0 07:40").toISOString(), attemptCount: 3 };
      // policy and state agree on the next check, as after the 07:40 check re-armed it
      const [p] = await sql`select execution_policy from issues where id = ${I("LAR-29")}`;
      const pol = p.execution_policy ?? {};
      if (pol.monitor) pol.monitor = { ...pol.monitor, nextCheckAt: next.toISOString() };
      await sql`update issues set monitor_next_check_at = ${next}, monitor_last_triggered_at = ${T("D0 07:40")}, monitor_attempt_count = 3,
        execution_state = ${sql.json(es)}, execution_policy = ${sql.json(pol)} where id = ${I("LAR-29")}`;
    });
    ids.f.monitor = true; saveIds(ids);
  }

  // ── documents (agent-authored so they count as artifacts) ──
  ids.f.docs ??= {};
  for (const d of F.documents) {
    const k = `${d.task}:${d.key}`;
    if (ids.f.docs[k]) continue;
    if (d.key === "pricing-memo") await S(`doc rev1 ${k}`, () => put(`/issues/${I(d.task)}/documents/${d.key}`, { title: d.title, format: "markdown", body: F.pricingRev1 }));
    let base = null;
    if (d.key === "pricing-memo") base = (await get(`/issues/${I(d.task)}/documents/${d.key}`).catch(() => null))?.latestRevisionId ?? null;
    const r = await S(`doc ${k}`, () => put(`/issues/${I(d.task)}/documents/${d.key}`, { title: d.title, format: "markdown", body: d.body, ...(base ? { baseRevisionId: base } : {}) }));
    if (!r) continue;
    ids.f.docs[k] = r.id;
    await sql0(async (sql) => {
      await sql`update documents set created_by_agent_id = ${A(d.by)}, updated_by_agent_id = ${A(d.by)}, created_by_user_id = null, updated_by_user_id = null,
        created_at = ${T(d.revisions?.[0]?.at ?? d.at)}, updated_at = ${T(d.at)} where id = ${r.id}`;
      const revs = await sql`select id, revision_number from document_revisions where document_id = ${r.id} order by revision_number`;
      for (const rv of revs) {
        const at = rv.revision_number === 1 && d.revisions ? T(d.revisions[0].at) : T(d.at);
        await sql`update document_revisions set created_by_agent_id = ${A(d.by)}, created_by_user_id = null, created_at = ${at} where id = ${rv.id}`;
      }
    });
    saveIds(ids);
  }

  // ── attachments (task-level, agent-authored) ──
  ids.f.att ??= {};
  for (const a of F.attachments) {
    const k = `${a.task}:${a.file}`;
    if (ids.f.att[k]) continue;
    const r = await S(`attach ${k}`, () => upload(`/companies/${C}/issues/${I(a.task)}/attachments`, a.file, mime(a.file), undefined, { issueLevel: "true" }));
    if (!r) continue;
    ids.f.att[k] = r.id;
    await sql0(async (sql) => {
      await sql`update assets set created_by_agent_id = ${A(a.by)}, created_by_user_id = null, created_at = ${T(a.at)}, updated_at = ${T(a.at)} where id = (select asset_id from issue_attachments where id = ${r.id})`;
      await sql`update issue_attachments set created_at = ${T(a.at)}, updated_at = ${T(a.at)} where id = ${r.id}`;
    });
    saveIds(ids);
  }

  // ── work products ──
  ids.f.wp ??= {};
  for (const w of F.workProducts) {
    const k = `${w.task}:${w.title}`;
    if (ids.f.wp[k]) continue;
    const url = w.url ?? (w.number ? `https://github.com/${w.repo}/pull/${w.number}` : null);
    const body = { type: w.type, provider: w.type === "preview_url" ? "paperclip" : "github", externalId: w.number ? String(w.number) : w.title,
      title: w.title, url, status: w.status, isPrimary: !!w.primary, summary: w.add ? `+${w.add} −${w.del}` : null, reviewState: w.status === "ready_for_review" ? "needs_board_review" : "none",
      metadata: w.number ? { number: w.number, repo: w.repo, branch: w.branch, additions: w.add, deletions: w.del } : w.type === "branch" ? { branch: w.title } : {} };
    // ── work product by its agent: posted on the agent's own run on that task (run-bound token, the run reopened
    //    for the call), so the product records the agent and the run as its author ──
    const runRow = [...(ids.runs ?? [])].reverse().find((x) => x.agent === w.by && x.task === w.task && x.status === "succeeded" && new Date(x.start) <= T(w.at));
    const asRunAgent = async () => {
      const [{ status: prev, runtime_mode: mode }] = await sql0((sql) => sql`select status, runtime_mode from heartbeat_runs where id = ${runRow.id}`);
      await sql0((sql) => sql`update heartbeat_runs set status = 'running', runtime_mode = 'legacy' where id = ${runRow.id}`);
      try {
        const jwt = mintAgentJwt({ agentId: A(w.by), companyId: C, runId: runRow.id });
        if (!jwt) throw new Error("agent JWT secret");
        const res = await fetch(`${BASE_URL}/api/issues/${I(w.task)}/work-products`, { method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${jwt}`, "x-paperclip-run-id": runRow.id }, body: JSON.stringify(body) });
        const t = await res.text();
        if (!res.ok) throw new Error(`work product ${k} → ${res.status}: ${t.slice(0, 300)}`);
        return JSON.parse(t);
      } finally {
        await sql0((sql) => sql`update heartbeat_runs set status = ${prev}, runtime_mode = ${mode} where id = ${runRow.id}`);
      }
    };
    const r = await S(`wp ${k}`, () => (runRow ? asRunAgent().catch((e) => { console.warn(`wp ${k}: as ${w.by} failed (${e.message.slice(0, 160)}); posting as the board`); return post(`/issues/${I(w.task)}/work-products`, body); })
      : post(`/issues/${I(w.task)}/work-products`, body)));
    if (!r) continue;
    ids.f.wp[k] = r.id;
    await sql0((sql) => sql`update issue_work_products set created_at = ${T(w.at)}, updated_at = ${T(w.at)} where id = ${r.id}`);
    saveIds(ids);
  }

  // ── routines, triggers, run history ──
  ids.f.routines ??= {};
  for (const r of F.routines) {
    if (ids.f.routines[r.key]) continue;
    const title = words(r.title);
    const ro = await S(`routine ${r.key}`, () => post(`/companies/${C}/routines`, { title, ...(r.instructions ? { description: r.instructions } : {}), assigneeAgentId: A(r.agent), projectId: ids.projects[r.project], priority: "medium", status: "active" }));
    if (!ro) continue;
    ids.f.routines[r.key] = { id: ro.id, triggers: [] };
    for (const tr of r.triggers) {
      const body = tr.kind === "schedule" ? { kind: "schedule", cronExpression: `${Number(tr.hhmm.split(":")[1])} ${Number(tr.hhmm.split(":")[0])} * * ${wdNum(tr.day)}`, timezone: "UTC" }
        : tr.kind === "api" ? { kind: "api", label: tr.label } : tr.kind === "webhook" ? { kind: "webhook", signingMode: "hmac_sha256" } : { kind: "heartbeat" };
      const t = await S(`trigger ${r.key} ${tr.kind}`, () => post(`/routines/${ro.id}/triggers`, body).catch(async (e) => {
        if (tr.kind === "webhook") return post(`/routines/${ro.id}/triggers`, { kind: "webhook" }); throw e; }));
      if (t) ids.f.routines[r.key].triggers.push({ id: t.id ?? t.trigger?.id, kind: tr.kind });
    }
    const runs = r.runs ?? (ids.runs.filter((x) => x.routine === r.checks).map((x) => [x.start, x.status === "failed" ? "failed" : "completed", null]));
    await sql0(async (sql) => {
      await sql`update routines set created_at = ${T(r.created)}, updated_at = ${T(r.created)}, created_by_agent_id = null where id = ${ro.id}`;
      await sql`update routine_triggers set created_at = ${T(r.created)}, updated_at = ${T(r.created)} where routine_id = ${ro.id}`;
      const trig = ids.f.routines[r.key].triggers.find((x) => x.kind !== "api") ?? ids.f.routines[r.key].triggers[0];
      let lastIssued = null, last = null;
      for (const [at, status, task] of runs) {
        const t0 = typeof at === "string" ? T(at) : new Date(at);
        const [rr] = await sql`insert into routine_runs (company_id, routine_id, trigger_id, source, status, triggered_at, linked_issue_id, coalesced_into_run_id, failure_reason, completed_at, created_at, updated_at)
          values (${C}, ${ro.id}, ${trig?.id ?? null}, ${trig?.kind === "webhook" ? "webhook" : trig?.kind === "heartbeat" ? "heartbeat" : "schedule"}, ${status}, ${t0}, ${task ? I(task) : null},
            ${status === "coalesced" ? lastIssued : null}, ${status === "failed" ? "Run exceeded its 10 minute limit" : null}, ${status === "coalesced" ? t0 : new Date(t0.getTime() + 9 * M)}, ${t0}, ${t0}) returning id`
          .catch((e) => { console.log("routine_run", r.key, e.message.slice(0, 200)); return [null]; });
        if (rr && status === "issue_created") lastIssued = rr.id;
        if (task) await sql`update issues set origin_kind = 'routine_execution', origin_id = ${ro.id} where id = ${I(task)}`.catch((e) => console.log("origin", e.message.slice(0, 120)));
        last = t0;
      }
      if (last) await sql`update routines set last_triggered_at = ${last} where id = ${ro.id}`;
      if (last) await sql`update routine_triggers set last_fired_at = ${last} where routine_id = ${ro.id} and kind <> 'api'`;
    });
    saveIds(ids);
  }

  // ── responsibilities ──
  ids.f.resp ??= {};
  for (const [i, ar] of F.areas.entries()) {
    if (ids.f.resp[ar.title]?.items?.length) continue;
    const area = ids.f.resp[ar.title]?.id ? { id: ids.f.resp[ar.title].id } : await S(`area ${ar.title}`, () => post(`/companies/${C}/responsibility-areas`, { title: ar.title, sortOrder: i }));
    if (!area) continue;
    ids.f.resp[ar.title] = { id: area.id, items: [] };
    for (const [j, it] of ar.items.entries()) {
      const m = it.metric;
      const body = { title: words(it.title), areaId: area.id, runByAgentId: A(it.agent), sortOrder: j, status: "active",
        ...(m ? { standard: words(it.title), metricKind: m.unit === "%" ? "percentage" : "volume", metricName: m.name, metricUnit: m.unit, metricDirection: m.dir, metricTarget: m.target, metricCurrent: m.current } : {}) };
      const r = await S(`resp ${it.title}`, () => post(`/companies/${C}/responsibilities`, body));
      if (!r) continue;
      ids.f.resp[ar.title].items.push(r.id);
      if (it.health) await S(`health ${it.title}`, () => patch(`/responsibilities/${r.id}`, { healthOverride: it.health, healthNote: it.note ?? null }));
    }
    saveIds(ids);
  }
  // ── responsibility links: the projects and routines each responsibility covers (REST, as a user files them) ──
  ids.f.respLinks ??= {};
  for (const ar of F.areas) for (const [j, it] of ar.items.entries()) {
    const rid = ids.f.resp[ar.title]?.items?.[j];
    if (!rid || !it.links || ids.f.respLinks[rid]) continue;
    for (const k of it.links.projects ?? []) await S(`resp link ${it.title} → project ${k}`, () => post(`/responsibilities/${rid}/links`, { projectId: ids.projects[k] }));
    for (const k of it.links.routines ?? []) await S(`resp link ${it.title} → routine ${k}`, () => post(`/responsibilities/${rid}/links`, { routineId: ids.f.routines[k].id }));
    ids.f.respLinks[rid] = true;
  }
  saveIds(ids);

  // ── chats + unread ──
  ids.f.chats2 ??= {};
  for (const ch of F.chats) {
    if (ids.f.chats2[ch.agent]) continue;
    const conv = await S(`chat ${ch.agent}`, () => post(`/companies/${C}/chats/${A(ch.agent)}`, {}));
    const issueId = conv?.id ?? conv?.issue?.id;
    if (!issueId) continue;
    ids.f.chats2[ch.agent] = issueId;
    let lastNoraAt = null;
    for (const [who, at, body, extra] of ch.messages) {
      const text = words(body);
      const cm = await S(`chat msg ${ch.agent}`, () => post(`/issues/${issueId}/comments`, { body: text, clientRequestId: randomUUID() }));
      if (!cm) continue;
      const isAgent = !!AG[who];
      await sql0(async (sql) => {
        await sql`update issue_comments set author_type = ${isAgent ? "agent" : "user"}, author_agent_id = ${isAgent ? A(who) : null}, author_user_id = ${isAgent ? null : U(who)},
          created_at = ${T(at)}, updated_at = ${T(at)} where id = ${cm.id}`;
        await sql`update activity_log set created_at = ${T(at)}, actor_type = ${isAgent ? "agent" : "user"}, actor_id = ${isAgent ? A(who) : U(who)}, agent_id = ${isAgent ? A(who) : null}
          where company_id = ${C} and (entity_id = ${cm.id} or details->>'commentId' = ${cm.id})`;
      });
      if (extra?.proposal) {
        const it = await S(`proposal ${ch.agent}`, () => post(`/issues/${issueId}/interactions`, { kind: "suggest_tasks", continuationPolicy: "none", idempotencyKey: `lark-chat-${ch.agent}`,
          title: "Store screenshots for 3.4", summary: "Nothing is created until you accept.",
          payload: { version: 1, tasks: extra.proposal.map(([title, ag, proj, pri], n) => ({ clientKey: `t${n}`, title, priority: pri, assigneeAgentId: A(ag), projectId: ids.projects[proj] })) } }));
        if (it) await sql0((sql) => sql`update issue_thread_interactions set created_by_agent_id = ${A(ch.agent)}, created_by_user_id = null, created_at = ${new Date(T(at).getTime() + 20_000)}, updated_at = ${new Date(T(at).getTime() + 20_000)} where id = ${it.id}`);
      }
      if (!isAgent) lastNoraAt = T(at);
    }
    const msgs = ch.messages;
    const readUntil = ch.unread ? T(msgs[msgs.length - ch.unread - 1]?.[1] ?? "D-20 08:00") : new Date(T(msgs[msgs.length - 1][1]).getTime() + 60_000);
    await sql0(async (sql) => {
      const first = T(msgs[0][1]);
      await sql`update issues set created_at = ${first}, updated_at = ${T(msgs[msgs.length - 1][1])} where id = ${issueId}`;
      await sql`delete from issue_read_states where issue_id = ${issueId} and user_id = 'local-board'`;
      await sql`insert into issue_read_states (company_id, issue_id, user_id, last_read_at, created_at, updated_at) values (${C}, ${issueId}, 'local-board', ${new Date(readUntil.getTime() + 1000)}, ${readUntil}, ${readUntil})`;
    });
    saveIds(ids);
  }

  // ── decisions (agent key + the agent's run on the origin task) ──
  ids.f.decisions ??= {};
  const keys = {};
  for (const d of F.decisions) {
    if (ids.f.decisions[d.key]) continue;
    keys[d.agent] ??= (await S(`key ${d.agent}`, () => post(`/agents/${A(d.agent)}/keys`, { name: "larkspoon-seed" })))?.token;
    // A decision comes from an issue-scoped run on its origin task (the API rejects other runs: "Origin run is not
    // issue-scoped"). Use the origin-task run that was going when the agent asked, else its last run on that task.
    const asked = T(d.at).getTime();
    const onOrigin = ids.runs.filter((r) => r.agent === d.agent && r.task === d.origin).sort((a, b) => new Date(a.start) - new Date(b.start));
    const run = onOrigin.filter((r) => new Date(r.start).getTime() <= asked && asked - new Date(r.start).getTime() < 30 * M).pop() ?? onOrigin.pop();
    if (!keys[d.agent] || !run) { console.log("no key/run for", d.key); continue; }
    const prev = await sql0((sql) => sql`select status from heartbeat_runs where id = ${run.id}`);
    await sql0((sql) => sql`update heartbeat_runs set status = 'running' where id = ${run.id}`);
    const r = await S(`decision ${d.key}`, async () => {
      const res = await fetch(`${BASE_URL}/api/companies/${C}/decisions`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${keys[d.agent]}`, "x-paperclip-run-id": run.id },
        body: JSON.stringify({ title: words(d.title), body: words(d.body), options: d.options.map(([id, label]) => ({ id, label: words(label), effects: [] })), continuationPolicy: "none" }) });
      const t = await res.text(); if (!res.ok) throw new Error(`${res.status} ${t.slice(0, 300)}`); return JSON.parse(t);
    });
    await sql0((sql) => sql`update heartbeat_runs set status = ${prev[0].status} where id = ${run.id}`);
    if (!r) continue;
    ids.f.decisions[d.key] = r.id;
    if (d.resolve?.decide) await S(`decide ${d.key}`, () => post(`/decisions/${r.id}/decide`, { optionId: d.resolve.decide }));
    if (d.resolve?.dismiss) await S(`dismiss ${d.key}`, () => post(`/decisions/${r.id}/dismiss`, { reason: d.resolve.dismiss }));
    saveIds(ids);
  }
  ids.f.triage ??= {};
  for (const d of F.decisions) {
    if (!d.triage || ids.f.triage[d.key] || !ids.f.decisions[d.key]) continue;
    if (await S(`triage ${d.key}`, () => put(`/companies/${C}/decision-triage/decision/${ids.f.decisions[d.key]}`, { decideBy: d.triage }))) ids.f.triage[d.key] = true;
    saveIds(ids);
  }
  if (!ids.f.queue) {
    const q = await S("queue", () => post(`/companies/${C}/decision-queues`, { key: F.decisionQueue.key, title: F.decisionQueue.name, description: F.decisionQueue.description }));
    if (q) for (const d of F.decisions.filter((x) => x.queue)) await S(`queue add ${d.key}`, () => post(`/companies/${C}/decision-queues/${F.decisionQueue.key}/items`, { sourceKind: "decision", sourceId: ids.f.decisions[d.key] }));
    ids.f.queue = !!q; saveIds(ids);
  }
  await S("flags off", () => patch(`/instance/settings/experimental`, { enableResponsibilities: false }));

  console.log(log.filter(([, s]) => s !== "ok").map(([n, s]) => `FAIL ${n}: ${s}`).join("\n") || "all steps ok");
  console.log("steps", log.length);
}
