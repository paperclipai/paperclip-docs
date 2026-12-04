---
paperclip_version: v2026.1202.0
seo_title: Instance Admin API
seo_description: Instance-scoped endpoints that fit nowhere else: general and experimental settings, on-demand database backups, and the LLM reflection endpoint.
---

# Instance Admin API

A grab-bag of instance-scoped REST endpoints that don't fit neatly into the other API pages: general and experimental instance settings, on-demand database backups, the LLM reflection endpoints, environments (sandbox/runtime drivers), and execution-workspace lifecycle.

These surfaces are stable enough to call from your own tooling, but they are intentionally narrow — most operators reach them through the UI, the CLI, or via the `paperclipai doctor` command rather than by hand.

> All routes are mounted under `/api`. Most require instance-admin or board authentication; per-route notes call out exceptions.

---

## Instance settings

| Endpoint | Purpose |
|---|---|
| `GET /api/instance/settings` | Read the full instance-settings record (general and experimental blocks together, plus the instance default environment). Readable by any authenticated org member. |
| `PATCH /api/instance/settings` | Update the settings record. Body is validated against `patchInstanceSettingsSchema`. Setting `defaultEnvironmentId` picks the instance default execution environment. |
| `GET /api/instance/settings/general` | Read general instance settings (display name, defaults, etc.). |
| `PATCH /api/instance/settings/general` | Update general settings. Body is validated against `patchInstanceGeneralSettingsSchema`. |
| `GET /api/instance/settings/experimental` | Read the experimental-features block. |
| `PATCH /api/instance/settings/experimental` | Toggle experimental features. Body is validated against `patchInstanceExperimentalSettingsSchema`. |

The two `GET` routes only need authenticated org access; every `PATCH` requires instance-admin (a `local_implicit` board session in local trusted mode also passes). On a cloud-managed instance the platform pins `executionMode` in general settings, so an attempt to change it returns `403` with code `execution_mode_platform_managed`; settings the hosting operator has hidden are likewise floored with code `settings_operator_managed`, though a same-value write always passes.

General settings no longer have a `keyboardShortcuts` field. Keyboard shortcuts are always on for every signed-in user, so there's no instance switch and no personal preference to read or change. The general-settings patch body is strict: sending `keyboardShortcuts` now fails with `400`. The per-user preferences endpoints that briefly held a personal shortcuts switch have been removed too.

The experimental-settings response and patch body include `enableBuiltInAgents` as a boolean. Set it to `true` before using the [Built-in Agents API](./built-in-agents.md); while it is off, those routes return `404 Not Found`.

They also include `enableMcpTasks`, the **Durable app actions (MCP Tasks)** card. It's `false` by default. Set it to `true` to let connected apps that support MCP Tasks run long actions as tasks Paperclip keeps track of. See [Long-running actions](../../connectors/custom-mcp-servers.md#long-running-actions-experimental).

---

## Task drain

Task drain is an instance-wide pause on picking up new work: while it is on, agents stop being handed fresh tasks so you can wind the instance down cleanly (before a restart or maintenance window, say) without cancelling what is already running.

| Endpoint | Purpose |
|---|---|
| `GET /api/instance/task-drain` | Read the current drain status (whether draining, and when it started/expires). Readable by any authenticated org member. |
| `POST /api/instance/task-drain` | Start (or refresh) a drain. Body is validated against `startTaskDrainRequestSchema`; pass an optional `ttlMs` to have the drain expire automatically after that many milliseconds, or omit it for a drain that stays on until you stop it. Returns the resulting drain state. |
| `DELETE /api/instance/task-drain` | Stop draining. Returns `{ "wasActive": <boolean> }` — whether a drain was in effect when you called. |

Reading the status needs only authenticated org access; starting and stopping a drain require instance-admin. Overlapping start/stop calls are serialised, so the audit log and the live drain state always agree. Runs that queued while the drain was on, task-chat turns included, start on their own once you stop the drain or it expires.

### Idle holds

A host that wants to stop an idle instance (to save compute) can take a short, owned *idle hold* instead of a normal drain:

