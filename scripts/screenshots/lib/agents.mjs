/**
 * agents.mjs — create real-adapter agents that can never wake, and make them look healthy.
 *
 * Wake guard (code-checked, server/src/services/heartbeat-policy.ts:20-32):
 *   runtimeConfig.heartbeat = { enabled:false, wakeOnDemand:false }
 *   → assignment/comment/automation wakes are recorded as skipped
 *     ("heartbeat.wakeOnDemand.disabled", routes/issues.ts:1531) and no run is created.
 *
 * Verification hazard: new local-adapter agents enter lifecycle "verifying"; the
 * lifecycle worker (NOT gated by HEARTBEAT_SCHEDULER_ENABLED, app.ts:687) runs the
 * adapter's environment test incl. a login/hello probe through the real CLI
 * (services/agent-harness-verification.ts; claude: adapters/claude-local/src/server/acp.ts:844).
 * env.mjs puts exit-127 stubs on PATH, so the probe fails instead of launching
 * anything; markReady() then clears the failure so no "verification failed" banner shows.
 */
import { post } from "./api.mjs";
import { openDb } from "./env.mjs";

export const NO_WAKE = { heartbeat: { enabled: false, wakeOnDemand: false } };

/** Adapter mix with current models (B.md §3). */
export const ADAPTERS = {
  claude_local: (model = "claude-opus-5-5") => ({ adapterType: "claude_local", adapterConfig: { model } }),
  codex_local: (model = "gpt-6.1-sol") => ({ adapterType: "codex_local", adapterConfig: { model } }),
  gemini_local: (model = "auto") => ({ adapterType: "gemini_local", adapterConfig: { model } }),
  opencode_local: (model = "openai/gpt-5.2-codex") => ({ adapterType: "opencode_local", adapterConfig: { model } }),
  cursor: (model = "auto") => ({ adapterType: "cursor", adapterConfig: { model } }),
  hermes_local: (model = "auto") => ({ adapterType: "hermes_local", adapterConfig: { model } }),
};

export async function createAgent(companyId, { name, role, title, adapter = "claude_local", model, reportsTo = null, icon, capabilities, budgetMonthlyCents }) {
  const a = ADAPTERS[adapter](model);
  return post(`/companies/${companyId}/agents`, {
    name, role, title, reportsTo, icon, capabilities, budgetMonthlyCents,
    ...a,
    runtimeConfig: NO_WAKE,
  });
}

/**
 * Force every non-terminated agent of the company to a healthy idle/ready state.
 * Run AFTER all agents exist and after a short pause so the lifecycle worker has
 * finished (and failed) its probe; re-run after any adapter/config PATCH, since
 * execution changes re-enter "verifying" (modules/agent-lifecycle/adapters/configuration.ts:67).
 */
export async function markReady(companyId) {
  const sql = openDb();
  try {
    return await sql`
      update agents set status = 'idle', lifecycle_state = 'ready', lifecycle_error = null,
        lifecycle_operation = null, paused_at = null
      where company_id = ${companyId} and status <> 'terminated'
        -- never undo a pause the product made (budget hard stop, board pause)
        and pause_reason is null and lifecycle_state not in ('pausing', 'paused')
        and (lifecycle_state <> 'ready' or lifecycle_error is not null)
      returning id, name`;
  } finally { await sql.end(); }
}

/** Evidence for item 2: wakeups recorded vs runs created. */
export async function wakeEvidence(companyId) {
  const sql = openDb();
  try {
    const wakes = await sql`select status, reason, count(*)::int n from agent_wakeup_requests where company_id = ${companyId} group by 1,2 order by 3 desc`;
    const runs = await sql`select count(*)::int n from heartbeat_runs where company_id = ${companyId}`;
    const agents = await sql`select name, adapter_type, status, lifecycle_state, lifecycle_error from agents where company_id = ${companyId} order by name`;
    return { wakes, runs: runs[0].n, agents };
  } finally { await sql.end(); }
}
