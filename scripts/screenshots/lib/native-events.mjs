/**
 * native-events.mjs — transcripts for NATIVE runs (what claude_local / codex_local / opencode_local agents
 * may produce: they are stored as adapter_type 'paperclip_runner', provider acpx/claude | codex | opencode).
 *
 * Storage: heartbeat_runs.runtime_mode='native', next_event_seq > max(seq); one heartbeat_run_events row per event:
 *   (company_id, run_id, agent_id, seq, event_type, stream='system', level='info',
 *    payload={prpEvent:<envelope>}, source_instance_id, source_event_id, source_seq, protocol_schema_version=1, created_at)
 * Envelope (ui/src/components/transcript/native-run-events.ts; fixtures
 *   packages/paperclip-runner/protocol/fixtures/provider-boundary/local-integrity.json):
 *   {schema:"paperclip.prp.event.v1", schemaVersion:1, sourceEventId, sourceSeq, sourceInstanceId, sourceKind:"runner",
 *    runId, normalizedSessionId, turnId, itemId?, eventType, priority, emittedAt, payload}
 * envelope.runId MUST equal the row's run_id and envelope.eventType the row's event_type, else item events are dropped.
 */

/** Event specs → envelopes. step = {dtMs, type, itemId?, payload} */
export function envelopes({ runId, startedAt, steps, instance = "runner-local-1", session = "session-1", turnId = "turn-1" }) {
  const t0 = startedAt.getTime();
  return steps.map((s, i) => ({
    seq: i + 1,
    eventType: s.type,
    createdAt: new Date(t0 + (s.dtMs ?? i * 1000)),
    envelope: {
      schema: "paperclip.prp.event.v1", schemaVersion: 1, sourceEventId: `${runId}:${i + 1}`, sourceSeq: i + 1,
      sourceInstanceId: instance, sourceKind: "runner", runId, normalizedSessionId: session, turnId,
      ...(s.itemId ? { itemId: s.itemId } : {}), eventType: s.type, priority: s.priority ?? 1,
      emittedAt: new Date(t0 + (s.dtMs ?? i * 1000)).toISOString(), payload: s.payload,
    },
  }));
}

const tool = (id, status, f) => ({ schema: "paperclip.tool.execution.v1", executionId: id, status, durationMs: null, exitCode: null,
  output: null, outputBytes: 0, outputTruncated: false, outputDigest: null, target: null, ...f });

/**
 * A believable coding run: reasoning → progress message → Read → Edit (diff) → Bash tests → change-set card → usage → final.
 * opts.live=true stops after the test command is started (no final/terminal) for a "running" run.
 */
