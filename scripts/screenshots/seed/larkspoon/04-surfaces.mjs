// 04-surfaces: skills, secrets + definitions + proposals, SSH environment, project and execution workspaces
// (with a running service), plugins + wiki folder,
// invites, project budget. Waits for the budget worker so Felix's hard stop and Pip's warning exist.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import http from "node:http";
import { createHash } from "node:crypto";
import { get, post, patch, put, asList } from "../../lib/api.mjs";
import { BASE_URL, HOME, mintAgentJwt } from "../../lib/env.mjs";
import { loadIds, saveIds, withDb, step, must } from "../../lib/ctx.mjs";
import { projects } from "../../content/larkspoon/company.mjs";
import * as S from "../../content/larkspoon/surfaces.mjs";
import { T, NOW, M } from "../../content/larkspoon/time.mjs";

/** Local checkouts the workspaces point at (masked to ~/larkspoon/... at capture). */
export const REPOS = resolve(HOME, "repos");

function gitCheckout(dir, files) {
  if (existsSync(resolve(dir, ".git"))) return dir;
  mkdirSync(dir, { recursive: true });
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(dirname(resolve(dir, f)), { recursive: true });
    writeFileSync(resolve(dir, f), body);
  }
  const git = (...a) => execFileSync("git", a, { cwd: dir, stdio: "ignore" });
  git("init", "-q", "-b", "main");
  git("add", "-A");
  git("-c", "user.email=dev@larkspoon.example", "-c", "user.name=Larkspoon", "commit", "-q", "-m", "Initial commit");
  return dir;
}

/** The server health-probes running services; answer on their ports for the life of this process (unref'd). */
const responders = new Map();
export function serviceResponder(port) {
  if (responders.has(port)) return;
  const srv = http.createServer((_req, res) => { res.writeHead(200, { "content-type": "text/html" }); res.end("<!doctype html><title>Larkspoon</title>ok"); });
  srv.on("error", () => {});
  srv.listen(port, "127.0.0.1", () => srv.unref());
  responders.set(port, srv);
}

async function agentKey(agentId, name) {
  const r = await post(`/agents/${agentId}/keys`, { name });
  return must(r?.token ?? r?.key, `api key for ${agentId}`);
}