- **Start one** with `POST /api/instance/task-drain` and a body of `{ "purpose": "idle", "ttlMs": <5000–300000> }`. Idle holds must expire on their own within five minutes. The response includes an `ownerId`. If any other drain is already active, the request fails with `409 Conflict`.
- **Ask whether it's safe to sleep** with `GET /api/instance/task-drain?idleSleepSafety=1&ownerId=<ownerId>`. Alongside the usual drain status you get an `idleSleepSafety` object whose `backgroundWork` is `none`, `present`, or `unknown`. Only `none` means accepted requests, scheduled work, cleanup, plugin workers, and saved work have all settled while the same hold stayed in place. This read needs instance-admin.
- **Release it** with `DELETE /api/instance/task-drain?ownerId=<ownerId>`. A release with the wrong owner fails with `409 Conflict`.

If you set `PAPERCLIP_DB_BACKUP_IDLE_CHECKPOINT_ENABLED=1` (see [Environment Variables](../deploy/environment-variables.md)), the safety check also takes and verifies a fresh database backup before it reports `none`. On cloud-managed instances, only the Paperclip Cloud control plane can run that backup-checkpoint check.

### Hot-upgrade readiness

Before you replace the server while agents are still working, you can ask whether every running task would survive the swap. Call `GET /api/instance/task-drain?upgradeReadiness=1`. Alongside the usual drain status you get an `upgradeReadiness` object. This read needs instance-admin, because it covers work across every company. It's only a snapshot: it doesn't start a drain, hold new work, or disconnect any runner.

The fields you'll care about most:

- `ready` — `true` only when nothing would be lost by replacing the server right now.
- `activeRuns`, `recoverableRuns`, `blockingRuns` — how many runs are in progress, how many can carry on through a replacement, and how many can't.
- `retainedBlockedRuns` — [Paperclip Runner](../adapters/paperclip-runner.md) runs left over from an earlier server that no server owns any more: the run was interrupted before its process started, the old server's hold on it has expired, and there's no saved checkpoint. They're counted here instead of in `activeRuns`, so they don't stop `ready` from being `true`, and they wait for Paperclip's normal recovery. A run this server is still tracking as active stays in `activeRuns`.
- `pendingWakes` and `draining` — queued wakeups and whether a drain is on.
- `truncated` — `true` if more than 1,000 running runs were found and the report stopped counting.
- `observedAt`, `version`, `controllerBootId`, `supportedOutageMs` (five minutes) and `recoveryGraceMs` (seven minutes).

Only [Paperclip Runner](../adapters/paperclip-runner.md) runs on a remote computer, with a saved checkpoint and a live hold from this server, count as recoverable. Everything else, apart from the leftover runs in `retainedBlockedRuns`, counts as blocking. `ready` is `false` whenever any run is blocking, wakeups are pending, a drain is on, or the report was truncated. If it's `false`, drain and let the work finish before you upgrade. The report can go stale as work starts and stops, so read it right before you act.

#### The handoff verdict

The top-level `ready` is strict: any run that can't carry on through the swap holds it at `false`, even one that hasn't done anything yet. When you're replacing the server you usually only need to know whether anything would actually be lost. The report's `handoff` object answers that. The fields above don't depend on it.

- `handoff.ready` — `true` when replacing the server now wouldn't lose any work.
- `handoff.recoverableRuns` — the same count as `recoverableRuns`.
- `handoff.restartableRuns` — [Paperclip Runner](../adapters/paperclip-runner.md) runs still being prepared: no process has started, and no provider session, checkpoint, runner task, or execution start is recorded. After the swap, the new server's restart recovery runs them from the beginning, and since none of them had begun any work, nothing is lost.
- `handoff.blockingRuns` — the runs that would lose work: `blockingRuns` minus the restartable ones.
- `handoff.pendingWakes` — the same as `pendingWakes`.
- `handoff.unsavedWakes` — pending wakeups whose queued run hasn't been saved yet. Once a wakeup's queued run is in the database, the new server runs it after it starts; one still held only in memory can disappear with this server.
- `handoff.version` — `1`.

