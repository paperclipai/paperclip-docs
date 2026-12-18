/**
 * transcripts.mjs — build run-log NDJSON for legacy-mode local adapter runs.
 *
 * On-disk format (server/src/services/run-log-store.ts:378-386), one JSON object per line:
 *   {"ts":"<ISO>","stream":"stdout"|"stderr"|"system","chunk":"<text>","seq":<n>}
 * `chunk` for stdout holds the adapter's raw stdout; the UI splits it on \n and
 * feeds each line to the adapter parser chosen by agents.adapter_type:
 *   claude_local → parseClaudeStdoutLine  (Claude Code `--output-format stream-json`)
 *   codex_local  → parseCodexStdoutLine   (`codex exec --json` events)
 * Path: <instance>/data/run-logs/<companyId>/<agentId>/<runId>.ndjson
 * DB:   heartbeat_runs.log_store='local_file', log_ref='<companyId>/<agentId>/<runId>.ndjson', log_bytes=<size>
 *
 * Everything here is pure (no I/O) except writeRunLog().
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** Turn a list of {dtMs, stream?, line|obj} steps into NDJSON chunk records. */
export function toChunks(startIso, steps) {
  const t0 = Date.parse(startIso);
  let seq = 0;
  return steps.map((s) => ({
    ts: new Date(t0 + (s.dtMs ?? 0)).toISOString(),
    stream: s.stream ?? "stdout",
    chunk: (s.obj ? JSON.stringify(s.obj) : s.line) + "\n",
    seq: ++seq,
  }));
}

export const ndjson = (chunks) => chunks.map((c) => JSON.stringify(c)).join("\n") + "\n";

export function writeRunLog(runLogBase, { companyId, agentId, runId }, chunks) {
  const logRef = join(companyId, agentId, `${runId}.ndjson`);
  const abs = join(runLogBase, logRef);
  mkdirSync(dirname(abs), { recursive: true });
  const body = ndjson(chunks);
  writeFileSync(abs, body, { mode: 0o600 });
  return { logStore: "local_file", logRef, logBytes: Buffer.byteLength(body) };
}

// ── Claude Code stream-json ──────────────────────────────────────────────────
const cMsg = (role, content) => ({ type: role, message: { role, content } });

/**
 * A believable claude_local run: init → thinking → Read → Edit (with diff-like
 * tool result) → Bash test run → final text → result (usage + cost).
 */
export function claudeRunSteps({ model = "claude-opus-5-5", sessionId = "sess_7f3a", file = "server/src/routes/webhooks.ts",
  summary = "Webhook retries now back off exponentially (1s → 32s, 6 attempts) and the flaky test is fixed." } = {}) {
  return [
    { dtMs: 0, stream: "system", line: "[paperclip] Starting Claude Code in workspace ACM-12-webhook-retries" },
    { dtMs: 400, obj: { type: "system", subtype: "init", model, session_id: sessionId, cwd: "/workspace/acme-website", tools: ["Read", "Edit", "Bash", "Grep"] } },
    { dtMs: 3200, obj: cMsg("assistant", [{ type: "thinking", thinking: "The retry loop uses a fixed 2s delay. The issue asks for exponential backoff capped at 32s, and the integration test times out because it waits for the full fixed schedule. I'll read the handler first, then change the delay function and make the test use fake timers." }]) },
    { dtMs: 3900, obj: cMsg("assistant", [{ type: "text", text: "I'll start by reading the webhook delivery handler to see how retries are scheduled." }, { type: "tool_use", id: "toolu_01Read", name: "Read", input: { file_path: `/workspace/acme-website/${file}` } }]) },
    { dtMs: 4300, obj: cMsg("user", [{ type: "tool_result", tool_use_id: "toolu_01Read", content: "  41\tconst RETRY_DELAY_MS = 2000;\n  42\tconst MAX_ATTEMPTS = 6;\n  ...\n  88\t    await sleep(RETRY_DELAY_MS);" }]) },
    { dtMs: 9100, obj: cMsg("assistant", [{ type: "tool_use", id: "toolu_02Edit", name: "Edit", input: { file_path: `/workspace/acme-website/${file}`, old_string: "    await sleep(RETRY_DELAY_MS);", new_string: "    await sleep(Math.min(1000 * 2 ** (attempt - 1), 32_000));" } }]) },
    { dtMs: 9400, obj: cMsg("user", [{ type: "tool_result", tool_use_id: "toolu_02Edit", content: `The file ${file} has been updated.\n@@ -85,7 +85,7 @@\n       if (res.ok) return;\n-    await sleep(RETRY_DELAY_MS);\n+    await sleep(Math.min(1000 * 2 ** (attempt - 1), 32_000));\n   }` }]) },
    { dtMs: 15200, obj: cMsg("assistant", [{ type: "tool_use", id: "toolu_03Bash", name: "Bash", input: { command: "pnpm vitest run server/src/__tests__/webhooks.test.ts", description: "Run webhook tests" } }]) },
    { dtMs: 41800, obj: cMsg("user", [{ type: "tool_result", tool_use_id: "toolu_03Bash", content: " ✓ server/src/__tests__/webhooks.test.ts (9 tests) 412ms\n\n Test Files  1 passed (1)\n      Tests  9 passed (9)" }]) },
    { dtMs: 44000, obj: cMsg("assistant", [{ type: "text", text: summary }]) },
    { dtMs: 44300, obj: { type: "result", subtype: "success", is_error: false, result: summary, total_cost_usd: 0.4127, usage: { input_tokens: 48210, output_tokens: 3120, cache_read_input_tokens: 182400 } } },
  ];
}

