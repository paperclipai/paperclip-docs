// 09-finalize: last pass after every REST write. Re-applies task statuses (comments reopen closed tasks), dates every
// row the seed created at wall-clock time onto the story timeline, dates budget incidents from the cost event that
// crossed the threshold, and moves setup noise to company creation so Recent Activity only shows story events.
import { loadIds, withDb } from "../../lib/ctx.mjs";
import { agents as AG, humans } from "../../content/larkspoon/company.mjs";
import { tasks, handoffs } from "../../content/larkspoon/tasks.mjs";
import * as F from "../../content/larkspoon/features.mjs";
import * as S from "../../content/larkspoon/surfaces.mjs";
import { T, NOW, M } from "../../content/larkspoon/time.mjs";

export default async function run() {
  const ids = loadIds();
  const C = ids.companyId;
  const A = (k) => ids.agents[k].id;
  const I = (k) => ids.tasks[k].id;
  const U = (k) => humans[k].id;
  const SETUP = T("D-20 08:00");
  const out = {};

  await withDb(async (sql) => {
    // ── company, agents, projects, goals, labels ──
    await sql`update companies set created_at = ${T("D-20 07:55")}, updated_at = ${T("D-20 07:55")} where id = ${C}`;
    let n = 0;
    for (const k of Object.keys(ids.agents)) {
      const at = k === "lena" ? T("D-12 10:16") : new Date(SETUP.getTime() + (n++) * M);
      await sql`update agents set created_at = ${at} where id = ${A(k)}`;
    }
    await sql`update projects set created_at = ${SETUP}, updated_at = greatest(updated_at - interval '100 years', ${SETUP}) where company_id = ${C}`;
    await sql`update goals set created_at = ${SETUP}, updated_at = ${SETUP} where company_id = ${C}`;
    await sql`update labels set created_at = ${SETUP}, updated_at = ${SETUP} where company_id = ${C}`.catch(() => {});
    // ── owner memberships: the owner joined each company when it was created (Larkspoon above, Saltmarsh in its
    // own phases); the product writes them at real seed time ──
    out.ownerMemberships = (await sql`update company_memberships m set created_at = c.created_at, updated_at = c.created_at
      from companies c where m.company_id = c.id and m.principal_type = 'user' and m.principal_id = ${humans.nora.id}
      returning m.id`).length;

    // ── Summarizer: built-in default pause reads as setup noise ──
    await sql`update agents set status = 'idle', pause_reason = null, paused_at = null where company_id = ${C} and name = 'Summarizer'`;

    // ── decisions ──
    for (const d of F.decisions) {
      const id = ids.f?.decisions?.[d.key]; if (!id) continue;
      const at = T(d.at), done = d.resolve?.at ? T(d.resolve.at) : null;
      // expiry keeps the product's default lifetime (7 days from creation). A story-time deadline such as
      // "D0 18:00" is not used: the server expires decisions on its own clock (decision-expiry.ts).
      await sql`update decisions set created_at = ${at}, updated_at = ${done ?? at}, decided_at = ${done},
        expires_at = ${new Date(at.getTime() + 7 * 864e5)} where id = ${id}`;
    }

    // ── Hal's 09:05 chat run reports on LAR-31's tickets: link it there so the dashboard (one card per task) skips it.
    //    Routine check runs with no task read as "Scheduled heartbeat" instead of "No linked task".
    {
      const r = await sql`update heartbeat_runs set issue_id = ${I("LAR-31")}, scope_kind = 'issue', context_snapshot = ${sql.json({ issueId: I("LAR-31") })}
        where company_id = ${C} and agent_id = ${A("hal")} and issue_id is null and status = 'succeeded' and started_at between ${T("D0 09:00")} and ${T("D0 09:10")} returning id`;
      out.halChatRuns = r.length;
      const runIds = (ids.runs ?? []).filter((x) => x.kind === "routine" && !x.task).map((x) => x.id);
      if (runIds.length) out.timerRuns = (await sql`update heartbeat_runs set invocation_source = 'timer' where id = any(${runIds}) and issue_id is null returning id`).length;
    }

    // ── budget incidents: dated by the cost event that crossed the threshold ──
    const inc = await sql`select id, scope_id, threshold_type, amount_limit from budget_incidents where company_id = ${C}`;
    for (const b of inc) {
      const limit = Number(b.amount_limit);
      const need = b.threshold_type === "hard" ? limit : Math.ceil(limit * 0.8);
      const [x] = await sql`select occurred_at from (select occurred_at, sum(cost_cents) over (order by occurred_at, id) cum from cost_events
        where agent_id = ${b.scope_id} and occurred_at >= ${T("D-16 00:00")}) s where cum >= ${need} order by occurred_at limit 1`;
      if (!x) continue;
      const at = new Date(new Date(x.occurred_at).getTime() + 60_000);
      await sql`update budget_incidents set created_at = ${at}, updated_at = ${at} where id = ${b.id}`;
      await sql`update activity_log set created_at = ${at} where entity_id = ${b.id}`;
      if (b.threshold_type === "hard") {
        // the lifecycle worker would settle pausing -> paused once runs drain; the scheduler is off, so settle it here
        await sql`update agents set paused_at = ${at}, lifecycle_state = case when lifecycle_state = 'pausing' then 'paused' else lifecycle_state end where id = ${b.scope_id}`;
        await sql`update activity_log set created_at = ${at} where action = 'agent.paused' and entity_id = ${b.scope_id}`;
        await sql`update approvals set created_at = ${at}, updated_at = ${at} where company_id = ${C} and type = 'budget_override_required' and status = 'pending'`.catch(() => {});
      }
      out[`incident_${b.threshold_type}`] = at.toISOString();
    }

    // ── budget pause: the lifecycle worker settles pausing -> paused once nothing runs (scheduler is off here) ──
  {
    const [hard] = await sql`select created_at, scope_id from budget_incidents where company_id = ${C} and threshold_type = 'hard' and status = 'open' and scope_type = 'agent'`;
    if (hard) await sql`update agents set status = 'paused', pause_reason = 'budget', paused_at = ${hard.created_at},
      lifecycle_state = case when lifecycle_state = 'pausing' then 'paused' else lifecycle_state end where id = ${hard.scope_id}`;
    out.felixPaused = !!hard;
  }

  // ── Summarizer output: status cards and summaries are dated by the run that wrote them ──
  {
    const upd = await sql`update status_card_updates u set
        started_at = r.started_at + (case when u.kind = 'compile' then interval '0 s' else interval '20 s' end),
        finished_at = r.finished_at,
        trigger = case when u.kind = 'compile' then 'manual' else coalesce(nullif(c.refresh_policy->>'mode', 'manual'), 'manual') end
      from heartbeat_runs r, status_cards c where u.run_id = r.id and c.id = u.card_id and c.company_id = ${C} returning u.card_id`;
    await sql`update status_cards c set created_at = x.first, updated_at = x.last, last_generated_at = x.last, query_compiled_at = x.first,
        last_change_at = x.last, fingerprint_at = x.last
      from (select card_id, min(started_at) first, max(finished_at) last from status_card_updates group by 1) x
      where x.card_id = c.id and c.company_id = ${C}`;
    out.statusCardUpdates = upd.length;
    // A summary is written by its generation task's run; date the slot, its document and revision from that run.
    const slots = await sql`select s.id, s.document_id, r.finished_at from summary_slots s
      join document_revisions dr on dr.document_id = s.document_id
      join heartbeat_runs r on r.id = dr.created_by_run_id where s.company_id = ${C}`;
    for (const sl of slots) {
      await sql`update summary_slots set created_at = ${sl.finished_at}, updated_at = ${sl.finished_at}, last_generated_at = ${sl.finished_at} where id = ${sl.id}`;
      await sql`update documents set created_at = ${sl.finished_at}, updated_at = ${sl.finished_at} where id = ${sl.document_id}`;
      await sql`update document_revisions set created_at = ${sl.finished_at} where document_id = ${sl.document_id}`;
    }
    out.summarySlots = slots.length;
    // Generation tasks the Summarizer worked: created and closed inside its run.
    for (const [issueId, runId] of Object.entries(ids.x?.genIssues ?? {})) {
      await sql`update issues i set created_at = r.started_at, updated_at = r.finished_at, started_at = r.started_at, completed_at = r.finished_at
        from heartbeat_runs r where r.id = ${runId} and i.id = ${issueId}`;
      await sql`update activity_log set created_at = (select started_at from heartbeat_runs where id = ${runId}) where entity_id = ${issueId}`;
    }
  }

  // ── answered questions: the asking run had ended, so the product queues a wake for the agent's next run
  //    (question-response-delivery: fallback_queued / wake_fallback). Seeded runs are not live sessions, so a
  //    delivery attempt would only log "target unavailable"; settle each delivery as the product would have.
  {
    const dl = await sql`select d.id, i.resolved_at, i.issue_id, iss.assignee_agent_id from issue_question_response_deliveries d
      join issue_thread_interactions i on i.id = d.interaction_id join issues iss on iss.id = d.issue_id
      where d.company_id = ${C} and d.status not in ('delivered', 'fallback_queued')`;
    for (const d of dl) {
      const at = new Date(new Date(d.resolved_at ?? SETUP).getTime() + 5000);
      const [next] = await sql`select id from heartbeat_runs where issue_id = ${d.issue_id} and started_at >= ${at} order by started_at limit 1`;
      await sql`update issue_question_response_deliveries set status = 'fallback_queued', delivery_mode = 'wake_fallback',
        target_run_id = ${next?.id ?? null}, attempt_count = 1, error_count = 0, last_error_code = null,
        last_attempt_at = ${at}, acknowledged_at = ${at}, created_at = ${d.resolved_at ?? at}, updated_at = ${at} where id = ${d.id}`;
    }
    out.questionDeliveriesSettled = dl.length;
    out.deliveryFailureRowsDropped = (await sql`delete from activity_log where company_id = ${C}
      and action = 'issue.question_response_delivery_failed' returning id`).length;
  }

  // ── invites and join requests: dated from the content; expiry keeps the product's own lifetime ──
  {
    for (const inv of S.invites) {
      const id = ids.x?.[`invite:${inv.email}`]; if (typeof id !== "string") continue;
      const at = T(inv.at);
      await sql`update invites set expires_at = ${at} + (expires_at - created_at), created_at = ${at}, updated_at = ${at} where id = ${id}`;
      await sql`update activity_log set created_at = ${at} where company_id = ${C} and entity_id = ${id}`;
    }
    for (const j of S.joinRequests) {
      const r = ids.x?.joinRequests?.[j.agentName]; if (!r) continue;
      const at = T(j.at), sent = new Date(at.getTime() - 25 * M);
      await sql`update invites set expires_at = ${sent} + (expires_at - created_at), created_at = ${sent}, updated_at = ${at}, accepted_at = ${at} where id = ${r.inviteId}`;
      await sql`update join_requests set claim_secret_expires_at = ${at} + (claim_secret_expires_at - created_at), created_at = ${at}, updated_at = ${at} where id = ${r.id}`;
      await sql`update activity_log set created_at = ${sent} where company_id = ${C} and entity_id = ${r.inviteId}`;
      await sql`update activity_log set created_at = ${at} where company_id = ${C} and entity_id = ${r.id}`;
    }
  }

  // ── tasks: final status + ages (after every comment) ──
    const lastComment = new Map((await sql`select issue_id, max(created_at) m from issue_comments where company_id = ${C} group by 1`).map((r) => [r.issue_id, new Date(r.m)]));
    const lastRun = new Map((await sql`select issue_id, max(coalesce(finished_at, ${NOW})) m from heartbeat_runs where company_id = ${C} and issue_id is not null group by 1`).map((r) => [r.issue_id, new Date(r.m)]));
    for (const t of tasks) {
      const id = I(t.key), created = T(t.created), closed = t.closed ? T(t.closed) : null;
      const started = ["in_progress", "in_review", "blocked", "done"].includes(t.status) ? new Date(created.getTime() + 15 * M) : null;
      const cand = [created, closed, lastComment.get(id), lastRun.get(id)].filter(Boolean);
      let upd = new Date(Math.max(...cand.map((d) => d.getTime())));
      if (upd > NOW) upd = new Date(NOW.getTime() - M);
      await sql`update issues set status = ${t.status}, created_at = ${created}, updated_at = ${upd}, started_at = ${started},
        completed_at = ${t.status === "done" ? closed : null}, cancelled_at = ${t.status === "cancelled" ? closed : null},
        created_by_agent_id = ${AG[t.by] ? A(t.by) : null}, created_by_user_id = ${humans[t.by] ? U(t.by) : null}
        where id = ${id}`;
    }

    // ── activity_log onto the story timeline ──
    const q = (s) => s.catch((e) => console.log("act", e.message.slice(0, 160)));
    await q(sql`update activity_log a set created_at = i.created_at from issues i where a.company_id = ${C} and a.action = 'issue.created' and a.entity_id = i.id::text`);
  // The creation receipt names whoever created the task (an agent, a teammate or Nora) and its parent, as the
  // product records it. The work timeline draws its assignment/delegation edges from exactly these rows.
  for (const t of tasks) {
    const actor = AG[t.by] ? { type: "agent", id: A(t.by) } : humans[t.by] ? { type: "user", id: U(t.by) } : null;
    const parentId = t.parent ? I(t.parent) : null;
    if (!actor && !parentId) continue;
    await q(sql`update activity_log set
        actor_type = coalesce(${actor?.type ?? null}, actor_type), actor_id = coalesce(${actor?.id ?? null}, actor_id),
        agent_id = ${actor?.type === "agent" ? actor.id : null},
        details = case when ${parentId}::text is null then details else details || jsonb_build_object('parentId', ${parentId}::text) end
      where company_id = ${C} and action = 'issue.created' and entity_id = ${I(t.key)}::text`);
  }
  // A routine dispatch logs routine.run_triggered, not issue.created (routines.ts), so tasks a routine made carry no
  // creation receipt and their runs read as automation on the work timeline.
  {
    const routineTasks = tasks.filter((t) => String(t.by ?? "").startsWith("routine:")).map((t) => I(t.key));
    if (routineTasks.length) out.routineReceiptsDropped = (await sql`delete from activity_log where company_id = ${C} and action = 'issue.created'
      and entity_id = any(${routineTasks.map(String)}) returning id`).length;
  }
  // Routine execution tasks point back at the run that made them (routines.ts sets originRunId), and the
  // product's run-status reconciler (routine-run-status.ts) settles that run once the task is done
  // (completed) or cancelled/blocked (failed, "Execution issue moved to <status>"). Write that settled state
  // with story times instead of letting the reconciler stamp wall-clock times.
  {
    await q(sql`update issues i set origin_run_id = r.id::text from routine_runs r
      where i.company_id = ${C} and r.company_id = ${C} and r.linked_issue_id = i.id and i.origin_kind = 'routine_execution'
        and r.status <> 'coalesced' and i.origin_run_id is distinct from r.id::text`);
    const done = await sql`update routine_runs r set status = 'completed', failure_reason = null,
        completed_at = coalesce(i.completed_at, r.completed_at), updated_at = coalesce(i.completed_at, r.updated_at)
      from issues i where r.company_id = ${C} and i.id = r.linked_issue_id and i.origin_run_id = r.id::text
        and r.status = 'issue_created' and i.status = 'done' returning r.id`;
    const stopped = await sql`update routine_runs r set status = 'failed', failure_reason = 'Execution issue moved to ' || i.status,
        completed_at = coalesce(i.cancelled_at, i.updated_at), updated_at = coalesce(i.cancelled_at, i.updated_at),
        trigger_payload = coalesce(r.trigger_payload, '{}'::jsonb) || jsonb_build_object('transientFailure', jsonb_build_object(
          'code', 'execution_issue_status', 'status', i.status, 'reason', 'Execution issue moved to ' || i.status,
          'recordedAt', to_char(coalesce(i.cancelled_at, i.updated_at) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')))
      from issues i where r.company_id = ${C} and i.id = r.linked_issue_id and i.origin_run_id = r.id::text
        and r.status = 'issue_created' and i.status in ('cancelled', 'blocked') returning r.id`;
    out.routineRunsSettled = done.length + stopped.length;
  }
  // A task's updated_at is the last thing that touched it: a comment, a recorded change, or the start of the run
  // working on it. Tasks the seed left at exactly "now" would all read "just now" in the Tasks list.
  {
    const touched = await sql`update issues i set updated_at = x.at from (
        select i2.id, greatest(i2.created_at,
          (select max(c.created_at) from issue_comments c where c.issue_id = i2.id and c.created_at <= ${NOW}),
          (select max(a.created_at) from activity_log a where a.company_id = ${C} and a.entity_id = i2.id::text and a.created_at <= ${NOW}),
          (select max(r.started_at) from heartbeat_runs r where r.issue_id = i2.id and r.started_at <= ${NOW})) at
        from issues i2 where i2.company_id = ${C} and i2.updated_at >= ${new Date(NOW.getTime() - M)}) x
      where i.id = x.id and x.at is not null and x.at < i.updated_at returning i.identifier`;
    out.tasksUndated = touched.map((r) => r.identifier).join(",");
  }
  // Agents the seed configured after the story clock carry wall-clock updated_at. The product last touched an agent
  // when its latest run started or ended (a failed run is what sets Rosa to error, and the Inbox dates her error card
  // from agents.updated_at, attention-retention.ts), so date them from that run.
  {
    const ag = await sql`update agents a set updated_at = x.at from (
        select a2.id, greatest(a2.created_at,
          (select max(greatest(r.started_at, coalesce(r.finished_at, r.started_at))) from heartbeat_runs r
            where r.agent_id = a2.id and r.started_at <= ${NOW} and coalesce(r.finished_at, r.started_at) <= ${NOW})) at
        from agents a2 where a2.company_id = ${C} and a2.updated_at > ${NOW}) x
      where a.id = x.id returning a.name`;
    out.agentsUndated = ag.length;
  }
  // Handoffs: the first owner goes on the creation receipt, then the reassignment receipt.
  for (const h of handoffs) {
    const issueId = I(h.task), at = T(h.at);
    await q(sql`update activity_log set details = details || jsonb_build_object('assigneeAgentId', ${A(h.from)}::text)
      where company_id = ${C} and action = 'issue.created' and entity_id = ${issueId}::text`);
    const [exists] = await sql`select 1 from activity_log where company_id = ${C} and action = 'issue.updated' and entity_id = ${issueId}::text
      and details -> 'changes' -> 'assigneeAgentId' ->> 'to' = ${A(h.to)}::text`;
    if (!exists) await sql`insert into activity_log (company_id, actor_type, actor_id, agent_id, action, entity_type, entity_id, details, created_at)
      values (${C}, 'agent', ${A(h.by)}, ${A(h.by)}, 'issue.updated', 'issue', ${issueId}::text,
        ${sql.json({ identifier: h.task, changes: { assigneeAgentId: { from: A(h.from), to: A(h.to) } } })}, ${at})`;
  }
    await q(sql`update activity_log a set created_at = x.created_at from issue_attachments x where a.company_id = ${C} and a.action = 'issue.attachment_added' and a.details->>'attachmentId' = x.id::text`);
    await q(sql`update activity_log a set created_at = x.created_at from documents x where a.company_id = ${C} and a.action = 'issue.document_created' and a.details->>'documentId' = x.id::text`);
    await q(sql`update activity_log a set created_at = x.updated_at from documents x where a.company_id = ${C} and a.action = 'issue.document_updated' and a.details->>'documentId' = x.id::text`);
    await q(sql`update activity_log a set created_at = x.created_at from issue_work_products x where a.company_id = ${C} and a.action = 'issue.work_product_created' and a.details->>'workProductId' = x.id::text`);
    await q(sql`update activity_log a set created_at = x.created_at from issue_thread_interactions x where a.company_id = ${C} and a.action = 'issue.thread_interaction_created' and a.details->>'interactionId' = x.id::text`);
    await q(sql`update activity_log a set created_at = coalesce(x.resolved_at, x.updated_at) from issue_thread_interactions x where a.company_id = ${C} and a.action in ('issue.thread_interaction_answered', 'issue.thread_interaction_item_verdicts_submitted') and a.details->>'interactionId' = x.id::text`);
    await q(sql`update activity_log a set created_at = x.created_at from approvals x where a.company_id = ${C} and a.action = 'approval.created' and a.entity_id = x.id::text`);
    await q(sql`update activity_log a set created_at = x.created_at from approval_comments x where a.company_id = ${C} and a.action = 'approval.comment_added' and a.details->>'commentId' = x.id::text`);
    // ── Secret proposals: proposed at their story time, resolved 35 minutes later; the expiry keeps its 14-day term ──
    for (const p of S.secretProposals) {
      const id = ids.x?.proposals?.[p.key];
      if (!id) continue;
      const at = T(p.at), done = new Date(at.getTime() + 35 * M);
      const [row] = await sql`update company_secret_proposals set expires_at = ${at} + (expires_at - created_at), created_at = ${at},
          resolved_at = case when resolved_at is null then null else ${done}::timestamptz end,
          ciphertext_scrubbed_at = case when ciphertext_scrubbed_at is null then null else ${done}::timestamptz end,
          updated_at = case when resolved_at is null then ${at}::timestamptz else ${done}::timestamptz end
        where id = ${id} returning created_secret_id`;
      if (row?.created_secret_id) {
        await q(sql`update company_secrets set created_at = ${done}, updated_at = ${done} where id = ${row.created_secret_id}`);
        await q(sql`update activity_log set created_at = ${done} where company_id = ${C} and entity_id = ${row.created_secret_id}::text`);
      }
      await q(sql`update activity_log set created_at = case when action like '%approv%' or action like '%reject%' then ${done}::timestamptz else ${at}::timestamptz end
        where company_id = ${C} and (entity_id = ${id}::text or details->>'proposalId' = ${id}::text)`);
    }
    // ── Company secrets and per-user values: saved at their story time, not at seed time ──
    for (const s of S.secrets) {
      const id = ids.x?.secrets?.[s.key];
      if (!id || !s.at) continue;
      await q(sql`update company_secrets set created_at = ${T(s.at)}, updated_at = ${T(s.at)} where id = ${id}`);
      await q(sql`update company_secret_versions set created_at = ${T(s.at)} where secret_id = ${id}`);
      await q(sql`update activity_log set created_at = ${T(s.at)} where company_id = ${C} and entity_id = ${id}::text`);
    }
    for (const d of S.userSecretDefinitions) {
      if (d.at) await q(sql`update user_secret_definitions set created_at = ${T(d.at)}, updated_at = ${T(d.at)} where company_id = ${C} and key = ${d.key}`);
      for (const u of d.setBy ?? []) {
        const id = ids.x?.[`usv:${d.key}:${u.user}`];
        if (!id) continue;
        await q(sql`update company_secrets set created_at = ${T(u.at)}, updated_at = ${T(u.at)} where id = ${id}`);
        await q(sql`update company_secret_versions set created_at = ${T(u.at)} where secret_id = ${id}`);
        await q(sql`update activity_log set created_at = ${T(u.at)} where company_id = ${C} and entity_id = ${id}::text`);
      }
    }
    await q(sql`update activity_log a set created_at = x.created_at from decisions x where a.company_id = ${C} and a.action = 'decision.created' and a.entity_id = x.id::text`);
    await q(sql`update activity_log a set created_at = coalesce(x.decided_at, x.updated_at) from decisions x where a.company_id = ${C} and a.action in ('decision.decided', 'decision.dismissed') and a.entity_id = x.id::text`);
    await q(sql`update activity_log a set created_at = x.created_at + interval '1 minute' from issues x where a.company_id = ${C} and a.entity_type = 'issue' and a.created_at > ${NOW} and a.entity_id = x.id::text`);
    await q(sql`update activity_log a set created_at = x.created_at from agents x where a.company_id = ${C} and a.action in ('agent.created', 'agent.identity.created') and a.entity_id = x.id::text`);
    // Decision queues: items are added (or seeded by the Inbox read) a couple of minutes after their source
    // exists; a queue dates from its first item. Rows written at seed time would otherwise read "just now".
    const srcAt = (kind, id) => sql`(case ${kind}
      when 'decision' then (select created_at from decisions where id::text = ${id})
      when 'issue_thread_interaction' then (select created_at from issue_thread_interactions where id::text = ${id})
      when 'approval' then (select created_at from approvals where id::text = ${id}) end)`;
    await q(sql`update decision_queue_items i set created_at = coalesce(${srcAt(sql`i.source_kind`, sql`i.source_id::text`)}, ${NOW}) + interval '2 minutes'
      where i.company_id = ${C} and i.created_at > ${NOW}`);
    await q(sql`update decision_queues dq set created_at = x.first, updated_at = x.last
      from (select queue_id, min(created_at) first, max(created_at) last from decision_queue_items where company_id = ${C} group by queue_id) x
      where dq.id = x.queue_id and dq.company_id = ${C} and dq.created_at > ${NOW}`);
    await q(sql`update decision_triage_events e set created_at = coalesce(
        (select i.created_at from decision_queue_items i where i.queue_id = e.queue_id and i.source_id = e.source_id and e.action like 'queue_item.%'),
        (select dq.created_at from decision_queues dq where dq.id = e.queue_id),
        ${srcAt(sql`e.source_kind`, sql`e.source_id::text`)} + interval '1 minute', ${NOW})
      where e.company_id = ${C} and e.created_at > ${NOW}`);
    await q(sql`update activity_log a set created_at = coalesce(
        (select i.created_at from decision_queue_items i where i.queue_id::text = a.entity_id and i.source_id::text = a.details->>'sourceId' and a.action like 'decision_queue_item.%'),
        (select dq.created_at from decision_queues dq where dq.id::text = a.entity_id))
      where a.company_id = ${C} and a.action like 'decision_queue%' and a.created_at > ${NOW}`);
    // everything else (routines, keys, flags, responsibilities, preferences, finance) is seed setup
    const rest = await sql`select id from activity_log where company_id = ${C} and created_at > ${NOW} order by created_at`;
    for (const [i, r] of rest.entries()) await sql`update activity_log set created_at = ${new Date(SETUP.getTime() + 5 * M + i * 1000)} where id = ${r.id}`;
    out.setupRowsMoved = rest.length;
    const [{ c }] = await sql`select count(*)::int c from activity_log where company_id = ${C} and created_at > ${NOW}`;
    out.futureRowsLeft = c;

    const st = await sql`select status, count(*)::int n from issues where company_id = ${C} and identifier like 'LAR-%' and origin_kind is distinct from 'agent_chat' group by 1 order by 1`;
    out.statuses = Object.fromEntries(st.map((r) => [r.status, r.n]));
  });
  console.log(JSON.stringify(out));
}