export function codingRunSteps({ provider = "claude", model = "claude-sonnet-5-5", file = "server/src/routes/webhooks.ts", live = false,
  reasoning = "The retry loop sleeps a fixed 2s between attempts. The task asks for capped exponential backoff; the integration test times out because it waits for the whole fixed schedule. Read the handler, change the delay, then make the test use fake timers.",
  progress = "Reading the webhook delivery handler to see how retries are scheduled.",
  final = "Webhook retries now back off exponentially (1s → 32s, 6 attempts). The flaky integration test uses fake timers and passes in 0.4s.",
  costUsd = 0.41, tokens = { in: 48210, out: 3120, cached: 182400 } } = {}) {
  const diff = "@@ -82,9 +82,10 @@ export async function deliver(hook: Webhook, body: string) {\n   for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {\n     const res = await post(hook.url, body);\n     if (res.ok) return;\n-    await sleep(RETRY_DELAY_MS);\n+    const delay = Math.min(1000 * 2 ** (attempt - 1), 32_000);\n+    await sleep(delay);\n   }\n-  throw new DeliveryError(hook.id);\n+  throw new DeliveryError(hook.id, MAX_ATTEMPTS);\n }\n";
  const testDiff = "@@ -12,6 +12,7 @@ describe(\"webhook delivery\", () => {\n+  beforeEach(() => vi.useFakeTimers());\n   it(\"retries with backoff\", async () => {\n";
  const change = [{ path: file, operation: "modify", previousPath: null, additions: 3, deletions: 2, diff, diffTruncated: false }];
  const steps = [
    { dtMs: 1200, type: "item.completed", itemId: "reasoning-1", payload: { provider, itemId: "reasoning-1", kind: "reasoning", status: "completed", channel: "detail", providerPhase: "reasoning", text: reasoning } },
    { dtMs: 2400, type: "item.completed", itemId: "msg-1", payload: { provider, itemId: "msg-1", kind: "agentMessage", status: "completed", channel: "progress", providerPhase: "commentary", text: progress } },
    { dtMs: 2600, type: "tool.execution.started", payload: tool("exec-read", "running", { transport: "process", operation: "read", name: `cat ${file}`, target: file, subject: `cat ${file}` }) },
    { dtMs: 2900, type: "tool.execution.completed", payload: tool("exec-read", "completed", { transport: "process", operation: "read", name: `cat ${file}`, target: file, subject: `cat ${file}`, exitCode: 0, durationMs: 31, output: "const RETRY_DELAY_MS = 2000;\nconst MAX_ATTEMPTS = 6;", outputBytes: 52 }) },
    { dtMs: 9100, type: "tool.execution.started", payload: tool("exec-edit", "running", { transport: "builtin", operation: "edit", name: "Edit", fileChanges: change }) },
    { dtMs: 9400, type: "tool.execution.completed", payload: tool("exec-edit", "completed", { transport: "builtin", operation: "edit", name: "Edit", durationMs: 40, output: "", fileChanges: change }) },
    { dtMs: 15200, type: "tool.execution.started", payload: tool("exec-test", "running", { transport: "builtin", operation: "execute", name: "Bash", subject: "pnpm vitest run server/src/__tests__/webhooks.test.ts", description: "Run the webhook tests" }) },
  ];
  if (live) return steps;
  steps.push(
    { dtMs: 41800, type: "tool.execution.completed", payload: tool("exec-test", "completed", { transport: "builtin", operation: "execute", name: "Bash", subject: "pnpm vitest run server/src/__tests__/webhooks.test.ts", description: "Run the webhook tests", exitCode: 0, durationMs: 26_400, output: " ✓ server/src/__tests__/webhooks.test.ts (9 tests) 412ms\n\n Test Files  1 passed (1)\n      Tests  9 passed (9)", outputBytes: 96 }) },
    { dtMs: 42500, type: "workspace.change.updated", priority: 1, payload: { schema: "paperclip.workspace.diff.v1", changeSetId: "turn-1:workspace", revision: 1, source: "harness_reported", complete: true,
      files: [{ ...change[0], binary: false }, { path: "server/src/__tests__/webhooks.test.ts", operation: "modify", previousPath: null, additions: 1, deletions: 0, binary: false, diff: testDiff }],
      totals: { files: 2, additions: 4, deletions: 2 }, patchArtifactRef: null } },
    { dtMs: 43800, type: "usage.reported", priority: 0, payload: { provider, model, cumulative: { inputTokens: tokens.in, outputTokens: tokens.out, cacheReadTokens: tokens.cached, cacheWriteTokens: 0, activeSeconds: 44, requests: 6, providerCostUsd: costUsd },
      runDeltaAvailable: true, runDelta: { inputTokens: tokens.in, outputTokens: tokens.out, cacheReadTokens: tokens.cached, cacheWriteTokens: 0, activeSeconds: 44, requests: 6, providerCostUsd: costUsd } } },
    { dtMs: 44000, type: "item.completed", itemId: "msg-final", payload: { provider, itemId: "msg-final", kind: "agentMessage", status: "completed", channel: "final", providerPhase: "final_answer", text: final } },
    { dtMs: 44200, type: "turn.completed", priority: 0, payload: { provider, providerTurnId: "pt-1", status: "completed", error: null } },
    { dtMs: 44300, type: "run.terminal", priority: 0, payload: { schema: "paperclip.prp.terminal.v1", turnTerminalState: "completed", runTerminalState: "succeeded", reportedWorkDisposition: "done" } },
  );
  return steps;
}

export async function insertEvents(sql, { companyId, agentId, runId, events }) {
  for (const e of events) {
    await sql`insert into heartbeat_run_events (company_id, run_id, agent_id, seq, event_type, stream, level, payload,
        source_instance_id, source_event_id, source_seq, protocol_schema_version, created_at)
      values (${companyId}, ${runId}, ${agentId}, ${e.seq}, ${e.eventType}, 'system', 'info', ${sql.json({ prpEvent: e.envelope })},
        ${e.envelope.sourceInstanceId}, ${e.envelope.sourceEventId}, ${e.seq}, 1, ${e.createdAt})`;
  }
  const max = events.length ? events[events.length - 1].seq : 0;
  await sql`update heartbeat_runs set next_event_seq = ${max + 1}, last_output_seq = ${max} where id = ${runId}`;
}

/** Write the exported-style log for native runs that have events but no log (run page reads only the log). */
export async function backfillNativeLogs(sql, companyId, runLogBase, writeRunLog) {
  const runs = await sql`select id, agent_id from heartbeat_runs where company_id = ${companyId} and runtime_mode = 'native' and log_ref is null`;
  for (const r of runs) {
    const ev = await sql`select seq, created_at, payload from heartbeat_run_events where run_id = ${r.id} order by seq`;
    const log = writeRunLog(runLogBase, { companyId, agentId: r.agent_id, runId: r.id }, ev.map((e) => ({ ts: e.created_at.toISOString(), stream: "stdout",
      chunk: JSON.stringify({ type: "paperclip.prp.event", event: e.payload.prpEvent }) + "\n", seq: Number(e.seq) })));
    await sql`update heartbeat_runs set log_store = ${log.logStore}, log_ref = ${log.logRef}, log_bytes = ${log.logBytes} where id = ${r.id}`;
  }
  return runs.length;
}