`handoff.ready` is `false` only when `handoff.blockingRuns` or `handoff.unsavedWakes` is above zero, a drain is on, or the report was truncated. Restartable runs and saved wakeups don't block it.

---

## Liveness probe

```
GET  /api/liveness
HEAD /api/liveness
```

A lightweight, anonymous check that the server process is up. It doesn't resolve a session or touch the database, so frequent monitoring won't keep an idle database awake, and it still answers during an idle hold. It returns `200` with `{ "status": "ok", "commit": "<sha or null>" }` once startup recovery has finished, and `503` with `"status": "starting"` until then. Responses are never cached.

Use `/api/liveness` for routine "is it running?" probes. Keep `/api/health` for real readiness checks: it's the one that tests the database and reports bootstrap state.

---

## Readiness probe

```
GET  /api/ready
HEAD /api/ready
```

Point your load balancer or deploy platform here to decide when a new server can take traffic. Like the liveness probe, it's anonymous, never cached, and doesn't touch the database. It returns `200` with `{ "status": "ready" }` once startup recovery has finished. While the server is starting, recovering, or draining, it returns `503` with the current phase in `status` and a `Retry-After: 1` header.

---

## Cloud lifecycle

These two routes exist for instances managed by Paperclip Cloud, so the Cloud control plane can keep its view of your organization's archive state in step with the instance. On a self-hosted instance both return `404` with `{ "error": "not_cloud_managed" }`. Both require instance-admin.

| Endpoint | Purpose |
|---|---|
| `GET /api/instance/lifecycle` | Report the Cloud-pinned primary company's state: `primaryCompanyId`, `primaryCompanyStatus` (`"missing"` if that company no longer exists), and `otherUnarchivedCompanyCount`. |
| `POST /api/instance/lifecycle/unarchive-primary` | Bring an archived primary company back to `active` — what happens when you resume an organization from Paperclip Cloud. Returns `{ "status": ..., "changed": true }`, or `changed: false` if the company wasn't archived. Returns `404` with `primary_company_not_found` if the company is gone. |

---

## Database backups

```
POST /api/instance/database-backups
```

Trigger a manual database backup. Returns a structured result that includes the backup directory, retention policy, and timing. Scheduled backups follow the same code path but are not exposed as a separate route.

Instance-admin only.

---

## Server metrics

```
GET /api/instance/server-metrics
```

Check how hard one server process is working. Each server process keeps its own numbers, so you see only the one your request reached. The figures cover a rolling window of roughly a minute, whose exact length is `windowMs`: `statementsPerSecond` for database load, `processCpu` and `mainThreadCpu` for CPU, `eventLoopUtilization` and `eventLoopDelayP99Ms` for the event loop, `agentApiPreHandlerP99Ms` for how long agent API requests wait before their handler runs, and `runEventLatenessP99Ms` for how late run events arrive. It also reports `leaseRenewalsMissed`, counted since the process started, and `dedicatedConnections`, the current use of the server's [dedicated database connections](../deploy/database.md#connection-pool-settings). It also names the process (`processId`, `buildRevision`, `uptimeSec`) and when it was sampled (`sampledAt`). Responses are never cached.