// ── Codex exec --json ────────────────────────────────────────────────────────
export function codexRunSteps({ model = "gpt-6.1-sol", threadId = "thr_0c19", file = "ui/src/pages/Pricing.tsx" } = {}) {
  return [
    { dtMs: 0, stream: "system", line: "[paperclip] Starting Codex in workspace ACM-17-pricing-toggle" },
    { dtMs: 300, obj: { type: "thread.started", thread_id: threadId, model } },
    { dtMs: 500, obj: { type: "turn.started" } },
    { dtMs: 2600, obj: { type: "item.completed", item: { id: "it_1", type: "reasoning", text: "**Locating the billing toggle**\n\nThe monthly/annual switch lives in Pricing.tsx; annual prices are computed inline. I should extract a helper so the 20% discount is defined once." } } },
    { dtMs: 3000, obj: { type: "item.started", item: { id: "it_2", type: "command_execution", command: `rg -n "annual" ${file}`, status: "in_progress" } } },
    { dtMs: 3400, obj: { type: "item.completed", item: { id: "it_2", type: "command_execution", command: `rg -n "annual" ${file}`, aggregated_output: "42:  const annual = monthly * 12 * 0.8;\n77:      <Toggle label=\"Billed annually\" />", exit_code: 0, status: "completed" } } },
    { dtMs: 9800, obj: { type: "item.completed", item: { id: "it_3", type: "file_change", changes: [{ path: file, kind: "update" }, { path: "ui/src/lib/pricing.ts", kind: "add" }], status: "completed" } } },
    { dtMs: 10100, obj: { type: "item.started", item: { id: "it_4", type: "command_execution", command: "pnpm --filter ui test -- pricing", status: "in_progress" } } },
    { dtMs: 27400, obj: { type: "item.completed", item: { id: "it_4", type: "command_execution", command: "pnpm --filter ui test -- pricing", aggregated_output: "✓ src/lib/pricing.test.ts (4 tests)", exit_code: 0, status: "completed" } } },
    { dtMs: 28900, obj: { type: "item.completed", item: { id: "it_5", type: "agent_message", text: "Extracted `annualPrice()` into ui/src/lib/pricing.ts and wired the toggle to it; the 20% discount is now defined once and covered by 4 tests." } } },
    { dtMs: 29000, obj: { type: "turn.completed", usage: { input_tokens: 31840, cached_input_tokens: 120500, output_tokens: 2210 } } },
  ];
}

// ── Paperclip Runner (PRP envelope) — the only legacy-log format that yields task-chat diffs ──
const prp = (eventType, payload) => ({ type: "paperclip.prp.event", event: { eventType, payload } });
/** Unified-diff text per file; parser marks each line by change.kind (add/delete/update). */
export function runnerRunSteps({ model = "gpt-6.1-sol", file = "server/src/routes/webhooks.ts" } = {}) {
  const diff = "@@ -85,7 +85,7 @@\n       if (res.ok) return;\n-    await sleep(RETRY_DELAY_MS);\n+    await sleep(Math.min(1000 * 2 ** (attempt - 1), 32_000));\n   }";
  return [
    { dtMs: 0, obj: prp("session.started", { model, sessionId: "sess_r1" }) },
    { dtMs: 200, obj: prp("turn.started", {}) },
    { dtMs: 1800, obj: prp("item.completed", { item: { id: "r1", type: "reasoning", summary: ["Retry delay is fixed; switch to capped exponential backoff."], text: "Retry delay is fixed; switch to capped exponential backoff." } }) },
    { dtMs: 2500, obj: prp("item.started", { item: { id: "fc1", type: "fileChange", changes: [{ path: file, kind: "update" }] } }) },
    { dtMs: 3100, obj: prp("item.completed", { item: { id: "fc1", type: "fileChange", status: "completed", changes: [{ path: file, kind: "update", diff }, { path: "server/src/lib/backoff.ts", kind: "add", diff: "export function backoffMs(attempt: number) {\n  return Math.min(1000 * 2 ** (attempt - 1), 32_000);\n}" }] } }) },
    { dtMs: 3600, obj: prp("item.completed", { item: { id: "m1", type: "agentMessage", text: "Switched the retry delay to capped exponential backoff." } }) },
    { dtMs: 3700, obj: prp("turn.completed", {}) },
  ];
}
