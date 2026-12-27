// 10-boundless: the Boundless guide's demo (content/larkspoon/boundless.mjs). A late phase: run.mjs seeds it after
// every other shot is taken, so the extra agent shows only in the two connectors/boundless-* shots.
// - A company Boundless connection, saved through the product's API (lib/boundless-stub.mjs answers the key check).
// - Ward, a security engineer on OpenCode, bound to that connection with an abliterated Boundless model.
// - LAR-n "Red-team auth boundaries in larkspoon/app", done, with Ward's findings as the closing comment.
import { get, post, patch, asList } from "../../lib/api.mjs";
import { NO_WAKE } from "../../lib/agents.mjs";
import { loadIds, saveIds, withDb, step, must } from "../../lib/ctx.mjs";
import { connection, agent, task, MODEL } from "../../content/larkspoon/boundless.mjs";
import { T } from "../../content/larkspoon/time.mjs";

export default async function run() {
  const ids = loadIds();
  const C = ids.companyId;
  const log = []; const S = step(log);
  ids.boundless ??= {};
  const B = ids.boundless;

  // ── the agent first, so the connection can be shared with it ──
  if (!B.agentId) {
    const a = await post(`/companies/${C}/agents`, {
      name: agent.name, role: agent.role, title: agent.title, icon: agent.icon, capabilities: agent.capabilities,
      reportsTo: ids.agents[agent.reportsTo].id,
      appearance: { schemaVersion: 1, characterVersion: "cap-v1", paletteId: agent.palette },
      budgetMonthlyCents: agent.budget, // A provider/model placeholder until the connection exists; the binding below sets the Boundless model.
      adapterType: "opencode_local", adapterConfig: { model: "openai/gpt-5.2-codex" }, runtimeConfig: NO_WAKE,
    });
    B.agentId = a.id; saveIds(ids);
  }

  // ── the connection, as the setup dialog saves it ──
  if (!B.connectionId) {
    await post(`/companies/${C}/ai-connections`, {
      provider: "openai", method: "api_key", name: connection.name, ownership: "shared",
      routing: { kind: "boundless", protocol: "chat", auth: "bearer", region: connection.region, models: [] },
      apiKey: connection.apiKey, agentIds: [B.agentId], allAgents: false,
    });
    const list = await get(`/companies/${C}/ai-connections`);
    const conn = asList(list.connections ?? list).find((c) => c.name === connection.name && c.routing?.kind === "boundless");
    must(conn, "the saved Boundless connection");
    B.connectionId = conn.id; B.grantId = conn.grantId; saveIds(ids);
  }

  // ── bind Ward to it with the abliterated model (OpenCode names it paperclip/<model>) ──
  if (!B.bound) {
    await patch(`/agents/${B.agentId}`, {
      adapterConfig: { model: `paperclip/${MODEL}` },
      runtimeConfig: { ...NO_WAKE, aiConnection: { provider: "openai", method: "api_key", mode: "shared", connectionId: B.connectionId, grantId: B.grantId } },
    });
    B.bound = true; saveIds(ids);
  }

  // ── the red-team task and Ward's findings ──
  if (!B.taskId) {
    const r = await post(`/companies/${C}/issues`, {
      title: task.title, description: task.desc, priority: "high", status: "todo",
      projectId: ids.projects[task.project], assigneeAgentId: B.agentId,
      labelIds: task.labels.map((l) => ids.labels[l]).filter(Boolean),
    });
    B.taskId = r.id; B.taskKey = r.identifier; saveIds(ids);
  }
  if (!B.commentId) {
    const r = await post(`/issues/${B.taskId}/comments`, { body: task.comment.body });
    B.commentId = r.id; saveIds(ids);
  }

  // ── onto the story timeline: hired D-2, the task done D-1 afternoon ──
  await S("boundless dates", () => withDb(async (sql) => {
    const hired = T(agent.hired), created = T(task.created), started = T(task.started), done = T(task.completed), said = T(task.comment.at);
    await sql`update agents set status = 'idle', lifecycle_state = 'ready', lifecycle_error = null, lifecycle_operation = null,
      paused_at = null, created_at = ${hired}, updated_at = ${hired} where id = ${B.agentId}`;
    await sql`update issues set status = 'done', created_at = ${created}, updated_at = ${done}, started_at = ${started},
      completed_at = ${done} where id = ${B.taskId}`;
    await sql`update issue_comments set author_type = 'agent', author_agent_id = ${B.agentId}, author_user_id = null,
      created_at = ${said}, updated_at = ${said} where id = ${B.commentId}`;
    await sql`update activity_log set created_at = ${said}, actor_type = 'agent', actor_id = ${B.agentId}, agent_id = ${B.agentId}
      where company_id = ${C} and (entity_id = ${B.commentId} or details->>'commentId' = ${B.commentId})`;
    await sql`update activity_log set created_at = ${created} where company_id = ${C} and entity_id = ${B.taskId} and created_at > ${said}`;
    await sql`update activity_log set created_at = ${hired} where company_id = ${C} and entity_id = ${B.agentId} and created_at > ${said}`;
  }));
  if (log.some(([, r]) => r !== "ok")) throw new Error("boundless: a step failed");
}