async function asAgent(method, path, body, { token, runId }) {
  const res = await fetch(`${BASE_URL}/api${path}`, { method, headers: { "content-type": "application/json", authorization: `Bearer ${token}`, ...(runId ? { "x-paperclip-run-id": runId } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
}

export default async function run() {
  const ids = loadIds();
  const C = ids.companyId;
  const A = (k) => ids.agents[k].id;
  const I = (k) => ids.tasks[k].id;
  const st = step();
  ids.x ??= {};
  const x = ids.x;
  const save = () => saveIds(ids);

  // ── skills ──
  x.skills ??= {};
  const existingSkills = asList(await get(`/companies/${C}/skills`));
  for (const s of S.skills) {
    if (x.skills[s.slug]) continue;
    const found = existingSkills.find((k) => k.slug === s.slug);
    const r = found ?? await st(`skill ${s.slug}`, () => post(`/companies/${C}/skills`, { name: s.name, slug: s.slug, description: s.description, markdown: s.markdown }));
    if (r?.id) x.skills[s.slug] = r.id;
  }
  save();
  const byAgent = {};
  for (const s of S.skills) for (const a of s.agents) (byAgent[a] ??= []).push(s.slug);
  if (!x.skillsAssigned) {
    for (const [a, slugs] of Object.entries(byAgent)) await st(`assign skills ${a}`, () => post(`/agents/${A(a)}/skills/sync`, { mode: "replace", desiredSkills: slugs }));
    x.skillsAssigned = true; save();
  }

  // ── company secrets, user secret definitions ──
  x.secrets ??= {};
  for (const s of S.secrets) {
    if (x.secrets[s.key]) continue;
    const r = await st(`secret ${s.key}`, () => post(`/companies/${C}/secrets`, { name: s.name, key: s.key, value: `example-${s.key.toLowerCase()}-0000`, description: s.description }));
    if (r?.id) { x.secrets[s.key] = r.id; save(); }
  }
  for (const d of S.userSecretDefinitions) {
    if (x[`usd:${d.key}`]) continue;
    const r = await st(`user secret definition ${d.key}`, () => post(`/companies/${C}/user-secret-definitions`, { key: d.key, name: d.name, description: d.description, usageGuidance: d.usageGuidance }));
    if (r) { x[`usd:${d.key}`] = r.id ?? true; save(); }
  }
  // ── user secret bindings: each definition's agents read it from their env, so assigning them a task
  //    shows the new-task dialog's "Set your user secrets" check for anyone who has not set a value ──
  for (const d of S.userSecretDefinitions) {
    for (const a of d.agents ?? []) {
      if (x[`usb:${d.key}:${a}`]) continue;
      await st(`user secret binding ${d.key} → ${a}`, async () => {
        const agent = await get(`/agents/${A(a)}`);
        const adapterConfig = { ...(agent.adapterConfig ?? {}), env: { ...(agent.adapterConfig?.env ?? {}), [d.key]: { type: "user_secret_ref", key: d.key } } };
        await patch(`/agents/${A(a)}`, { adapterConfig });
        x[`usb:${d.key}:${a}`] = true; save();
      });
    }
  }

  // ── company secret bindings: each secret's agents read it from their env, as the agent's settings save it ──
  for (const s of S.secrets) {
    for (const a of s.agents ?? []) {
      if (x[`sb:${s.key}:${a}`] || !x.secrets[s.key]) continue;
      await st(`secret binding ${s.key} → ${a}`, async () => {
        const agent = await get(`/agents/${A(a)}`);
        const adapterConfig = { ...(agent.adapterConfig ?? {}), env: { ...(agent.adapterConfig?.env ?? {}), [s.key]: { type: "secret_ref", secretId: x.secrets[s.key], version: "latest" } } };
        await patch(`/agents/${A(a)}`, { adapterConfig });
        x[`sb:${s.key}:${a}`] = true; save();
      });
    }
  }
  // ── per-user values already set by other members: saved through "My secrets", then filed under the member who
  //    set it (a local instance has one signed-in user, so the seed cannot sign in as them) ──
  for (const d of S.userSecretDefinitions) {
    for (const u of d.setBy ?? []) {
      if (x[`usv:${d.key}:${u.user}`]) continue;
      await st(`user secret value ${d.key} (${u.user})`, async () => {
        const r = await post(`/companies/${C}/me/user-secrets`, { definitionKey: d.key, value: `example-${d.key.toLowerCase()}-${u.user}-0000` });
        const id = must(r?.id, `user secret value ${d.key}`);
        const userId = ids.users[u.user].id;
        await withDb(async (sql) => {
          await sql`update company_secrets set owner_user_id = ${userId}, created_by_user_id = ${userId} where id = ${id}`;
          await sql`update company_secret_versions set created_by_user_id = ${userId} where secret_id = ${id}`;
          await sql`update activity_log set actor_id = ${userId}, details = details || jsonb_build_object('ownerUserId', ${userId}::text) where company_id = ${C} and entity_id = ${id}::text`;
        });
        x[`usv:${d.key}:${u.user}`] = id; save();
      });
    }
  }

  // ── secret proposals: run-bound agent token on the proposer's own run ──
  x.proposals ??= {};
  for (const p of S.secretProposals) {
    if (x.proposals[p.key]) continue;
    const runRow = [...ids.runs].reverse().find((r) => r.agent === p.by && r.task && r.status === "succeeded" && new Date(r.start) <= T(p.at));
    await st(`secret proposal ${p.key}`, async () => {
      must(runRow, `a ${p.by} run before ${p.at}`);
      const [{ status: prev, runtime_mode: mode }] = await withDb((sql) => sql`select status, runtime_mode from heartbeat_runs where id = ${runRow.id}`);
      // A proposal is made while the run is in flight: reopen the run for the call, then restore it.
      await withDb((sql) => sql`update heartbeat_runs set status = 'running', runtime_mode = 'legacy' where id = ${runRow.id}`);
      try {
        const jwt = must(mintAgentJwt({ agentId: A(p.by), companyId: C, runId: runRow.id }), "agent JWT secret");
        const r = await asAgent("POST", "/agents/me/secret-proposals", { kind: "secret", name: p.name, key: p.key, description: p.description,
          value: `example-${p.key.toLowerCase()}-0000`, justification: p.justification }, { token: jwt, runId: runRow.id });
        x.proposals[p.key] = r.id; save();
        if (p.resolve === "approve") await post(`/companies/${C}/secret-proposals/${r.id}/approve`, {});
        if (p.resolve === "reject") await post(`/companies/${C}/secret-proposals/${r.id}/reject`, { reason: "Not now." });
      } finally {
        await withDb((sql) => sql`update heartbeat_runs set status = ${prev}, runtime_mode = ${mode} where id = ${runRow.id}`);
      }
    });
  }

  // ── environments ──
  for (const e of S.environments) {
    if (x[`env:${e.name}`]) continue;
    const r = await st(`environment ${e.name}`, () => post(`/companies/${C}/environments`, { name: e.name, description: e.description, driver: e.driver, config: e.config }));
    if (r?.id) { x[`env:${e.name}`] = r.id; save(); }
  }

  // ── project workspaces (real local checkouts) ──
  x.projectWorkspaces ??= {};
  x.repoDirs ??= {};
  for (const [pk, w] of Object.entries(S.projectWorkspaces)) {
    if (x.projectWorkspaces[pk]) continue;
    const dir = gitCheckout(resolve(REPOS, w.name), { "README.md": w.readme, "package.json": JSON.stringify({ name: `@larkspoon/${w.name}`, private: true, scripts: { dev: "vite" } }, null, 2) + "\n" });
    const r = await st(`project workspace ${w.name}`, () => post(`/projects/${ids.projects[pk]}/workspaces`, { name: w.name, sourceType: "git_repo", cwd: dir, repoUrl: w.repoUrl }));
    if (r?.id) { x.projectWorkspaces[pk] = r.id; x.repoDirs[w.name] = dir; save(); }
  }

  // ── execution workspaces (rows the runtime writes when an agent opens a task worktree) ──
  x.executionWorkspaces ??= {};
  for (const ew of S.executionWorkspaces) {
    if (x.executionWorkspaces[ew.task]) continue;
    await st(`execution workspace ${ew.task}`, () => withDb(async (sql) => {
      const pw = S.projectWorkspaces[ew.project];
      const cwd = gitCheckout(resolve(REPOS, `${pw.name}-worktrees`, ew.task), { "README.md": pw.readme, "package.json": JSON.stringify({ name: `@larkspoon/${pw.name}`, private: true, scripts: { dev: "vite" } }, null, 2) + "\n" });
      const opened = new Date(NOW.getTime() - ew.openedAgoMin * M);
      const meta = { config: { workspaceRuntime: { commands: [
        ...(ew.service ? [{ id: ew.service.name, name: ew.service.name, kind: "service", command: ew.service.command, cwd: ".", port: { type: "fixed", port: ew.service.port } }] : []),
        { id: "db-migrate", name: "db:migrate", kind: "job", command: "pnpm db:migrate", cwd: "." }] } } };
      const [row] = await sql`insert into execution_workspaces (company_id, project_id, project_workspace_id, source_issue_id, mode, strategy_type, name, status, cwd, repo_url,
          base_ref, branch_name, provider_type, metadata, last_used_at, opened_at, created_at, updated_at)
        values (${C}, ${ids.projects[ew.project]}, ${x.projectWorkspaces[ew.project] ?? null}, ${I(ew.task)}, 'isolated_workspace', 'git_worktree', ${ew.name}, 'active', ${cwd},
          ${pw.repoUrl}, 'origin/main', ${ew.branch}, 'git_worktree', ${sql.json(meta)}, ${ew.service ? NOW : opened}, ${opened}, ${opened}, ${opened}) returning id`;
      if (ew.service) {
        serviceResponder(ew.service.port);
        const started = new Date(NOW.getTime() - ew.service.startedAgoMin * M);
        await sql`insert into workspace_runtime_services (id, company_id, project_id, execution_workspace_id, scope_type, service_name, status, lifecycle, command, cwd, port, url,
            provider, health_status, last_used_at, started_at)
          values (gen_random_uuid(), ${C}, ${ids.projects[ew.project]}, ${row.id}, 'execution_workspace', ${ew.service.name}, 'running', 'shared', ${ew.service.command}, ${cwd},
            ${ew.service.port}, ${`http://127.0.0.1:${ew.service.port}`}, 'local_process', 'healthy', ${NOW}, ${started})`;
      }
      for (const [phase, command, status, exitCode, stdout, stderr, startAgo, endAgo] of ew.ops ?? []) {
        await sql`insert into workspace_operations (company_id, execution_workspace_id, phase, command, cwd, status, exit_code, stdout_excerpt, stderr_excerpt, started_at, finished_at)
          values (${C}, ${row.id}, ${phase}, ${command}, ${cwd}, ${status}, ${exitCode}, ${stdout}, ${stderr}, ${new Date(NOW.getTime() - startAgo * M)}, ${endAgo == null ? null : new Date(NOW.getTime() - endAgo * M)})`;
      }
      await sql`update issues set execution_workspace_id = ${row.id} where id = ${I(ew.task)}`;
      x.executionWorkspaces[ew.task] = row.id; save();
    }));
  }

  // ── plugins (bundled examples) + LLM Wiki folder ──
  // Bundled plugins: the checkout must have their build output (dist/). Only the ones the docs show are installed.
  if (!x.pluginsInstalled) {
    x.pluginsInstalled = await st("install bundled plugins", async () => {
      const examples = asList(await get("/plugins/examples"));
      const installed = new Set(asList(await get("/plugins")).map((p) => p.pluginKey ?? p.packageName));
      for (const want of S.plugins) {
        const ex = examples.find((e) => e.packageName === want || e.pluginKey === want || String(e.localPath ?? "").endsWith(want.split("/").pop()));
        must(ex, `bundled plugin ${want} in /plugins/examples`);
        if (installed.has(ex.pluginKey) || installed.has(ex.packageName)) continue;
        if (!existsSync(resolve(ex.localPath, "dist"))) {
          throw new Error(`${ex.packageName} is not built. Run: cd ${ex.localPath} && pnpm build`);
        }
        await post("/plugins/install", { packageName: ex.localPath, isLocalPath: true });
      }
      return true;
    });
    save();
  }
  await st("LLM Wiki plugin + folder", async () => {
    const plugins = asList(await get("/plugins"));
    const wiki = must(plugins.find((p) => (p.pluginKey ?? p.key) === "paperclipai.plugin-llm-wiki") ?? plugins.find((p) => /wiki/i.test(p.displayName ?? p.name ?? "")), "LLM Wiki plugin");
    x.pluginId = wiki.id; save();
    const folders = await get(`/plugins/${wiki.id}/companies/${C}/local-folders`);
    const decl = must((folders?.declarations ?? []).find((d) => d.folderKey === "wiki-root"), "wiki-root folder declaration");
    const dir = resolve(REPOS, "wiki");
    for (const d of decl.requiredDirectories ?? []) mkdirSync(resolve(dir, d), { recursive: true });
    for (const f of decl.requiredFiles ?? []) { mkdirSync(dirname(resolve(dir, f)), { recursive: true }); writeFileSync(resolve(dir, f), S.wikiFiles[f] ?? `# ${f}\n`); }
    await put(`/plugins/${wiki.id}/companies/${C}/local-folders/wiki-root`, { path: dir, access: "readWrite" });
  });

  await (await import("../../lib/agents.mjs")).markReady(C);

  // ── members: pending invite ──
  for (const inv of S.invites) {
    if (x[`invite:${inv.email}`]) continue;
    const r = await st(`invite ${inv.email}`, () => post(`/companies/${C}/invites`, { allowedJoinTypes: "human", humanRole: inv.role }));
    if (r) { x[`invite:${inv.email}`] = r.id ?? r.invite?.id ?? true; save(); }
  }

  // ── external objects: PR #418 cached as the GitHub resolver stores it ──
  // External objects are always on since paperclip #27017, so detection may already have stored this object
  // when the comment was written. The seed writes the resolved cache row the product keeps after a refresh,
  // over any row detection made, with no next refresh due, and the mention that points at it.
  for (const o of S.externalObjects) {
    if (x.externalObjectIssueId) break;
    await st(`external object ${o.url}`, () => withDb(async (sql) => {
      const issueId = I(o.task);
      const [cm] = await sql`select id from issue_comments where issue_id = ${issueId} and body like ${"%" + o.url + "%"} order by created_at limit 1`;
      must(cm, `comment on ${o.task} that links ${o.url}`);
      const u = new URL(o.url);
      const [, owner, repo, kind, num] = u.pathname.split("/");
      const identity = { host: u.host.toLowerCase(), path: u.pathname, scheme: "https" };
      const hash = createHash("sha256").update(JSON.stringify(identity)).digest("hex"); // keys already sorted
      const canonical = `https://${identity.host}${identity.path}`;
      const data = { provider: "github", owner, repo, number: Number(num), state: o.state, merged: o.merged, draft: o.draft, title: o.title,
        mergeable: null, authorLogin: o.authorLogin, headRef: o.headRef, baseRef: o.baseRef,
        additions: o.additions, deletions: o.deletions, changedFiles: o.changedFiles };
      const created = T(`${o.mentionedIn.at}`), resolved = T(o.resolvedAt);
      const [obj] = await sql`insert into external_objects (company_id, provider_key, object_type, external_id, sanitized_canonical_url,
          canonical_identity_hash, display_key, icon_key, display_title, status_key, status_label, status_icon_key, status_category,
          status_tone, liveness, is_terminal, data, remote_version, last_resolved_at, last_changed_at, next_refresh_at, created_at, updated_at)
        values (${C}, 'github', ${kind === "pull" ? "pull_request" : "issue"}, ${`${owner.toLowerCase()}/${repo.toLowerCase()}#${kind}/${num}`}, ${canonical},
          ${hash}, 'GitHub Pull Request', 'github', ${`${owner}/${repo}#${num}: ${o.title}`}, 'draft', 'Draft', 'clock', 'waiting',
          'warning', 'fresh', false, ${sql.json(data)}, ${T(o.updatedAt).toISOString()}, ${resolved}, ${created}, null, ${created}, ${resolved})
        on conflict (company_id, provider_key, object_type, external_id) do update set
          sanitized_canonical_url = excluded.sanitized_canonical_url, canonical_identity_hash = excluded.canonical_identity_hash,
          display_key = excluded.display_key, icon_key = excluded.icon_key, display_title = excluded.display_title,
          status_key = excluded.status_key, status_label = excluded.status_label, status_icon_key = excluded.status_icon_key,
          status_category = excluded.status_category, status_tone = excluded.status_tone, liveness = excluded.liveness,
          is_terminal = excluded.is_terminal, data = excluded.data, remote_version = excluded.remote_version,
          last_resolved_at = excluded.last_resolved_at, last_changed_at = excluded.last_changed_at, next_refresh_at = null,
          created_at = excluded.created_at, updated_at = excluded.updated_at
        returning id`;
      // External objects are always on (paperclip #27017), so the product may already have recorded this mention
      // when the comment was written; replace it with the seeded one.
      await sql`delete from external_object_mentions where company_id = ${C} and source_issue_id = ${issueId} and canonical_identity_hash = ${hash}`;
      await sql`insert into external_object_mentions (company_id, source_issue_id, source_kind, source_record_id, matched_text_redacted,
          sanitized_display_url, canonical_identity_hash, canonical_identity, object_id, provider_key, detector_key, object_type, confidence, created_at, updated_at)
        values (${C}, ${issueId}, 'comment', ${cm.id}, ${canonical}, ${canonical}, ${hash}, ${sql.json(identity)}, ${obj.id}, 'github', 'github',
          'pull_request', 'exact', ${created}, ${created})`;
      x.externalObjectIssueId = issueId; save();
    }));
  }

  // ── agent join request, through the invite link the way an outside agent joins ──
  x.joinRequests ??= {};
  for (const j of S.joinRequests) {
    if (x.joinRequests[j.agentName]) continue;
    await st(`join request ${j.agentName}`, async () => {
      const inv = await post(`/companies/${C}/invites`, { allowedJoinTypes: "agent", agentMessage: j.agentMessage });
      const token = must(inv?.token, "invite token");
      // The agent asks from its own host; the product records the first X-Forwarded-For address as the request IP.
      const r = await post(`/invites/${encodeURIComponent(token)}/accept`, { requestType: "agent", agentName: j.agentName, adapterType: j.adapterType, capabilities: j.capabilities },
        j.fromIp ? { headers: { "x-forwarded-for": j.fromIp } } : undefined);
      x.joinRequests[j.agentName] = { id: must(r?.id, "join request id"), inviteId: inv.id }; save();
    });
  }

  // ── Nora's Recents: recorded the way opening a task records it, then dated to the visit ──
  if (!x.recentTasks) {
    await st("recent tasks (Nora)", async () => {
      for (const r of S.recentTasks) await post(`/companies/${C}/recent-tasks/me`, { issueId: I(r.task), touch: true });
      await withDb(async (sql) => {
        for (const r of S.recentTasks) await sql`update user_recent_tasks set recorded_at = ${T(r.at)}, created_at = ${T(r.at)}, updated_at = ${T(r.at)}
          where company_id = ${C} and issue_id = ${I(r.task)}`;
      });
      x.recentTasks = true; save();
    });
  }

  // ── Nora opens her Inbox: the first read materializes the seeded decision queues
  //    (attention-feed-presentation.ts), which finalize then dates next to their sources ──
  if (!x.inboxOpened) {
    await st("inbox opened (Nora)", async () => {
      await get(`/companies/${C}/attention`);
      x.inboxOpened = true; save();
    });
  }

  // ── project budget ──
  for (const b of S.projectBudgets) {
    if (x[`budget:${b.project}`]) continue;
    const r = await st(`project budget ${b.project}`, () => post(`/companies/${C}/budgets/policies`, { scopeType: "project", scopeId: ids.projects[b.project],
      amount: b.amountCents, windowKind: b.windowKind, hardStopEnabled: false }));
    if (r) { x[`budget:${b.project}`] = true; save(); }
  }

  // ── Ada's AGENTS.md (agents/instructions shot): written through the instructions API, as a user would ──
  if (!x.adaInstructions) {
    const r = await st("Ada AGENTS.md", async () => {
      const cur = await get(`/agents/${A("ada")}/instructions-bundle/file?path=AGENTS.md`);
      return put(`/agents/${A("ada")}/instructions-bundle/file`, { path: "AGENTS.md", content: S.adaInstructions, baseRevisionId: cur?.revision?.id ?? null });
    });
    if (r) { x.adaInstructions = true; save(); }
  }

  // ── budget worker: wait until Felix's hard stop and Pip's warning exist ──
  await st("budget incidents (Felix hard, Pip soft)", async () => {
    for (let i = 0; i < 60; i++) {
      const rows = await withDb((sql) => sql`select threshold_type, scope_id from budget_incidents where company_id = ${C} and status = 'open'`);
      const hard = rows.some((r) => r.threshold_type === "hard" && r.scope_id === A("felix"));
      const soft = rows.some((r) => r.threshold_type === "soft" && r.scope_id === A("pip"));
      if (hard && soft) return;
      await new Promise((r) => setTimeout(r, 2000));
    }
    throw new Error("budget worker did not open the expected incidents within 120 s");
  });
}
