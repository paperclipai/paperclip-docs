/**
 * beats.mjs — turn a content beat (think/say/cmd/out/final/edit or a steps list) into
 *   - native PRP steps (paperclip_runner agents; task chat + run page), or
 *   - legacy stdout lines for gemini_local / cursor (Claude-style content parts) and grok_local (thought/text/end).
 * Tool steps emit only a "completed" event for finished work (an earlier build showed started+completed shown twice on the run page);
 * the live tail keeps a "started" event so the card shows as running.
 */
const tool = (id, status, f) => ({ schema: "paperclip.tool.execution.v1", executionId: id, status, durationMs: null, exitCode: null,
  output: null, outputBytes: 0, outputTruncated: false, outputDigest: null, target: null, ...f });

/** Normalize a beat into a list of ops: ["think", t] ["say", t] ["read", file, out] ["bash", cmd, out, exit] ["edit", file, add, del, diff] ["bashLive", cmd, out] ["final", t] */
export function beatOps(beat, { live = false } = {}) {
  if (!beat) return [["say", "Working on it."]];
  const ops = [];
  if (beat.think) ops.push(["think", beat.think]);
  if (beat.say) ops.push(["say", beat.say]);
  if (beat.steps) ops.push(...beat.steps);
  else {
    if (beat.cmd) ops.push(["bash", beat.cmd, beat.out ?? "", 0]);
    if (beat.edit) ops.push(["edit", beat.edit.file, beat.edit.add, beat.edit.del, beat.edit.diff]);
  }
  if (!live && beat.final) ops.push(["final", beat.final]);
  return ops;
}

/** Native PRP steps (dtMs spread over the run duration). */
export function nativeSteps(ops, { provider, model, durationMs, costUsd, tokens, status = "succeeded", failure = null }) {
  const steps = []; const n = ops.length + 3; let i = 0;
  const dt = () => Math.round(((++i) / n) * Math.max(durationMs, 60_000));
  // The run page draws one card per tool event, so a finished call gets its "completed" event only.
  const pair = (id, base, done) => {
    steps.push({ dtMs: dt(), type: "tool.execution.completed", payload: tool(id, "completed", { ...base, ...done }) });
  };
  const changes = [];
  ops.forEach((op, k) => {
    const id = `exec-${k}`;
    if (op[0] === "think") steps.push({ dtMs: dt(), type: "item.completed", itemId: `r${k}`, payload: { provider, itemId: `r${k}`, kind: "reasoning", status: "completed", channel: "detail", providerPhase: "reasoning", text: op[1] } });
    else if (op[0] === "say") steps.push({ dtMs: dt(), type: "item.completed", itemId: `m${k}`, payload: { provider, itemId: `m${k}`, kind: "agentMessage", status: "completed", channel: "progress", providerPhase: "commentary", text: op[1] } });
    else if (op[0] === "final") steps.push({ dtMs: dt(), type: "item.completed", itemId: "msg-final", payload: { provider, itemId: "msg-final", kind: "agentMessage", status: "completed", channel: "final", providerPhase: "final_answer", text: op[1] } });
    else if (op[0] === "read") pair(id, { transport: "builtin", operation: "read", name: "Read", target: op[1], subject: op[1] }, { exitCode: 0, durationMs: 30, output: op[2], outputBytes: op[2].length });
    else if (op[0] === "bash") pair(id, { transport: "builtin", operation: "execute", name: "Bash", subject: op[1] }, { exitCode: op[3] ?? 0, durationMs: 4000, output: op[2], outputBytes: op[2].length });
    else if (op[0] === "bashLive") {
      steps.push({ dtMs: dt(), type: "tool.execution.started", payload: tool(id, "running", { transport: "builtin", operation: "execute", name: "Bash", subject: op[1] }) });
      steps.push({ dtMs: dt(), type: "tool.execution.output", payload: { executionId: id, stream: "stdout", text: op[2] + "\n" } });
    } else if (op[0] === "edit") {
      const ch = { path: op[1], operation: op[3] === 0 && /^@@ -0,0/.test(op[4]) ? "add" : "modify", previousPath: null, additions: op[2], deletions: op[3], diff: op[4], diffTruncated: false };
      changes.push(ch);
      pair(id, { transport: "builtin", operation: "edit", name: "Edit", target: op[1], subject: op[1] }, { durationMs: 40, output: "", fileChanges: [ch] });
    }
  });
  if (status === "running") return steps;
  if (changes.length) steps.push({ dtMs: dt(), type: "workspace.change.updated", priority: 1, payload: { schema: "paperclip.workspace.diff.v1", changeSetId: "turn-1:workspace", revision: 1, source: "harness_reported", complete: true,
    files: changes.map((c) => ({ ...c, binary: false })), totals: { files: changes.length, additions: changes.reduce((a, c) => a + c.additions, 0), deletions: changes.reduce((a, c) => a + c.deletions, 0) }, patchArtifactRef: null } });
  const secs = Math.round(durationMs / 1000);
  steps.push({ dtMs: Math.max(durationMs - 2000, dt()), type: "usage.reported", priority: 0, payload: { provider, model, cumulative: { inputTokens: tokens.in, outputTokens: tokens.out, cacheReadTokens: tokens.cached, cacheWriteTokens: 0, activeSeconds: secs, requests: 4 + ops.length, providerCostUsd: costUsd },
    runDeltaAvailable: true, runDelta: { inputTokens: tokens.in, outputTokens: tokens.out, cacheReadTokens: tokens.cached, cacheWriteTokens: 0, activeSeconds: secs, requests: 4 + ops.length, providerCostUsd: costUsd } } });
  const ok = status === "succeeded";
  steps.push({ dtMs: durationMs - 500, type: "turn.completed", priority: 0, payload: { provider, providerTurnId: "pt-1", status: ok ? "completed" : "failed", error: ok ? null : { message: failure?.message ?? "Run failed" } } });
  steps.push({ dtMs: durationMs, type: "run.terminal", priority: 0, payload: { schema: "paperclip.prp.terminal.v1", turnTerminalState: ok ? "completed" : "failed", runTerminalState: status === "cancelled" ? "cancelled" : ok ? "succeeded" : "failed", reportedWorkDisposition: ok ? "done" : null } });
  return steps;
}

