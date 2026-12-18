// 01-org: company + logo, Nora + 3 humans, 12 agents (NO_WAKE, palettes), projects, goals, labels, 40 tasks.
// Mechanics only; all content comes from ../content/*.mjs. Writes runtime/ids-<home>.json.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { post, patch, get, put } from "../../lib/api.mjs";
import { NO_WAKE } from "../../lib/agents.mjs";
import { loadIds, saveIds, withDb, upload, ASSETS } from "../../lib/ctx.mjs";
import { company, humans, agents, projects, goals, labels } from "../../content/larkspoon/company.mjs";
import { tasks } from "../../content/larkspoon/tasks.mjs";
import { T } from "../../content/larkspoon/time.mjs";

export default async function run() {
  const ids = loadIds();
  if (!ids.companyId) {
    const c = await post("/companies", { name: company.name, description: company.description, budgetMonthlyCents: company.budgetMonthlyCents });
    ids.companyId = c.id; ids.prefix = c.issuePrefix; saveIds(ids);
    console.log("company", c.id, c.issuePrefix);
  }
  const C = ids.companyId;

  // Instance flags the shot list needs (enableResponsibilities stays off; 03 and the Responsibilities shot toggle it).
  await patch(`/instance/settings/experimental`, { enableBuiltInAgents: true, enableSummaries: true, enableStatusCards: true, enableDecisions: true,
    enableEnvironments: true, enableIsolatedWorkspaces: true, enableResponsibilities: false });
  if (!ids.summarizerProvisioned) {
    await post(`/companies/${C}/built-in-agents/summarizer/provision`, { adapterType: "claude_local", adapterConfig: { model: "claude-haiku-5-5" } }).catch((e) => console.log("summarizer", e.message.slice(0, 200)));
    ids.summarizerProvisioned = true; saveIds(ids);
  }

  // Logo
  if (!ids.logoAssetId) {
    const a = await upload(`/companies/${C}/logo`, company.logo, "image/png");
    await patch(`/companies/${C}`, { logoAssetId: a.assetId });
    ids.logoAssetId = a.assetId; saveIds(ids);
  }

  // Humans: avatars as company image assets; Nora via profile PATCH; others by SQL (no REST path for extra users).
  ids.users ??= {};
  for (const [k, h] of Object.entries(humans)) {
    if (ids.users[k]) continue;
    const a = await upload(`/companies/${C}/assets/images`, h.avatar, "image/png", undefined, { namespace: "avatars" }).catch((e) => { console.log("avatar upload", e.message); return null; });
    const image = a ? (a.contentPath ?? `/api/assets/${a.assetId ?? a.id}/content`) : null;
    if (k === "nora") {
      await patch(`/auth/profile`, { name: h.name, ...(image ? { image } : {}) });
    } else {
      await withDb(async (sql) => {
        await sql`insert into "user" (id, name, email, email_verified, image, created_at, updated_at)
          values (${h.id}, ${h.name}, ${h.email}, true, ${image}, ${T("D-20 08:00")}, ${T("D-20 08:00")}) on conflict (id) do update set name = excluded.name, image = excluded.image`;
        await sql`insert into company_memberships (company_id, principal_type, principal_id, status, membership_role, created_at, updated_at)
          values (${C}, 'user', ${h.id}, 'active', ${h.role}, ${T("D-20 08:30")}, ${T("D-20 08:30")}) on conflict do nothing`;
      });
    }
    ids.users[k] = { id: h.id, image };
    saveIds(ids);
  }

  // Agents (managers first so reportsTo resolves)
  ids.agents ??= {};
  for (const [k, s] of Object.entries(agents)) {
    if (ids.agents[k]) continue;
    const a = await post(`/companies/${C}/agents`, {
      name: s.name, role: s.role, title: s.title, icon: s.icon, capabilities: s.capabilities,
      reportsTo: s.reportsTo ? ids.agents[s.reportsTo].id : null,
      appearance: { schemaVersion: 1, characterVersion: "cap-v1", paletteId: s.palette },
      budgetMonthlyCents: s.budget * 1, adapterType: s.adapter, adapterConfig: { model: s.model }, runtimeConfig: NO_WAKE,
    });
    ids.agents[k] = { id: a.id, adapterType: a.adapterType, model: s.model, name: a.name, status: a.status };
    console.log("agent", s.name, a.adapterType, a.status, a.adapterConfig?.provider ?? "");
    saveIds(ids);
  }

  // Goals (parents first)
  ids.goals ??= {};
  for (const [k, g] of Object.entries(goals)) {
    if (ids.goals[k]) continue;
    const r = await post(`/companies/${C}/goals`, { title: g.title, ...(g.description ? { description: g.description } : {}), level: g.level, status: g.status, parentId: g.parent ? ids.goals[g.parent] : null, ownerAgentId: ids.agents[g.owner].id });
    ids.goals[k] = r.id; saveIds(ids);
  }

  // Projects (no repo workspaces: a repoUrl would make the server reach GitHub)
  ids.projects ??= {};
  for (const [k, p] of Object.entries(projects)) {
    if (ids.projects[k]) continue;
    const target = p.target != null ? T(`D+${p.target} 10:00`).toISOString().slice(0, 10) : null;
    const r = await post(`/companies/${C}/projects`, { name: p.name, status: p.status, leadAgentId: ids.agents[p.lead].id, targetDate: target, color: p.color, icon: p.icon,
      goalIds: [p.goal, ...(p.alsoGoals ?? [])].map((g) => ids.goals[g]), description: p.summary });
    ids.projects[k] = r.id; saveIds(ids);
  }

  // Labels
  ids.labels ??= {};
  for (const [name, color] of Object.entries(labels)) {
    if (ids.labels[name]) continue;
    const r = await post(`/companies/${C}/labels`, { name, color });
    ids.labels[name] = r.id; saveIds(ids);
  }

  // Tasks, in number order. Created todo/backlog (or blocked with blockers); final statuses are set in 02 by SQL.
  ids.tasks ??= {};
  for (const t of tasks) {
    if (ids.tasks[t.key]) continue;
    const body = {
      title: t.title, description: t.desc, priority: t.pri, projectId: ids.projects[t.project],
      goalId: t.goal ? ids.goals[t.goal] : null,
      status: t.status === "backlog" ? "backlog" : t.status === "blocked" ? "blocked" : "todo",
      assigneeAgentId: t.assignee ? ids.agents[t.assignee].id : null,
      parentId: t.parent ? ids.tasks[t.parent].id : null,
      labelIds: (t.labels ?? []).map((l) => ids.labels[l]),
      ...(t.blockedBy ? { blockedByIssueIds: t.blockedBy.map((b) => ids.tasks[b].id) } : {}),
      ...(t.workMode ? { workMode: t.workMode } : {}),
    };
    let r;
    try { r = await post(`/companies/${C}/issues`, body); }
    catch (e) { console.log("retry", t.key, e.message.slice(0, 200)); delete body.workMode; r = await post(`/companies/${C}/issues`, body); }
    if (r.identifier !== t.key) console.log("KEY MISMATCH", t.key, r.identifier);
    ids.tasks[t.key] = { id: r.id, identifier: r.identifier };
    saveIds(ids);
  }
  console.log("tasks", Object.keys(ids.tasks).length, "agents", Object.keys(ids.agents).length);
}