The endpoint is off by default and returns `404` until you set [`PAPERCLIP_SERVER_METRICS=true`](../deploy/environment-variables.md#load-metrics-and-work-signal-logging) and restart. Agents and board users who aren't instance admins get `403`.

---

## Claim first instance admin

```
POST /api/bootstrap/claim
```

On a brand-new private instance that requires login, this lets the first person to sign in promote themselves to `instance_admin` — no manual database seeding. The first caller to claim wins; everyone after them is locked out.

**Availability.** This route only exists when the instance runs with `deploymentMode` set to `authenticated` **and** `deploymentExposure` set to `private`. On any other configuration it returns `404` with `Browser first-admin claim is not available`.

**Cloud-managed instances.** If your instance is managed by a Paperclip control plane rather than run by you, you never meet this claim screen at all — the instance comes up ready to use. The control plane owns identity there, and the users it signs in are deliberately never given the `instance_admin` role, so `GET /api/health` skips the first-admin check entirely and always reports `bootstrapStatus: "ready"`. Self-hosted instances are unaffected: if you run the server yourself, the claim flow behaves exactly as described here.

**Authentication.** The caller must be a signed-in browser session (a board actor whose session source is the browser). Other callers — agents, CLI tokens, unauthenticated requests — get `401` with `Sign in from a browser session before claiming first admin`.

**Behaviour.** If no `instance_admin` exists yet, the signed-in user is promoted to `instance_admin`. The claim is atomic — the table is locked so exactly one user can win. If the instance has already been claimed, the route returns `409` with `Someone else has already claimed this instance`.

The request takes no body. On success the response is:

```json
{ "claimed": true, "userId": "<the promoted user's id>" }
```

---

## LLM agent-configuration reflection

These endpoints exist so agents can introspect what server-side adapters and icons are available to them.

| Endpoint | Purpose |
|---|---|
| `GET /api/llms/agent-configuration.txt` | Plain-text dump of available agent adapters and their declared shape. |
| `GET /api/llms/agent-configuration/:adapterType.txt` | Same, scoped to one adapter type. |
| `GET /api/llms/agent-icons.txt` | List of supported agent-icon names (`AGENT_ICON_NAMES`). |

Access is limited to board callers and agents whose permissions include `canCreateAgents` — the routes return `403` otherwise.

---

## Environments

Environments are the plugin-managed execution backends declared by environment-driver plugins (custom sandboxes, runners, etc.).

| Endpoint | Purpose |
|---|---|
| `GET /api/companies/:companyId/environments` | List configured environments for the company. |
| `GET /api/companies/:companyId/environments/capabilities` | List the capabilities reported by available environment drivers. |
| `POST /api/companies/:companyId/environments` | Create an environment. Body validated against `createEnvironmentSchema`. |
| `POST /api/companies/:companyId/environments/probe-config` | Probe a candidate environment config without persisting. Body validated against `probeEnvironmentConfigSchema`. |
| `GET /api/environments/:id` | Read one environment. |
| `PATCH /api/environments/:id` | Update an environment. Body validated against `updateEnvironmentSchema`. |
| `DELETE /api/environments/:id` | Delete an environment. |
| `POST /api/environments/:id/probe` | Probe an existing environment (driver health check). |
| `GET /api/environments/:id/leases` | List active leases on the environment. |
| `GET /api/environment-leases/:leaseId` | Read a single lease. |

---

## Execution workspaces

Execution workspaces are the materialised working directories Paperclip creates for an issue run.

| Endpoint | Purpose |
|---|---|
| `GET /api/companies/:companyId/execution-workspaces` | List execution workspaces for the company. With `summary=true` you can page through results by adding `limit` (1 to 101, default 51) and `cursor` (the last row's `id`). The paged response is still a plain array, sorted by `id`. Invalid values return `422` with `Invalid workspace summary pagination`. |
| `GET /api/execution-workspaces/:id` | Read one workspace. It returns the stored metadata and runtime service state without running Git or contacting a storage provider, so its delivery state is always `unknown`. Use close-readiness for a current Git safety check. |
| `GET /api/execution-workspaces/:id/close-readiness` | Whether the workspace is safe to close (no pending operations, no dirty state). This is the read that inspects current Git state. |
| `GET /api/execution-workspaces/:id/workspace-operations` | List the operations recorded against the workspace. |
| `PATCH /api/execution-workspaces/:id` | Update a workspace. Body validated against `updateExecutionWorkspaceSchema`. |
| `POST /api/execution-workspaces/:id/runtime-services/:action` | Run a runtime-service control action against the workspace. |
| `POST /api/execution-workspaces/:id/runtime-commands/:action` | Run a runtime-command control action against the workspace. Both routes share the `workspaceRuntimeControlTargetSchema` body and the same handler. |

---

## Related

- [Reference → Adapters API](./adapters.md) — adapter registry endpoints.
- [Reference → Plugins API](./plugins.md) — plugin install and lifecycle.
- [Reference → Deployment → Environment Variables](../deploy/environment-variables.md) — the env-vars these admin surfaces interact with.