/** Legacy stdout steps ({dtMs, obj|line, stream?}) for gemini_local / cursor (Claude-like parts) and grok_local. */
export function legacySteps(ops, { adapterType, model, durationMs, costUsd, tokens, status = "succeeded", failure = null }) {
  const out = []; let i = 0; const n = ops.length + 2;
  const dt = () => Math.round(((++i) / n) * Math.max(durationMs, 60_000));
  if (adapterType === "grok_local") {
    for (const op of ops) {
      if (op[0] === "think") out.push({ dtMs: dt(), obj: { type: "thought", data: op[1] } });
      else if (op[0] === "say" || op[0] === "final") out.push({ dtMs: dt(), obj: { type: "text", data: op[1] + "\n\n" } });
      else if (op[0] === "bash" || op[0] === "read") out.push({ dtMs: dt(), obj: { type: "text", data: `\`$ ${op[1]}\`\n\n\`\`\`\n${op[2]}\n\`\`\`\n\n` } });
    }
    if (status !== "succeeded") out.push({ dtMs: dt(), obj: { type: "error", data: failure?.message ?? "Run failed" } });
    out.push({ dtMs: durationMs, obj: { type: "end", stopReason: status === "succeeded" ? "end_turn" : "error", sessionId: "grok-sess" } });
    return out;
  }
  const a = (content) => ({ type: "assistant", message: { role: "assistant", content } });
  const u = (content) => ({ type: "user", message: { role: "user", content } });
  out.push({ dtMs: 200, obj: { type: "system", subtype: "init", model, session_id: "sess-1" } });
  ops.forEach((op, k) => {
    if (op[0] === "think") out.push({ dtMs: dt(), obj: a([{ type: "thinking", text: op[1] }]) });
    else if (op[0] === "say" || op[0] === "final") out.push({ dtMs: dt(), obj: a([{ type: "text", text: op[1] }]) });
    else if (op[0] === "bash" || op[0] === "read" || op[0] === "edit") {
      const name = op[0] === "bash" ? "run_shell_command" : op[0] === "read" ? "read_file" : "replace";
      const input = op[0] === "bash" ? { command: op[1] } : { file_path: op[1] };
      out.push({ dtMs: dt(), obj: a([{ type: "tool_call", id: `t${k}`, name, input }]) });
      out.push({ dtMs: dt(), obj: u([{ type: "tool_result", tool_use_id: `t${k}`, output: op[0] === "edit" ? op[4] : op[2] }]) });
    }
  });
  if (status === "failed") out.push({ dtMs: durationMs, obj: { type: "result", status: "error", subtype: "error", is_error: true, error: failure?.message ?? "Run failed" } });
  else out.push({ dtMs: durationMs, obj: { type: "result", status: "success", subtype: "success", is_error: false, total_cost_usd: costUsd, stats: { input_tokens: tokens.in, output_tokens: tokens.out, cached: tokens.cached }, usage: { input_tokens: tokens.in, output_tokens: tokens.out, cache_read_input_tokens: tokens.cached } } });
  return out;
}
