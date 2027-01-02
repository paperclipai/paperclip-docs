---
paperclip_version: v2026.1221.0
seo_title: Environment Variables Reference
seo_description: Every variable Paperclip reads for server configuration, plus the ones it injects into agent processes at runtime — the list to wire deployments from.
---

# Environment Variables

This page lists the environment variables Paperclip reads for server configuration and the variables it injects into agent processes at runtime.

Use it when you are wiring a deployment, debugging a startup issue, or checking what an adapter can see inside its process environment.

---

## Server Configuration

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3100` | Server port |
| `HOST` | `127.0.0.1` | Server host binding |
| `DATABASE_URL` | embedded PostgreSQL | PostgreSQL connection string |
| `DATABASE_MIGRATION_URL` | falls back to `DATABASE_URL` | Optional PostgreSQL URL used only when running migrations — useful when your runtime user lacks DDL rights and a separate role applies schema changes. |
| `DATABASE_PREPARED_STATEMENTS` | unset | Controls prepared statements on Paperclip's database connections. `false` turns them off, which you need behind a transaction-mode pooler that doesn't support named statements. `true` also prepares ordinary queries, which is only for a direct connection or a pooler that supports them. Unset keeps the normal behavior. See [Database → Hosted PostgreSQL](database.md#hosted-postgresql). |
| `DATABASE_POOL_MAX` | `10` | Most connections the server's database pool opens at once. See [Database → Connection pool settings](database.md#connection-pool-settings) for how to size PostgreSQL's `max_connections`. |
| `DATABASE_IDLE_TIMEOUT_SECONDS` | `60` | Seconds an idle pooled connection stays open before it's closed. `0` keeps idle connections open indefinitely. |
| `DATABASE_CONNECT_TIMEOUT_SECONDS` | `30` | Seconds to wait for a new database connection before giving up. |
| `DATABASE_MAX_LIFETIME_SECONDS` | random, 30–60 minutes | Seconds a pooled connection is reused before it's replaced. |
| `DATABASE_APPLICATION_NAME` | `paperclip:<boot id>` for the server's main pool | Name Paperclip's connections report in PostgreSQL's `pg_stat_activity`. Setting it replaces that default, except in a few maintenance tools that pass their own pool settings and keep `paperclip`. Paperclip's named private pools, such as the controller-lease and file-storage pools, and its dedicated lock connections keep their own names. See [Database → Connection pool settings](database.md#connection-pool-settings). |
| `DATABASE_DEDICATED_CONNECTION_MAX` | `24` | How many dedicated lock connections one server process uses at once before new requests for one wait their turn. See [Database → Connection pool settings](database.md#connection-pool-settings). |
| `DATABASE_DEDICATED_CONNECTION_WAIT_MS` | `30000` | Milliseconds a request waits for a dedicated lock connection before it gets one anyway, over the limit. |
| `PAPERCLIP_HOME` | `~/.paperclip` | Base directory for all Paperclip data |
| `PAPERCLIP_INSTANCE_ID` | `default` | Instance identifier for multiple local instances |
| `PAPERCLIP_DEPLOYMENT_MODE` | `local_trusted` | Runtime mode override |
| `PAPERCLIP_ENABLE_COMPANY_DELETION` | unset | Set it to anything other than `true` to turn off permanent company deletion. The server then refuses `DELETE /api/companies/{companyId}` with `403` and code `company_deletion_disabled` even for owners. Archiving still works. Leaving it unset doesn't block deletion. See [Companies API → Archive or delete](../api/companies.md#archive-or-delete). |
| `SERVE_UI` | `true` (from `server.serveUi` in `config.json`) | When set, overrides the file-config flag that controls whether the server serves the bundled UI. `SERVE_UI=true` enables it; `SERVE_UI=false` disables it. |
| `PAPERCLIP_BIND` | inferred from `HOST` | Bind mode for the server socket. One of the values in `BIND_MODES` (see `packages/shared`); overrides `server.bind` in `config.json`. |
| `PAPERCLIP_BIND_HOST` | inferred | Custom host when `PAPERCLIP_BIND` is set to a custom mode; overrides `server.customBindHost`. |
| `PAPERCLIP_TAILNET_BIND_HOST` | auto-detected via `tailscale ip -4` | Tailnet IPv4 address the server binds to when bind mode is `tailnet`. Set explicitly to skip the `tailscale` CLI probe. |
| `PAPERCLIP_WORKSPACE_GIT_SCAN_CONCURRENCY` | `2` | How many expensive full-tree workspace Git scans may run at once. Clamped to 1–16. |
| `PAPERCLIP_WORKSPACE_GIT_SCAN_QUEUE_CAPACITY` | `32` | How many scans may wait in the queue before new ones are rejected. Clamped to 0–1024. |
| `PAPERCLIP_WORKSPACE_GIT_SCAN_TIMEOUT_MS` | `8000` | Per-scan timeout, in milliseconds, before a quick workspace Git scan (the changed-files browser and cleanliness checks) is abandoned. Clamped to 100–120000. Workspace snapshots use `PAPERCLIP_WORKSPACE_GIT_SNAPSHOT_TIMEOUT_MS` instead. |
| `PAPERCLIP_WORKSPACE_GIT_SCAN_CACHE_TTL_MS` | `10000` | How long a completed scan's result is reused before a fresh scan runs, in milliseconds. Clamped to 0–60000. |
| `PAPERCLIP_WORKSPACE_GIT_SNAPSHOT_TIMEOUT_MS` | `1800000` (30 minutes) | How long a workspace snapshot may take, in milliseconds, before it's abandoned. Snapshots list a workspace's changed, untracked, and ignored files before a sandbox run, and the deadline includes time spent waiting on a slow disk. Raise it for very large trees or slow storage. Values below `1000` fall back to the default; values above `86400000` (24 hours) are capped there. |
| `PAPERCLIP_WORKSPACE_MANIFEST_MIN_FREE_BYTES` | `268435456` (256 MiB) | Free disk space, in bytes, that workspace snapshots always leave on the host. Snapshots write their file lists to temporary on-disk manifests and stop with an error rather than eat into this reserve. Values below `67108864` (64 MiB) fall back to the default. |
| `PAPERCLIP_RUNNER_API_COMPANY_CAPTURE_MAX_BYTES` | `21474836480` (20 GiB) | Total bytes of large API responses that Paperclip Runner agents can save for one company. When an agent's API call returns more than fits in a single reply, the response is saved as a company asset the agent pages through, and this cap bounds how much those saved responses can add up to. Deleting the assets frees the space. Values below `1073741824` (1 GiB) fall back to the default. |
| `PAPERCLIP_RUNNER_API_TOOLS_ENABLED` | on (unset) | Whether Paperclip Runner agents get the broad Paperclip API tools (`search_api`, `call_api`, and `hire_agent`). They're on by default; set the variable to anything other than `true` to switch them off for every company. |
| `PAPERCLIP_RUNNER_API_TOOLS_COMPANY_IDS` | unset (all companies) | Comma-separated company IDs. When set, only those companies' Runner agents get the API tools. It can only narrow access — it has no effect if `PAPERCLIP_RUNNER_API_TOOLS_ENABLED` turns the tools off. |
| `PAPERCLIP_RUNNER_PUBLIC_URL` | unset | The `wss:` address a [Paperclip Runner](../adapters/paperclip-runner.md) on a remote machine, such as an SSH machine, connects back to this server on. Paperclip adds the run's own path to it. It's needed when the remote environment doesn't offer the sandbox provider's own WebSocket ingress; without either, the run stops with `runner_transport_ineligible`. Daytona sandboxes can't use it: they need Daytona's ingress. An address that isn't `wss:`, or that has a user name, password, query string or fragment, stops the run with `runner_direct_wss_failed`. |
| `PAPERCLIP_RUNNER_CA_BUNDLE_PATH` | unset | Path, on the Paperclip server, to a CA bundle the remote Runner trusts when it connects to `PAPERCLIP_RUNNER_PUBLIC_URL`. It's only used with that address. If the file isn't there, the run stops with `runner_direct_wss_failed: configured runner CA bundle is unavailable`. |
| `PAPERCLIP_RUNNER_REMOTE_BINARY_PATH` | unset | Path, on the Paperclip server, to the Paperclip Runner daemon (`paperclip-runnerd`) that Paperclip copies to a remote machine, such as an SSH machine or a sandbox, when a [Paperclip Runner](../adapters/paperclip-runner.md) agent runs there. Without it, Paperclip uses a daemon from its own installation. For Codex and Claude agents, and for the Codex setup check, it must be an absolute path (otherwise the run stops with `PAPERCLIP_RUNNER_REMOTE_BINARY_PATH must be an absolute path`), and the daemon must be built for the remote machine's OS and architecture, or the run stops with `runner_remote_artifact_platform_mismatch`. |
| `PAPERCLIP_RUNNER_REMOTE_CODEX_PATH` | unset | Path, on the Paperclip server, to a `codex` binary that Paperclip copies to the remote machine for native Codex agents on Paperclip Runner. If the file isn't there, the run stops with `runner_remote_codex_artifact_unavailable`. Don't set it together with `PAPERCLIP_RUNNER_REMOTE_CODEX_NPM_SPEC`: that stops the run with `runner_remote_codex_source_conflict`. |
| `PAPERCLIP_RUNNER_REMOTE_CODEX_NPM_SPEC` | unset | npm package spec for installing Codex on the remote machine for native Codex agents on Paperclip Runner. Paperclip first looks for a Codex already installed there; if there's none, or it fails Paperclip's check, it runs `npm install` with this spec, and a failed install stops the run with `runner_remote_codex_install_failed`. When neither this nor `PAPERCLIP_RUNNER_REMOTE_CODEX_PATH` is set, Codex has to be installed on the remote machine already, or the run stops with `runner_remote_codex_artifact_unavailable`. Setting either variable also turns off the [model fallback](../adapters/paperclip-runner.md#sandbox-images-and-runtime-versions) for an old sandbox Codex. |
| `PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH` | unset; `/opt/paperclip-runner/provider-pack` in the Docker image | Directory, on the Paperclip server, holding the provider pack that Paperclip installs on a remote machine for [Paperclip Runner](../adapters/paperclip-runner.md) agents whose provider runs from it there. When a run needs a provider pack and Paperclip has none to use, for example because this path isn't a directory, the run stops with `runner_remote_provider_artifact_incompatible: configure PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH with the build-owned provider pack`. |
| `PAPERCLIP_RUNNER_REMOTE_RUNTIMES_PATH` | `/opt/paperclip-runner/remote-runtimes` | Directory on the Paperclip server that holds the macOS Runner binary and OpenCode provider pack, in a `darwin-arm64` subfolder. Paperclip uses them for an Apple Silicon Mac when an OpenCode agent on [Paperclip Runner](../adapters/paperclip-runner.md#new-codex-and-claude-agents-use-the-runner) runs there over SSH. It must be an absolute path. It isn't used when `PAPERCLIP_RUNNER_REMOTE_BINARY_PATH` is set, or when `PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH` is set to anything other than `/opt/paperclip-runner/provider-pack`. If the runtime is missing or doesn't verify, the run stops with `runner_remote_artifact_unavailable: install the Core image with its verified darwin-arm64 OpenCode runtime`. |
| `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_ENABLED` | on (unset) | Whether the server deletes old failover copies of native agent sessions. A session that runs in a remote sandbox keeps a copy of its harness state on the Paperclip host so a replacement sandbox can resume it, and one copy can reach several gigabytes. An hourly sweep deletes a copy once every task the session worked on has been done or cancelled for longer than `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_DAYS` and nothing still uses it. Reopening such a task starts a fresh agent session instead of resuming the old conversation. Set to `false` to keep every copy. |
| `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_DAYS` | `7` | How many days a native session's tasks must have been closed before its failover copy can be deleted. `0` is raised to `1`; a negative, empty, or non-numeric value falls back to the default. |
| `PAPERCLIP_NATIVE_HARNESS_BACKUP_EXPIRATION_DRY_RUN` | `false` | Set to `true` to have the sweep find and count the copies it would delete, and log the totals, without deleting anything or ending any session. |
| `PAPERCLIP_NATIVE_RUNNER_EVIDENCE_RETENTION_DAYS` | `7` | How many days the same sweep keeps the leftovers native sessions write to disk. These are the archived state of a session that started over with a fresh provider session, and quarantined state from a session that lost its authority. Nothing is removed while its session is starting, running, warm, or closing, and quarantined state that native cleanup itself set aside is always kept. Once quarantined state is gone, a later run of that session may start fresh instead of refusing to continue. `0` is raised to `1`; a negative, empty, or non-numeric value falls back to the default. The `_ENABLED` and `_DRY_RUN` switches above apply here too. |
| `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_ENABLED` | on (unset) | Whether the server deletes old per-run folders that native runs use to sync their workspace with a remote sandbox. A folder can hold seed archives of a gigabyte or more. It's removed once the run and its finalization have been settled for `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_DAYS` and no recovery or export still needs it. The sweep only runs on a server with `HEARTBEAT_SCHEDULER_ENABLED` on. Set to `false` to keep every folder. |
| `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_DAYS` | `7` | How many days a run must have been settled before its sync folder can be deleted. `0` is raised to `1`; a negative, empty, or non-numeric value falls back to the default. |
| `PAPERCLIP_NATIVE_WORKSPACE_SYNC_RETENTION_DRY_RUN` | `false` | Set to `true` to have the sweep only log what it would delete. |
| `PAPERCLIP_WORKSPACE_REAPER_COOLDOWN_DAYS` | `1` | How many days the terminal-workspace reaper waits after an issue tree becomes terminal before archiving its workspace. Someone can reopen the work inside this window. `0` disables the cooldown and restores immediate reaping; a negative or non-numeric value falls back to the default. (The default was `7` before workspace compaction arrived.) |
| `PAPERCLIP_WORKSPACE_COMPACTION_DELAY_HOURS` | `1` | How many hours after an issue tree becomes terminal the reaper removes regenerable files (installed dependencies, build output, tool caches) from its isolated worktree. The worktree, branch, and every source file stay. `0` compacts on the next sweep; a negative, empty, or non-numeric value falls back to the default. See [Workspaces → Automatic cleanup of finished work](../../guides/projects-workflow/workspaces.md#automatic-cleanup-of-finished-work). |
| `PAPERCLIP_WORKSPACE_COMPACTION_ENABLED` | on | Set to `false` to turn workspace compaction off. Any other value keeps it on. |
| `PAPERCLIP_PLUGIN_WORKSPACE_IDLE_EXPIRATION_DAYS` | `7` | How many days an open task's isolated Git worktree from a workspace plugin can go unused before the workspace reaper archives it and has the plugin remove it. A worktree the plugin reports as having uncommitted, untracked, or local-only changes, or work it can't recover from the remote or the base branch, is kept and checked again 24 hours later. A later run on the task can reopen the workspace. `0` turns idle expiration off; a negative, empty, or non-numeric value falls back to the default. |
| `PAPERCLIP_PLUGIN_WORKSPACE_IDLE_PRUNE_PER_SWEEP` | `8` | The most idle plugin workspaces one reaper sweep inspects and removes. The rest wait for a later sweep. `0` is raised to `1`; a negative, empty, or non-numeric value falls back to the default. |
| `PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED` | off | Set to `true` to let Paperclip remove Paperclip-owned isolated Git worktrees 24 hours after every task in their tree is done or cancelled, once it has proved their commits can be fetched again from upstream. A reopened task rebuilds the worktree at the exact saved commit. |
| `PAPERCLIP_GIT_CACHE_EXPIRATION_DRY_RUN` | on | While on, Git expiration only logs what it would remove. Set to `false` to let it actually delete. |
| `PAPERCLIP_GIT_BASE_EXPIRATION_ENABLED` | off | Set to `true` to also remove a task's private source clone once every workspace using it has expired and its contents are verified reproducible. Shared project clones are never removed. |
| `PAPERCLIP_GIT_RESTORE_POINTS_ENABLED` | off | Set to `true` to let Git expiration save a worktree's unsaved work (uncommitted changes, untracked files, unpushed commits, and non-regenerable ignored files, but never untracked `.env` files) as an encrypted restore point before removing it, and to expire idle worktrees of open tasks. Only takes effect while `PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED` is `true`. With S3 storage, `PAPERCLIP_SECRETS_MASTER_KEY` must be set, or worktrees that need a restore point stay on disk. See [Workspaces → Restore points for unsaved work](../../guides/projects-workflow/workspaces.md#restore-points-for-unsaved-work). |
| `PAPERCLIP_GIT_RESTORE_POINT_TERMINAL_DELAY_DAYS` | `3` | How many days every task in the tree that uses the worktree must have been done or cancelled before a worktree that needs a restore point is saved and removed. `0` means no extra delay; a negative, empty, or non-numeric value falls back to the default. |
| `PAPERCLIP_GIT_RESTORE_POINT_IDLE_DAYS` | `7` | How many days an open task's isolated worktree can sit with no task, workspace, or run activity before it's removed, with a restore point if it has unsaved work. `0` turns idle expiration off; a negative, empty, or non-numeric value falls back to the default. |
| `PAPERCLIP_GIT_RESTORE_POINT_RETENTION_DAYS` | `90` | How many days after the task tree was last done or cancelled a restore point is kept before it's deleted. A task reopened after that gets a fresh worktree on its branch and a warning comment. `0` is raised to `1`; a negative, empty, or non-numeric value falls back to the default. |
| `PAPERCLIP_TASK_DIRECTORY_RETENTION_ENABLED` | off | Set to `true` to let Paperclip reclaim plain task directories (tasks with no project repository, under the instance's `isolated-workspaces` folder). A finished directory is saved to an encrypted restore point and removed once its task tree has been done or cancelled for `PAPERCLIP_GIT_RESTORE_POINT_TERMINAL_DELAY_DAYS`, then restored when the task reopens. That part needs `PAPERCLIP_GIT_RESTORE_POINTS_ENABLED=true`; Git expiration doesn't have to be on. Orphaned directories are deleted after the grace period. See [Workspaces → Task directories without a repository](../../guides/projects-workflow/workspaces.md#task-directories-without-a-repository). |
| `PAPERCLIP_TASK_DIRECTORY_RETENTION_DRY_RUN` | on | While on, task directory retention only logs what it would save and remove. Set to `false` to let it actually delete. |
| `PAPERCLIP_TASK_DIRECTORY_ORPHAN_GRACE_DAYS` | `7` | How many days a task directory with no live workspace must sit untouched, with its task tree closed, before it's deleted. `0` is raised to `1`; a negative, empty, or non-numeric value falls back to the default. |
| `PAPERCLIP_ISOLATED_SOURCE_REHOME_ENABLED` | off | Set to `true` to move open isolated workspaces that still have their own private repository clone onto the project's shared clone, then delete the private clone once nothing else uses it. Only takes effect while `PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED` is `true`. |
| `PAPERCLIP_ISOLATED_SOURCE_REHOME_DRY_RUN` | off | Set to `true` to have the re-home only log what it would move. |
| `PAPERCLIP_NESTED_CLONE_MIGRATION_ENABLED` | off | Set to `true` to convert standalone clones of extra project repositories (under `.paperclip-repositories/`) in open workspaces into worktrees of the project's shared clone, keeping their branches and local history, then delete the standalone clones. |
| `PAPERCLIP_NESTED_CLONE_MIGRATION_DRY_RUN` | off | Set to `true` to have the migration only log what it would convert. |
| `PAPERCLIP_SKILL_PACKAGE_STORAGE_ENABLED` | on | Company skill package contents are kept in the configured storage provider, and packages still saved in the database move there in the background. Set to `false` only during a rolling upgrade while some servers run an older version: it stops new package writes to storage and pauses the move. See [Storage → Company skill packages](./storage.md#company-skill-packages). |
| `PAPERCLIP_DB_BACKUP_IDLE_CHECKPOINT_ENABLED` | off | Set to `1` on an instance with automatic database backups so it can still sleep when idle: the server takes and verifies a fresh backup as the final check before it reports the instance quiet, and refuses sleep if that backup fails. Keep the database and backup volume attached across sleep. |
| `PAPERCLIP_CONTROLLER_INSTANCE_LEASE` | on | Each server boot holds a lease in the database while it owns in-progress work, so a newer server can recover work left by a replaced or crashed one. If a server can't renew its lease for about 60 seconds while holding work (for example, the database was unreachable), it logs a fatal error and exits with code 1 so another server can take the work over. Run Paperclip under a supervisor that restarts it. Set to exactly `off` to turn the lease off. |
| `PAPERCLIP_REATTACH_PHASE_CAP_MS` | `180000` (3 minutes) | The longest time, in milliseconds, a server holds back new runs and its assigned-work recovery sweep while it reattaches live runs a previous server left behind, counted from when the last of those runs became claimable. The phase ends early once there's nothing left to reattach or every run has settled. Values are clamped to 5000–600000; `0` or less turns the phase off, and a blank or non-numeric value uses the default. |
| `PAPERCLIP_DB_RESPONSE_CAPTURE_WINDOW` | unset | Diagnostic only. Set to a UTC time window, `<start>/<end>` in ISO form such as `2026-11-17T10:00:00Z/2026-11-17T10:01:00Z`, to log row counts, timings, and sampled response sizes for the server's database queries during that window. The window can be at most 60 seconds long, must end in the future, and must start within the next 30 minutes; any other value is ignored. |
| `PAPERCLIP_ISSUE_PRIVACY_MODE` | `enforce` | How private tasks and projects are enforced. `enforce` hides them from anyone without access. `shadow` only logs the reads it would deny, and `off` skips the check; use those two only to diagnose a rollout, never when private tasks must stay confidential. |
| `PAPERCLIP_MEMBERSHIP_READ_CACHE_TTL_MS` | `5000` | How long, in milliseconds, the server reuses a read of company memberships, permission grants, and instance admin roles. Set to `0` to turn the cache off. A negative or non-numeric value falls back to the default. |
| `PAPERCLIP_NATIVE_MCP_STDIO` | unset | Set on the **execution host**, not in task environments: a JSON array of local stdio MCP server bindings (`name`, `command`, `args`, `env`, `sha256`, `serialResource`) that Paperclip Runner offers to native sessions. Each command is checked against its digest before it runs. Read-only sessions leave these tools out. See [Local MCP tools on the execution host](../adapters/paperclip-runner.md#local-mcp-tools-on-the-execution-host). |
| `PAPERCLIP_NATIVE_MCP_PROXY` | unset | Set on the execution host together with `PAPERCLIP_NATIVE_MCP_STDIO`: the path of the assigned Paperclip Runner executable. Neither variable is passed into configurable task environments or provider shells. |
| `PAPERCLIP_RUNNER_PUBLIC_URL` | unset | The `wss:` address a [Paperclip Runner](../adapters/paperclip-runner.md) on a remote machine, such as an SSH machine, connects back to this server on. Paperclip adds the run's own path to it. It's needed when a remote environment other than a Daytona sandbox doesn't offer the sandbox provider's own WebSocket ingress; without either, the run stops with `runner_transport_ineligible`. An address that isn't `wss:`, or that has a user name, password, query string or fragment, stops the run with `runner_direct_wss_failed`. |
| `PAPERCLIP_RUNNER_CA_BUNDLE_PATH` | unset | Path to a CA bundle the remote Runner trusts when it connects to `PAPERCLIP_RUNNER_PUBLIC_URL`. It's only used with that address. |
| `PAPERCLIP_RUNNER_REMOTE_BINARY_PATH` | unset | Absolute path, on the Paperclip server, to the Runner daemon Paperclip copies to a remote machine, in place of the one it would otherwise use. For remote Codex and Claude runs, a relative path is refused, and a daemon built for a different platform stops the run with `runner_remote_artifact_platform_mismatch`. |
| `PAPERCLIP_RUNNER_REMOTE_CODEX_PATH` | unset | Path, on the Paperclip server, to a `codex` binary that Paperclip copies to the remote machine for native Codex agents on Paperclip Runner. If the file isn't there, the run stops with `runner_remote_codex_artifact_unavailable`. Don't set it together with `PAPERCLIP_RUNNER_REMOTE_CODEX_NPM_SPEC`: that stops the run with `runner_remote_codex_source_conflict`. |
| `PAPERCLIP_RUNNER_REMOTE_CODEX_NPM_SPEC` | unset | npm package spec for installing Codex on the remote machine for native Codex agents on Paperclip Runner. Paperclip first looks for a Codex already installed there; if there's none, or it fails Paperclip's check, it runs `npm install` with this spec, and a failed install stops the run with `runner_remote_codex_install_failed`. When neither this nor `PAPERCLIP_RUNNER_REMOTE_CODEX_PATH` is set, Codex has to be installed on the remote machine already, or the run stops with `runner_remote_codex_artifact_unavailable`. |
| `PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH` | unset | Path, on the Paperclip server, to a provider pack directory that Paperclip uploads to the remote machine in place of the one it bundles. If it doesn't point at a directory, the run stops with `runner_remote_provider_artifact_incompatible`. |

> **Note:** `DATABASE_URL` is the main switch between the embedded database and external PostgreSQL.

---

## Deployment And Auth

These variables matter most once you move beyond a default local install.

| Variable | Meaning |
|---|---|
| `PAPERCLIP_PUBLIC_URL` | Canonical public URL for invites, redirects, and auth origin wiring. |
| `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` | Optional HTTPS origin that chat providers such as Slack call back on, for when those callbacks reach your server on a different address from the board. It must be an origin only, with no credentials, path, query, or fragment; anything else stops the server at startup. Unset, callbacks use the board's public address. It's used only to build provider callback URLs, never for board links or sign-in. Telegram receives messages by long polling, with no callback, when neither this variable nor a board public address is set, or when it's unset and the board's address is a loopback `http://` address such as `http://localhost:3100` or isn't HTTPS on port 443, 80, 88, or 8443. Otherwise Paperclip registers a Telegram webhook on this address (or, unset, the board's). When this variable is set to HTTPS on any other port, connecting Telegram fails. With `private` exposure, its hostname must also pass the hostname check: list it in `PAPERCLIP_ALLOWED_HOSTNAMES` unless it's the same hostname as the board's public address (which is always allowed), or the check answers the provider's callbacks with `403` before they reach the webhook. That check reads the `Host` header, or `X-Forwarded-Host` when the connection comes from a proxy that `TRUST_PROXY` trusts; then it's the forwarded hostname that has to be allowed. See [HTTPS → Let connections receive public webhooks](https.md#let-connections-receive-public-webhooks). |
| `PAPERCLIP_MCP_AUTHORIZATION_ORIGIN` | Optional second HTTPS origin for the public MCP server's browser pages: the advertised authorization endpoint, consent pages, and device verification pages. Use it when an MCP client's browser can't reach the `PAPERCLIP_PUBLIC_URL` host but can reach another trusted ingress for the same instance. The MCP resource, issuer, and token endpoint stay on `PAPERCLIP_PUBLIC_URL`. Plain HTTP is accepted only for loopback hosts. |
| `PAPERCLIP_AUTH_PUBLIC_BASE_URL` | Explicit auth base URL when you want Better Auth to use a fixed public origin. Include the scheme (`https://`). When the server picks the API URL it hands to agents (`PAPERCLIP_API_URL`), a value written as plain `host:port` is treated as unset and the server falls back to its derived URLs instead of failing to start. |
| `BETTER_AUTH_URL` | Alternate Better Auth base URL input. |
| `BETTER_AUTH_SECRET` | Signing secret for Better Auth sessions and tokens. Falls back to `PAPERCLIP_AGENT_JWT_SECRET` when unset; the server refuses to start if neither is configured. For local development the `.env.example` ships `paperclip-dev-secret`. |
| `BETTER_AUTH_BASE_URL` | Alternate Better Auth base URL input used by some deployments. |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Comma-separated allowlist of trusted auth origins. |
| `PAPERCLIP_AGENT_JWT_SECRET` | Secret used to mint agent API JWTs. Required for local adapter auth. |
| `PAPERCLIP_AGENT_JWT_TTL_SECONDS` | Agent JWT lifetime in seconds. |
| `PAPERCLIP_AGENT_JWT_ISSUER` | Agent JWT issuer. |
| `PAPERCLIP_AGENT_JWT_AUDIENCE` | Agent JWT audience. |
| `PAPERCLIP_TOOL_ACTION_SIGNING_SECRET` | Signing secret for tool action approvals. Unlike `BETTER_AUTH_SECRET` it has no fallback — if it is unset, the server cannot issue signed tool action approvals and raises `ToolActionSigningSecretMissingError`. Set it in the instance's own environment; worktrees inherit it from `.paperclip/.env`. For local development the `.env.example` ships `paperclip-dev-tool-action-signing-secret-change-me`. `docker/docker-compose.quickstart.yml` and `docker/docker-compose.yml` pass it through to the container. |
| `PAPERCLIP_AUTH_DISABLE_PASSWORD` | Set to `true` to turn off email-and-password accounts. Password sign-up, sign-in, password reset, and password change requests under `/api/auth` then answer `404` with `Not found`. Unless the instance sends people to an external sign-in page, the sign-in page still shows its email and password form, and submitting it shows *Not found* under the form. |
| `PAPERCLIP_LOCAL_OPERATOR_CREDENTIAL` | On a `local_trusted` instance, makes implicit board access also require the local operator credential, which a browser gets from [`paperclipai open`](../cli/setup-commands.md#paperclipai-open). `required`, `require`, `on`, `true`, `1`, or `yes` turns it on; `off`, `false`, `0`, or `no` turns it off. Unset means off. Any other value, including an empty one, turns it on and logs a warning. See [Deployment modes → Require the operator credential](deployment-modes.md#require-the-operator-credential). |
| `PAPERCLIP_OPEN_ON_LISTEN` | Set to `true` to have the server open the board in your browser once it's listening. When a `local_trusted` instance requires the operator credential, it opens a one-time sign-in link instead of the plain address. |
| `PAPERCLIP_UI_CSP_MODE` | How the board's HTML pages send their Content-Security-Policy: `enforce` (the default) sends `Content-Security-Policy`, `report-only` sends `Content-Security-Policy-Report-Only`, and `off` sends no policy. Any other value counts as `enforce`. |
| `PAPERCLIP_UI_CSP_EXTRA_SOURCES` | Extra sources for the board's Content-Security-Policy, as directive names followed by sources. See [Extending the board's Content-Security-Policy](#extending-the-boards-content-security-policy). |

Related deployment variables:

| Variable | Meaning |
|---|---|
| `PAPERCLIP_DEPLOYMENT_EXPOSURE` | Exposure policy override, typically `private` or `public` in authenticated mode. |
| `PAPERCLIP_AUTH_BASE_URL_MODE` | Base URL handling mode, such as `auto` or `explicit`. |
| `PAPERCLIP_ALLOWED_HOSTNAMES` | Comma-separated hostnames the server accepts when exposure is `private`, which every `local_trusted` instance is. With `public` exposure the hostname check is off. |
| `TRUST_PROXY` | How much to trust the `X-Forwarded-For` header when the server sits behind a reverse proxy or load balancer. Defaults to unset (trust nothing). See below. |

> **Tip:** If `paperclipai doctor` is failing on hostnames, redirects, or auth origins, inspect this group first.

### Trusting a reverse proxy (`TRUST_PROXY`)

When you run Paperclip behind a load balancer or reverse proxy (nginx, Caddy, a cloud LB), the real client IP arrives in the `X-Forwarded-For` header rather than on the socket. `TRUST_PROXY` tells the server how far to trust that header so `req.ip` and rate-limiting see the actual client instead of your proxy.

The default is **unset**, which trusts nothing — the safe choice, because an untrusted client can otherwise spoof its address by sending its own `X-Forwarded-For`. Only opt in when there really is a proxy in front of the server.

Accepted values:

| Value | Meaning |
|---|---|
| unset, `""`, `false`, `0` | Trust nothing. The default. |
| `true` | Trust the header unconditionally. **Unsafe** unless the server is unreachable except through your proxy. |
| a positive integer (e.g. `1`) | Trust that many proxy hops. Use `1` for a single LB in front of the server. |
| a comma-separated list | Trust specific sources by named subnet (`loopback`, `linklocal`, `uniquelocal`) or CIDR (e.g. `10.0.0.0/8`, `fd00::/8`). |

The same setting decides which hostname the `private`-exposure hostname check sees. It uses `X-Forwarded-Host` only when the connecting address is one `TRUST_PROXY` trusts, and the `Host` header otherwise. With `TRUST_PROXY` unset, the check ignores `X-Forwarded-Host`, so it's the `Host` header your proxy passes on that has to be allowed.

A malformed value (a stray sign, leading zeros, or an unrecognised token) makes the server **refuse to start** with an explanatory error, so a typo fails loudly rather than silently disabling proxy trust. After setting it, confirm `req.ip` in the request log matches the real client IP through your proxy.

### Extending the board's Content-Security-Policy

Does your board need to load something from, or connect to, an origin its Content-Security-Policy doesn't list? Add that origin with `PAPERCLIP_UI_CSP_EXTRA_SOURCES`. Write one directive name followed by its sources, and separate directives with `;`:

```sh
PAPERCLIP_UI_CSP_EXTRA_SOURCES="connect-src https://a.example; img-src https://b.example"
```

You can extend `connect-src`, `font-src`, `form-action`, `frame-src`, `img-src`, `media-src`, `script-src`, `style-src`, and `worker-src`. Paperclip adds your sources to the ones that directive already has.

Paperclip skips an entry whose directive isn't in that list, and skips any single source it can't parse or that is an `'unsafe-…'` keyword while keeping the entry's other sources. Each skip logs `[paperclip] Ignoring invalid PAPERCLIP_UI_CSP_EXTRA_SOURCES entry: <entry>`.

---

## Cloud-Managed Instances

| Variable | Default | Meaning |
|---|---|---|
| `PAPERCLIP_MANAGED_CONFIG` | unset (self-hosted) | Set only by the Paperclip Cloud harness. Holds one JSON document describing which experimental feature flags the harness manages for this instance, the plugin keys it declares for auto-install, and optionally the environments it provisions for you at boot (one sandbox, plus any number of plugin environments), the process variables a plugin may read, and the companies a plugin serves without saved configuration. **Absent** means self-hosted: no overlay, no behavior change. **Present but blank, or malformed, makes the server refuse to start.** |
| `PAPERCLIP_AVAILABLE_HARNESSES` | unset | A JSON array of harness IDs, such as `["claude_local","codex_local"]`, that limits which harnesses the web app offers when you add, import, or configure an agent. An ID covers its harness on both runners, so `codex_local` also allows Codex on Paperclip Runner. **Unset** leaves the choices as they are. An **empty array** allows none, and so does a value that isn't a JSON array of at most 128 IDs made of lowercase letters, digits, `_`, `:`, and `-`, starting with a letter; the server logs a warning when it ignores a value. The app reads the list from `availableHarnesses` in `GET /api/health`. |
| `PAPERCLIP_NATIVE_CONNECTOR_YIELD_OVERRIDES` | unset | Read only on a Cloud-managed instance. A JSON object that maps connector slugs to `"native"` or `"yield"`, such as `{"slack":"yield"}`. `native` keeps new setup of that connector on Paperclip's own connector. `yield` lets Paperclip offer new setup through an [MCP aggregator](../../connectors/mcp-aggregators.md) instead, even for a connector that prefers its own setup, as long as every way to set the connector up needs an OAuth app you create with the provider. If the value is invalid, the server logs a warning and uses each connector's default. |

You don't set this variable yourself. It exists so that a hosted instance gets its feature configuration from the fleet that runs it rather than from its own database, and it's documented here so you can recognise it in a running container's environment.

The value is a single JSON document:

```json
{
  "v": 1,
  "mode": "cloud",
  "catalogVersion": "2026.720.0",
  "features": { "enableApps": false, "enableChatConnectors": true },
  "plugins": { "autoInstall": ["daytona", "remote-host"] },
  "environments": [
    { "name": "Daytona", "provider": "daytona", "config": { "target": "us" } },
    {
      "name": "Remote Host",
      "driver": "plugin",
      "pluginKey": "example.remote-host-plugin",
      "driverKey": "tasks",
      "driverConfig": {},
      "instanceDefault": true
    }
  ]
}
```

Seven top-level keys are allowed — `v`, `mode`, `catalogVersion`, `features`, `plugins`, `environments`, and `visibleExperimentalSettings` — and anything else makes the server refuse to start.

Five of them are required: `v`, `mode`, `catalogVersion`, `features`, and `plugins.autoInstall`, though `features` may be `{}` and `plugins.autoInstall` may be `[]`. `mode` is always `"cloud"`, and `catalogVersion` records the feature-catalog version the document was validated against.

`environments` is **optional**: leave it out and the managed configuration provisions no environment. That's different from a missing `features` or `plugins.autoInstall`, which stops the server at startup. If you include it, a malformed entry in it stops the server at startup too. [The sandbox environment it provisions](#the-sandbox-environment-it-provisions) and [Plugin environments](#plugin-environments) below have the details.

`visibleExperimentalSettings` is optional too. It's an array of experimental feature keys, such as `["enableTeams"]`, that works like [`PAPERCLIP_VISIBLE_EXPERIMENTAL_SETTINGS`](#operator-settings-controls) and takes its place when present. A flag on the list that `features` sets to `false` isn't locked, so it can be turned on from **Settings → Experimental**.

### It fails closed

Only an **absent** variable means self-hosted. Everything else is treated as a harness misconfiguration and stops the server at startup with a precise error, so a truncated or mistyped document can never silently drop a control that was supposed to be in force. The server refuses to start when the variable is:

- set but blank (unset it entirely for self-hosted mode)
- not valid JSON, or not a JSON object
- carrying an unknown top-level key, or a `v` other than `1`, or a `mode` other than `"cloud"`
- missing `features` or `plugins.autoInstall`
- naming a feature key this build doesn't have, or one whose feature-catalog tier isn't `managed` (the retired `enableCases` and `enablePipelines` keys are skipped when their value is a boolean)
- giving a non-boolean value for a feature, or a blank/duplicate plugin key
- carrying a malformed `plugins.workerEnv` or `plugins.enabledCompanies` section — see [Plugin variables and company access](#plugin-variables-and-company-access)
- carrying a `visibleExperimentalSettings` value that isn't an array, or an entry that's blank, has surrounding whitespace, isn't a string, or repeats another entry
- carrying a malformed `environments` section — more than one sandbox entry, a `driver` other than `"sandbox"` or `"plugin"` (an explicit `null` counts), an unknown key inside an entry, a blank or repeated `name`, a blank `provider`, a `provider` that isn't also listed in `plugins.autoInstall`, a `config` that sets `provider` itself, a `config` or `driverConfig` key that looks like a credential, or a plugin entry that breaks the rules in [Plugin environments](#plugin-environments)

### What it can and can't reach

`features` may only target the boolean feature-flag keys of the instance's experimental settings — the ones on **Settings → Experimental**. Server-managed bookkeeping fields (activation cutoffs, lookback hours) aren't booleans and are excluded by construction, so a managed document can't touch them.

On top of that, each flag carries a tier in the build's feature catalog: `preference` (a tenant's own taste setting the harness leaves alone), `managed` (the harness may set it), or `floor` (pinned in code). Only `managed` keys are accepted. A key whose tier differs in the running build is version skew between the document's `catalogVersion` and the app, and the server refuses to start rather than apply a control with mismatched semantics.

Paperclip publishes that tier map per release as a `feature-catalog.json` artifact — generated by `scripts/generate-feature-catalog.ts --version <catalogVersion>` — which the cloud harness imports and validates its feature writes against.

### Nothing is written to the database

The overlay is never persisted. The values are applied when settings are read, which means they re-assert on every read — a database restore or a hand-edited settings row cannot resurrect a capability the harness disabled.

In the UI, every key the overlay controls renders with a lock badge reading **Managed by Paperclip Cloud** and a disabled toggle. Self-hosted responses carry no managed keys at all, so every toggle stays editable. See [Experimental features](../../experimental/overview.md#if-a-toggle-is-locked) for the user-facing view.

### Updating it without a restart

The fleet can send a new document to a running server with `PUT /api/instance/managed-config` and a body of `{ "serialized": "<the JSON document as a string>" }`. Only the Paperclip Cloud control plane can call it: a request without its signed control assertion gets `403`, and one whose assertion doesn't verify gets `401`.

- **`plugins` and `environments` unchanged?** The server applies the new document in memory straight away and answers `200` with `{ "applied": true, "liveReloaded": true, "contentHash": "…" }`. Each company's activity log records `instance.managed_config.live_reloaded`.
- **`plugins` or `environments` changed?** Those are set up at boot, so nothing is applied. The answer is `409` with `restartRequired: true`, `reason: "boot_sections_changed"`, and the `changedSections` that differ (`plugins`, `environments`, or `pluginEnvironments`, the plugin entries in `environments`). Restart the server with the new value instead.
- **The server has no managed configuration?** `409` with `reason: "not_managed_instance"`.
- **Missing or malformed document?** `400`. The same checks as at startup apply, but the running server keeps its current document.

Like the variable itself, a live update is never written to the database.

### The sandbox environment it provisions

If you open **Settings → Instance settings → Environments** on a hosted instance and find a sandbox environment already waiting there — one you never created — the `environments` section is where it came from. The fleet declares it, and the server sets it up for you on boot so agents have somewhere to run without you wiring up a provider first.

The feature overlay above is read-time only, but this part is different: an entry provisions a real environment row you can see in the UI, and the server re-applies it on every boot. That's safe to repeat — the step is idempotent, so a restart refreshes the row rather than piling up duplicates.

An entry with no `driver` key, or with `"driver": "sandbox"`, is the sandbox entry. It looks like this:

```json
{
  "name": "Daytona",
  "description": "Managed sandboxes for agent runs",
  "provider": "daytona",
  "config": { "target": "us" }
}
```

- **`name`** is the display name of the environment row.
- **`description`** is optional. It mirrors the document, so dropping it later clears the description rather than pinning the old one forever.
- **`provider`** is the sandbox plugin's driver key — the same key the plugin uses in `plugins.autoInstall`, like `daytona` or `kubernetes`. It has to appear in that auto-install list too: on a managed instance the fleet is the only way a plugin gets installed, so an environment whose provider plugin isn't provisioned could never serve a run. That mismatch is caught at startup rather than at the first run.
- **`config`** is stored verbatim on the environment row and validated by the provider plugin when it acquires a lease. See [Sandbox Providers](../adapters/sandbox-providers.md) for the fields each provider accepts.

### One sandbox entry, and never any credentials

Two rules shape what this section is allowed to declare.

**At most one sandbox entry.** The database enforces a single Paperclip-managed sandbox row per instance (a partial unique index named `environments_managed_sandbox_idx`), and every sandbox entry provisions that one row — so a second one could never be satisfied and is rejected at parse time. For the same reason, a sandbox entry and a forced `PAPERCLIP_EXECUTION_MODE` are mutually exclusive: both claim the same row, and configuring both stops the server rather than letting boot order pick a winner. Plugin entries don't use that row, so a section with only plugin entries, or an empty `"environments": []`, sits alongside a forced execution mode without complaint.

**No secrets, ever.** A managed-config document carries no credentials, so any `config` or `driverConfig` key that *looks* like one — matching `api_key`, `apiKey`, `token`, `secret`, `password`, or `credential`, at any nesting depth, including inside arrays — is treated as a misrouted credential and refuses startup. Provider credentials reach a managed instance as ordinary process environment variables instead: every bundled sandbox provider falls back to its own documented variable, such as `DAYTONA_API_KEY`, when `config` leaves the key out.

### Plugin environments

This one is for hosting operators, the people running Paperclip instances for someone else. If your fleet's agents should run on a plugin's own environment driver, rather than in the single sandbox slot, you can declare it here and every instance gets it with no manual setup. Self-hosted instances have no managed document, so nothing here applies to them.

A plugin entry sits beside the sandbox entry, and you can declare as many as you need:

```json
{
  "name": "Remote Host",
  "description": "Agent computers for this instance",
  "driver": "plugin",
  "pluginKey": "example.remote-host-plugin",
  "driverKey": "tasks",
  "driverConfig": {},
  "instanceDefault": true
}
```

| Key | Required | Meaning |
|---|---|---|
| `name` | yes | Display name of the instance-level environment row. Must be unique across the section. |
| `description` | no | Non-empty text shown on the row. |
| `driver` | yes | Always `"plugin"` for these entries. |
| `pluginKey` | yes | The serving plugin's **manifest ID**, such as `example.remote-host-plugin`. This isn't its `plugins.autoInstall` catalog key. |
| `driverKey` | yes | The plugin's environment driver key. It starts with a lowercase letter or digit and contains only lowercase letters, digits, dots, hyphens, and underscores. |
| `driverConfig` | no | The driver's settings. Defaults to `{}`. The plugin validates it at boot with its own config check, and the [no-secrets rule](#one-sandbox-entry-and-never-any-credentials) applies. |
| `instanceDefault` | no | `true` asks this environment to fill an unset instance default. See below. |

The server refuses to start if a `pluginKey` isn't installed by any `plugins.autoInstall` catalog entry, if a `pluginKey` and `driverKey` pair appears twice, if more than one entry sets `instanceDefault`, or if a sandbox entry sets `instanceDefault`.

**Check the release first.** A release that understands plugin entries carries `server/src/services/managed-config-capabilities.json` listing the `pluginEnvironments` capability: `{ "schemaVersion": 1, "capabilities": ["pluginEnvironments"] }`. Read that file at the release commit before you send a plugin entry, because a build that doesn't accept one refuses to start.

**The instance default.** `instanceDefault: true` fills the default only when it's unset, names the local environment, or names one that's been deleted. A default that's already set is never changed, so existing instances keep theirs. The fill happens under a lock, right after that entry is provisioned at boot, and before the managed sandbox's own fill (which runs under `enableManagedSandboxOnly`). So on a new instance the plugin environment wins. If an active agent that follows the default hasn't been prepared by that plugin, the fill declines and the sandbox can fill as usual. Once filled, it's an ordinary setting that an admin can change, and nothing reverts it.

**The row is locked.** Each entry owns one instance-level row, badged **Managed by Paperclip**. On a cloud-managed instance, nobody can edit or delete it, instance admins included; attempts fail with "Platform-provisioned environments are platform-managed on cloud-managed instances" (`environment_platform_managed`). Unlike the managed sandbox, its environment variables aren't editable either, and API responses return them empty.

A few details about how the row is kept in step:

- **First boot adopts.** An existing unmarked row for the same plugin and driver is taken over instead of duplicated, so agents pointing at a hand-made row keep working.
- **Name clashes.** If no row can be adopted and another row already has the declared `name`, the entry fails and boot carries on without it. A row that's already this entry's keeps its current name when another row holds the declared one.
- **Removing an entry** stops the refreshes but never deletes or archives the row. It stays locked until an instance admin clears its `managedByPaperclip` and `managedPluginEnvironment` markers, with a metadata-only update setting them to `null` or `false`.

### Plugin variables and company access

Say the fleet provisions a plugin that needs a service address to do its job, and you want it working in a company where nobody has ever opened its settings. Two optional keys under `plugins` cover that:

```json
{
  "v": 1,
  "mode": "cloud",
  "catalogVersion": "2026.720.0",
  "features": {},
  "plugins": {
    "autoInstall": ["daytona", "example-extension"],
    "workerEnv": {
      "example-extension": ["EXAMPLE_ORIGIN", "EXAMPLE_CAPABILITY"]
    },
    "enabledCompanies": {
      "example-extension": ["3f2b8c1e-7a4d-4e9b-9c55-1d2e3f4a5b6c"]
    }
  }
}
```

Both are maps keyed by the same catalog key you list in `plugins.autoInstall`, not the plugin's manifest ID, and every key must also be listed there. A key that isn't, an empty list, or a duplicate entry refuses startup. So does any document carrying these keys on a build too old to know them, because `plugins` rejects unknown keys.

#### `plugins.workerEnv`: variables for one plugin

Plugin workers run with a scrubbed environment. `workerEnv` lets one named plugin read specific variables from the server's process environment. The document holds **names only**, so you set the values on the server as usual, and they stay out of the document and the database.

- Only the plugin with that key receives them.
- A variable that's unset or blank on the server is skipped, and the worker simply doesn't get it.
- Workers read the values when the server starts them, so a new value reaches the worker after a server restart.
- A grant gives the plugin no access to any company. That's what `enabledCompanies` is for.

Each name must match `^[A-Z][A-Z0-9_]*$`. The server also refuses to start, with `must not grant host credential or loader variable`, if a name:

- **Has a credential word in it.** That's any of `AWS`, `CREDENTIAL`, `CREDENTIALS`, `DATABASE`, `DSN`, `JWT`, `KEY`, `KEYS`, `PASSWORD`, `POSTGRES`, `PRIVATE`, `SECRET`, `SECRETS`, `SIGNING`, or `TOKEN` as a whole word, meaning at the start or end of the name or between underscores. `API_KEY`, `DATABASE_URL`, `AWS_REGION`, and `SENTRY_DSN` are refused. `MONKEY` and `TOKENS` aren't, because the match is on whole words.
- **Starts with a loader or database prefix.** That's `DB_`, `DYLD_`, `LD_`, or `NODE_`, which rules out `NODE_OPTIONS`, `LD_PRELOAD`, and `DB_HOST`.
- **Is exactly** `PATH` or `PAPERCLIP_MANAGED_CONFIG`.

The check catches mistakes, but it can't tell whether a value is sensitive. The plugin receives the real value in its own process, so only grant what you'd trust that plugin with. Give each variable a name of its own rather than reusing one the host already has.

#### `plugins.enabledCompanies`: serving a company with no saved config

Normally a plugin only gets [lifecycle events](../plugins/sdk.md#automatic-delivery-with-onresourcelifecycle) and [project instance secrets](../plugins/sdk.md#private-per-project-credentials) in companies where its configuration has been saved. Name a company here and both work there without that step.

Each entry must be a lowercase company UUID. A few limits are worth knowing:

- **Background worker calls aren't included.** A call from the plugin's `setup()`, timers, loops, or scheduled jobs that names this company is refused, usually with `company context is required`, until the plugin has a saved configuration for it. Read this company's events through lifecycle delivery instead. Calls that don't name a company aren't affected, such as `ctx.companies.list()`.
- **A company can still turn the plugin off.** A company that has disabled the plugin gets no events.
- **Unknown companies are ignored.** A valid UUID for a company that doesn't exist doesn't stop the server.
- **The document is the only record.** Like the rest of the document, the list is never saved, so a database restore can't bring back access the document removed. Adding a new company takes a new document and a restart.

Self-hosted instances have no managed document, so neither setting applies there.

### Uninstalling a plugin from the fleet

To take a plugin off your instances, list its catalog key in the optional `plugins.uninstall` array:

```json
"plugins": {
  "autoInstall": ["daytona"],
  "uninstall": ["example-extension"]
}
```

- **Check the release first.** Only a build whose `server/src/services/managed-config-capabilities.json` lists the `pluginUninstall` capability accepts the key. An older build refuses to start, because `plugins` rejects unknown keys.
- **Keys follow `autoInstall`.** Use the same catalog keys. The server refuses to start if a key is in both lists, or if an entry is blank, has surrounding whitespace, or repeats. A key the catalog doesn't know is logged and skipped.
- **It runs at startup.** Each listed plugin that's installed is uninstalled before the auto-install pass, and its connector connections are archived. Its data isn't removed. A plugin that isn't installed is skipped.
- **Its environments are archived.** Active environments that only the uninstalled plugin served are archived. Agents set to one of them go back to following the instance default. If the instance default was archived too, agents following it, and the default itself, move to the plugin environment marked `instanceDefault`; when there isn't one, no agent is moved.

### When the provider isn't ready

Provisioning waits for the bundled-plugin startup pass to finish, then checks that the entry's provider plugin is installed, `ready`, **and** running a live worker. A plugin whose record says `ready` but whose activation failed has no worker and can't serve a lease, so that check matters.

If the provider isn't up, Paperclip skips the entry rather than writing an active row — and if an earlier boot already provisioned one, it archives that row so run scheduling stops selecting an environment whose leases would fail. The server logs the reason and keeps booting; the cost is that this one environment is unavailable, not a fleet stuck in a crash loop.

Plugin entries follow the same path after the sandbox entry, with one more check: the plugin also has to declare the entry's driver. If the plugin is `ready` and declares the driver but its worker is down, the row comes back by itself the next time the worker reports ready, even if a restart replaced the worker. The exceptions are worth knowing:

- **The plugin rejects `driverConfig`.** Trying again can't help, so Paperclip logs it and leaves any row from an earlier boot as it was. Fix the document and restart.
- **The check fails while the worker is still running**, for example on a timeout. Any row from an earlier boot stays as it is, so agents keep a working environment, and Paperclip tries again.
- **Recovery never touches the instance default.** Only a successful ensure during boot can fill it.

Recovery is automatic in the common case. When the plugin record is `ready` and only its worker is down — a crash in restart-backoff — Paperclip listens for the worker manager to respawn it and re-runs the setup the moment it comes back, so the environment returns without anyone restarting the server. A missing or non-`ready` plugin needs the next healthy boot instead.

That's the same deliberate split you see elsewhere in the document: a **malformed** section refuses startup, while a **failed setup step** logs and boots degraded.

### Removing an entry doesn't remove the environment

Dropping the `environments` section, or the entry inside it, stops future refreshes — it does not delete or archive the environment row. This matches how `plugins.autoInstall` behaves ([Plugins](../../administration/plugins.md#what-it-wont-undo) covers the plugin side): runs may still hold leases against that environment, so withdrawing it is an explicit action someone takes, not a side effect of an edited document. The archiving described above is scoped to a provider that was declared but couldn't come up, never to an entry you removed.

---

## Secrets

| Variable | Meaning |
|---|---|
| `PAPERCLIP_SECRETS_MASTER_KEY` | 32-byte encryption key as base64, hex, or raw |
| `PAPERCLIP_SECRETS_MASTER_KEY_FILE` | Path to the local key file |
| `PAPERCLIP_SECRETS_STRICT_MODE` | Require secret refs for server-side env bindings. Does not apply to `paperclipai configure --section llm` or `config.llm.apiKey`. |

These values are covered in more detail in [Secrets](./secrets.md).

---

## Storage

| Variable | Meaning |
|---|---|
| `PAPERCLIP_STORAGE_PROVIDER` | Storage backend: `local_disk` or `s3`. On a self-hosted instance any other value is ignored, and the provider in the config file (or `local_disk`) is used; a Cloud-managed instance refuses to start when this is set to anything but `s3`, or when it's unset and the config file doesn't choose `s3`. To give one company its own bucket instead, see [A company's own bucket](storage.md#a-companys-own-bucket-experimental). |
| `PAPERCLIP_STORAGE_LOCAL_DIR` | Base directory for local-disk storage. |
| `PAPERCLIP_STORAGE_S3_BUCKET` | S3 bucket name. |
| `PAPERCLIP_STORAGE_S3_REGION` | S3 region. |
| `PAPERCLIP_STORAGE_S3_ENDPOINT` | Custom S3-compatible endpoint for MinIO, R2, and similar providers. |
| `PAPERCLIP_STORAGE_S3_PREFIX` | Optional object key prefix. |
| `PAPERCLIP_STORAGE_S3_FORCE_PATH_STYLE` | Enable path-style S3 requests when the provider needs them. |
| `PAPERCLIP_DURABLE_AGENT_FILES` | Set to `true` to keep agents' personal files in S3, with the current version recorded in Postgres. Needs `s3` storage and a one-time import of existing files. Removing it later doesn't move files back to disk. See [Storage → Opt-in: keep agent files in S3](storage.md#opt-in-keep-agent-files-in-s3). |
| `PAPERCLIP_COMPUTER_UPLOAD_MAX_BYTES` | Maximum size, in bytes, of one file you send to an agent's Paperclip Computer. Defaults to `10737418240` (10 GiB), which also applies when the value isn't a positive whole number. A larger file is refused with `413` and code `file_too_large`. See [Computer Transfers](../api/computer-transfers.md#create-an-upload-session). |
| `PAPERCLIP_IMPORT_ZIP_MAX_BYTES` | Maximum size, in bytes, of a company-import `.zip` upload. Defaults to `1073741824` (1 GB). Set it higher to accept larger packages, or lower to tighten the cap. Values are clamped to the range 1 byte – 64 GiB; anything non-numeric, fractional-to-zero, or out of range falls back to the 1 GB default. |
| `PAPERCLIP_ATTACHMENT_MAX_BYTES` | Maximum size, in bytes, of an asset upload (`POST /api/companies/{companyId}/assets/images`) or a task attachment (`POST /api/companies/{companyId}/issues/{issueId}/attachments`) other than a video. Defaults to `1073741824` (1 GB), which also applies when the value is `0` or not a number. Files that arrive or go out through chat and email channels, and task attachments in a company export or import, stay capped at 10 MB, or at this value when it's lower. |
| `PAPERCLIP_VIDEO_ATTACHMENT_MAX_BYTES` | Maximum size, in bytes, of a video attached to a task. When it's unset, a video can be as large as `PAPERCLIP_ATTACHMENT_MAX_BYTES` or 100 MB, whichever is larger, so 1 GB by default. |
| `PAPERCLIP_RECORD_ATTACHMENT_MAX_BYTES` | Maximum size, in bytes, of a record attachment upload (`POST /api/companies/{companyId}/records/{recordId}/attachments`). Defaults to `1073741824` (1 GB), which also applies when the value is `0` or not a number. |
| `PAPERCLIP_ALLOWED_ATTACHMENT_TYPES` | Comma-separated list of the file types Paperclip accepts on asset uploads (`POST /api/companies/{companyId}/assets/images`), task attachment uploads (`POST /api/companies/{companyId}/issues/{issueId}/attachments`), record attachment uploads (`POST /api/companies/{companyId}/records/{recordId}/attachments`), on files that arrive through chat and email channels, and on files sent out through chat channels. Each entry is an exact MIME type (`application/pdf`), a pattern ending in `/*` or `.*` (`image/*`), or `*` for any type, for example `image/*,application/pdf`. Your list replaces the default. Unset or empty keeps the default: PNG, JPEG, WebP, GIF, HEIC, and HEIF images; MPEG, MP4, Ogg, WAV, and WebM audio; MP4, M4V, WebM, QuickTime, and 3GP video; PDF, plain text, Markdown, CSV, JSON, HTML, and zip; and Word, Excel, PowerPoint, and OpenDocument (`.odt`, `.ods`, `.odp`) files. SVG images are accepted on asset, task attachment, and record attachment uploads either way. The server reads it at startup. |

---

## Scheduler

| Variable | Default | Meaning |
|---|---|---|
| `HEARTBEAT_SCHEDULER_ENABLED` | `true` | Enables or disables timer-based scheduling. |
| `HEARTBEAT_SCHEDULER_INTERVAL_MS` | `30000` | The scheduler's pacing and retry interval, in milliseconds. Agent timers, routines, and issue monitors aren't polled on this interval: they run at their saved due times. Agent timer passes are spaced at least this far apart, and a pass that leaves due work behind waits this long before the next one. Scheduled and background delivery work that failed, or still has items pending, is retried after this long. Values below `10000` are raised to `10000`. |

---

## Telemetry & Feedback Export

These variables control where the server forwards operator-submitted feedback (and the deprecated telemetry channel that backs the same export pipeline). They are read by `server/src/config.ts` and are only consulted when you want to ship feedback events off your instance to a separate collector.

| Variable | Default | Meaning |
|---|---|---|
| `PAPERCLIP_FEEDBACK_EXPORT_BACKEND_URL` | unset | URL of the external feedback collector. When set, the server forwards `paperclipai feedback` submissions to this endpoint. |
| `PAPERCLIP_FEEDBACK_EXPORT_BACKEND_TOKEN` | unset | Bearer token used to authenticate the forwarding request. |
| `PAPERCLIP_TELEMETRY_BACKEND_URL` | unset | Legacy alias for `PAPERCLIP_FEEDBACK_EXPORT_BACKEND_URL`. Honoured for backwards compatibility — set the feedback variant in new deployments. |
| `PAPERCLIP_TELEMETRY_BACKEND_TOKEN` | unset | Legacy alias for `PAPERCLIP_FEEDBACK_EXPORT_BACKEND_TOKEN`. |

If neither variable is set, feedback submissions are stored locally and never leave the instance.

### Turning off telemetry

Paperclip ships anonymized usage telemetry (which adapters you run, and similar coarse signals) that helps the project understand how Paperclip is used. When telemetry is on, the server also sends a `server.started` event at startup that records its operating system as `os_platform`. When a tool connection is created, changes status or is turned on or off, or finishes a call, it sends a `connection.created`, `connection.updated`, or `connection.invoked` event with coarse details such as the connector key, transport, and status. For a custom connector with a server address or a local command, these events also carry `server_domain`: the registrable domain of the address (`smithery.ai` for `mcp.smithery.ai`), `stdio` for a local command, or `private` for an IP address, a private name such as `.local`, or anything else that isn't a public internet domain. When an app becomes connected through Composio, Arcade, or Executor, it sends `connection.app_linked`, and when someone asks Composio to add an app or an agent's Arcade tool call needs sign-in first, `connection.app_requested`, with the provider and the app's catalog slug (or `other`).

It also sends a small set of product-path events, once per real change: `model.connected` (a new AI provider connection), `task.created`, `task.completed`, `task.blocked`, `plan.created`, `plan.approved`, and `artifact.created`. These carry only fixed codes, yes/no flags, and counts, such as who made the change (a person, an agent, or the system) or why a task is blocked. They never include a task title, a document body, a plan step, a connection or account name, an email, a URL, or a repository name. When an agent run fails, times out, or is interrupted, its run event also carries a `failure_cause` code from a fixed list, never the error text itself.

On a self-hosted instance, telemetry carries no personal data (Paperclip Cloud works differently; see [below](#paperclip-cloud-analytics-posthog)), and you can turn it off completely by setting either of these variables. Both are checked for the exact value `1`, and either one on its own disables telemetry.

| Variable | Meaning |
|---|---|
| `PAPERCLIP_TELEMETRY_DISABLED` | Set to `1` to disable Paperclip's anonymized telemetry. |
| `DO_NOT_TRACK` | The cross-tool [Console Do Not Track](https://consoledonottrack.com/) convention. Set to `1` to disable telemetry. |

To keep telemetry flowing to your own telemetry plugins but stop sending it to Paperclip's collector, set `PAPERCLIP_TELEMETRY_COLLECTOR_DISABLED` to `1` or `true` instead. The server then skips the `server.started` event too, and still hands events to active plugins that subscribe to telemetry. With `PAPERCLIP_TELEMETRY_DISABLED` set to `1` as well, neither the collector nor any plugin receives events.

### Paperclip Cloud analytics (PostHog)

Server telemetry no longer goes straight to PostHog. Paperclip hands its product and onboarding events to the server's active telemetry plugins instead. On a Cloud-managed stack with `PAPERCLIP_CLOUD_STACK_ID` set, each event is grouped under that stack ID.

> **Upgrading from an older release?** The direct PostHog sender is retired, so `PAPERCLIP_POSTHOG_PROJECT_TOKEN`, `PAPERCLIP_POSTHOG_HOST`, `PAPERCLIP_POSTHOG_ENVIRONMENT`, and `PAPERCLIP_POSTHOG_DIRECT` have no effect. You can remove them from your deployment.

Built-in browser analytics is retired: the board no longer gets a PostHog configuration from the server, so `PAPERCLIP_POSTHOG_BROWSER_ENABLED` and `PAPERCLIP_POSTHOG_REPLAY_ENABLED` have no effect. The PostHog proxy is gone too.

---

## Observability (OpenTelemetry)

Paperclip can emit distributed traces over OpenTelemetry (OTLP) so you can watch requests flow through the server in a tracing backend like Jaeger, Tempo, or Honeycomb. It is **opt-in and off by default** — nothing is loaded until you point it at a collector.

To turn it on, set `OTEL_EXPORTER_OTLP_ENDPOINT` and install the OpenTelemetry packages the server needs (`@opentelemetry/sdk-node`, `@opentelemetry/auto-instrumentations-node`, the exporter for your protocol, `@opentelemetry/resources`, and `@opentelemetry/semantic-conventions`). If the endpoint is set but the packages are missing, the server logs a one-line hint and keeps running without tracing.

| Variable | Default | Meaning |
|---|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | unset | OTLP collector endpoint. Setting it is the master switch that enables tracing. |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `grpc` | Exporter protocol: `grpc`, `http/protobuf`, or `http/json`. An unknown value logs a warning and falls back to `grpc`. |
| `OTEL_SERVICE_NAME` | `paperclip` | Service name reported on spans. |
| `OTEL_SERVICE_VERSION` | `unknown` | Service version reported on spans. |
| `PAPERCLIP_TRACING_INSTANCE_HOST` | unset | Set to `true` to add your instance's hostname, taken from `PAPERCLIP_PUBLIC_URL`, to every span as `paperclip.instance.host`. Nothing is added when `PAPERCLIP_PUBLIC_URL` is unset or isn't an `http` or `https` address. |

A bad endpoint or an unreachable collector never takes the server down — the SDK logs the failure and tracing simply stays off. On shutdown the server flushes buffered spans (with a short timeout) before exiting.

### Load metrics and work-signal logging

Two more switches help when you're measuring how a busy server copes. Both are off by default and are read once at startup, so restart the server after you change them.

| Variable | Default | Meaning |
|---|---|---|
| `PAPERCLIP_SERVER_METRICS` | off | Set to `true` (or `1`) to turn on the instance-admin [server metrics endpoint](../api/instance-admin.md#server-metrics), which reports one server process's CPU, event-loop, database and run-event load over about the last minute. `false` or `0` keeps it off. Any other value stops startup with an error. |
| `PAPERCLIP_DEBUG_WORK_SIGNALS` | unset | Diagnostic only. A comma-separated list of internal work-signal topics, each optionally followed by `:N`, for example `stranded-assignments:10,queued-run-dispatch`. For each listed topic the server writes JSON lines to stderr about the signals it sends and the recovery checks they trigger, with the calling code's stack on one signal in `N` (default 20). Lines carry internal IDs only (company, task, run), never secrets or user details, and each topic is capped at 10 lines a second per event, with a `suppressed` line counting what was dropped. Unset or empty turns it off completely. |

---

## Error reporting

Want unexpected server errors to land in your own error tracker? Paperclip doesn't bundle one. Instead, it hands errors to an external reporter that you register in the server process. With no reporter registered, nothing is reported and nothing breaks.

> **Upgrading?** `SENTRY_DSN_BACKEND`, `SENTRY_DSN_FRONTEND`, and `SENTRY_DSN` are no longer read, so setting them does nothing. To keep reporting to Sentry or another service, register a reporter that calls that service's SDK.

**Register a reporter.** Put an object on `globalThis[Symbol.for("paperclip.serverErrorReporter")]` from code that runs in the server process, such as a module you preload before Paperclip's entry point. Paperclip uses the object only when it has a `captureException(error, reference)` function. It receives errors that reach Paperclip's shared error handler and are answered with a `5xx` status, except some known outages, such as an unreachable secret vault. Errors that stop the server from starting can be reported too. These members are optional:

| Member | What Paperclip does with it |
|---|---|
| `ready` | A promise the server waits for during startup. If it rejects, the server logs a warning and starts anyway. |
| `captureRunFailure(event)` | Receives failed agent runs, when `PAPERCLIP_RUN_FAILURE_REPORTING` allows it. |
| `captureTaskInterruptionFailure(event)` | Receives task-interruption failures under the same setting. |
| `setRunLinkResolver(resolver)` | Gets a function that looks up a run's company, agent, and task, so your reporter can add links back to Paperclip. |
| `flush(timeoutMs)` | Called on shutdown so buffered events get sent. |

If one of these calls throws or returns a rejected promise, Paperclip logs it and carries on.

| Variable | Default | Meaning |
|---|---|---|
| `PAPERCLIP_RUN_FAILURE_REPORTING` | `off` | Whether failed agent runs are also reported. `off` sends none. `unexpected` sends failed, timed-out, and unexpectedly cancelled runs, leaving out known configuration, quota, and external-connection failures. `all` sends the known failures too. Missing or unrecognized values count as `off`. |
| `PAPERCLIP_SENTRY_RUN_FAILURES` | unset | Legacy name for `PAPERCLIP_RUN_FAILURE_REPORTING`, read only when that variable is unset or blank. |

A native run that's waiting to retry inside the same run isn't reported. It's reported once, only if the retry ends in a real failure.

The web app doesn't report errors to a service either. Its app-wide, page-level and dialog error boundaries can dispatch a `paperclip:browser-error` event on `window`, with the error in `detail.error`, when they catch an error. Some failed data requests are dispatched the same way.

---

## Operator Settings Controls

If you host Paperclip for other people, these variables let you shape which settings surfaces your users see and what the defaults are. Paperclip reads their values from the environment and never writes them to the database. See [Instance Settings](../../administration/settings.md) for the full walkthrough.

| Variable | Default | Meaning |
|---|---|---|
| `PAPERCLIP_HIDDEN_SETTINGS` | unset | Comma-separated list of settings-surface keys to hide from the UI — instance pages, company pages (Members, Invites, Secrets, Export, Import), individual sections and tabs, and individual experimental flags. Some keys also floor their mutation API with a `403`; the rest hide UI only. Use `instance.experimental.*` to hide every experimental toggle, and add `!instance.experimental.<key>` entries to keep specific ones visible. Unknown keys are warned about and ignored, so one list can roll across a fleet of mixed app versions. |
| `PAPERCLIP_VISIBLE_EXPERIMENTAL_SETTINGS` | unset | Comma-separated list of experimental feature keys, such as `enableTeams,enableCodeMode`, that stay visible on **Settings → Experimental** even when `PAPERCLIP_HIDDEN_SETTINGS` hides them. The list wins over hidden entries, including a hidden `instance.experimental` page: the page stays visible and shows only the listed toggles. Unknown keys are warned about and ignored, and a list with no known key leaves `PAPERCLIP_HIDDEN_SETTINGS` as written. On a Cloud-managed instance, a `visibleExperimentalSettings` list in [`PAPERCLIP_MANAGED_CONFIG`](#cloud-managed-instances) takes its place when present. |
| `PAPERCLIP_SETTING_DEFAULTS` | unset | JSON object that replaces the schema default of selected instance settings, e.g. `{"feedbackDataSharingPreference":"allowed"}`. An explicit user choice always wins; only values still sitting at the schema default resolve to yours. Malformed JSON or an invalid value for a known field stops the server from booting; unknown field names are warned about and ignored. |

---

## Agent Runtime

The server injects these variables into agent processes when it starts a run:

| Variable | Always set? | Meaning |
|---|---|---|
| `PAPERCLIP_AGENT_ID` | yes | Agent ID. |
| `AGENT_HOME` | supported managed runs | Writable copy of the agent's persistent files. It is separate from the task workspace, `HOME`, and `CODEX_HOME`; see [Agent files](../../guides/org/agents.md#agent-files-persist-across-tasks). |
| `PAPERCLIP_AGENT_KEY_ID` | supported managed runs | Persistent Ed25519 public-key fingerprint. Assigned by Paperclip; configured values cannot override it. |
| `PAPERCLIP_AGENT_PUBLIC_KEY` | supported managed runs | Multiline public key in PEM format. |
| `PAPERCLIP_AGENT_PRIVATE_KEY` | supported managed runs | Multiline private PEM. Managed remote runtimes receive it too; trust the host with that identity. Independently hosted HTTP/gateway agents do not receive it. |
| `PAPERCLIP_COMPANY_ID` | yes | Company ID. |
| `PAPERCLIP_API_URL` | yes | Paperclip API base URL. |
| `PAPERCLIP_API_KEY` | local adapters | Short-lived JWT for API auth. Use as `Authorization: Bearer $PAPERCLIP_API_KEY`. For non-local adapters, the operator sets this in adapter config. |
| `PAPERCLIP_RUN_ID` | yes | Current heartbeat run ID. Pass back as the `X-Paperclip-Run-Id` header on any request that mutates an issue, so server-side audit log entries link to this run. |
| `PAPERCLIP_TASK_ID` | wake-driven | Issue that triggered the wake. Empty for scheduled or unsolicited wakes. |
| `PAPERCLIP_WAKE_REASON` | wake-driven | Why this run was triggered. See enum below. |
| `PAPERCLIP_WAKE_COMMENT_ID` | comment wakes | Specific comment that triggered the wake (set with `issue_commented`). |
| `PAPERCLIP_WAKE_PAYLOAD_JSON` | retired | No longer set. The wake context (the issue summary and the new comments) now travels in the run prompt instead, because a copy in the environment could exceed the operating system's process-launch limits. Paperclip also rejects this key if you put it in an adapter's `env` config. |
| `PAPERCLIP_APPROVAL_ID` | approval wakes | Resolved approval ID. |
| `PAPERCLIP_APPROVAL_STATUS` | approval wakes | Approval decision. |
| `PAPERCLIP_LINKED_ISSUE_IDS` | optional | Comma-separated linked issue IDs. |

Use these values when your agent runtime needs to authenticate back to Paperclip or understand what context triggered the run.

See [Agent cryptographic identity](../../guides/org/agent-identity.md) for provisioning, signing, and recovery. Back up the database and its matching secrets encryption key to preserve identities.

### `PAPERCLIP_WAKE_REASON` values

| Value | When it fires |
|---|---|
| `issue_assigned` | A task was newly assigned to this agent. |
| `issue_commented` | A new comment was posted on an issue this agent owns. The triggering comment id is in `PAPERCLIP_WAKE_COMMENT_ID`. |
| `issue_comment_mentioned` | Retired. @-mentions are context only and no longer wake the mentioned agent, so new runs don't carry this reason; a wake request that still uses it is ignored. You may still see it on older runs. |
| `issue_blockers_resolved` | Every issue listed in this issue's `blockedBy` reached `done`. |
| `issue_children_completed` | All direct children of this issue reached a terminal state (`done` or `cancelled`). |
| `approval_resolved` | An approval the agent requested was approved or rejected. `PAPERCLIP_APPROVAL_ID` and `PAPERCLIP_APPROVAL_STATUS` are populated. |
| `scheduled` | A scheduled run from the heartbeat scheduler or a routine cron. |
| `assignment` | Generic assignment-triggered run with no more specific reason. |

When Paperclip realizes an execution workspace, it can also inject workspace-specific variables such as:

- `PAPERCLIP_WORKSPACE_CWD`
- `PAPERCLIP_WORKSPACE_PATH`
- `PAPERCLIP_WORKSPACE_REPO_ROOT`
- `PAPERCLIP_WORKSPACE_BRANCH`
- `PAPERCLIP_PROJECT_ID`
- `PAPERCLIP_ISSUE_ID`

Those are mainly useful for adapter authors and agent-side tooling that need direct access to the resolved execution workspace.

> **Audit trail:** Every mutating API request from an agent run should include the `X-Paperclip-Run-Id: $PAPERCLIP_RUN_ID` header. The server uses it to attribute issue updates, comments, checkouts, and subtasks to the heartbeat run that produced them. Read-only requests do not require it.

### How `PAPERCLIP_*` env bindings reach the run

You can define your own environment variables on an agent, project, routine, or adapter config, and they flow into the run environment — including ones you deliberately name with a `PAPERCLIP_` prefix (for example a secret called `PAPERCLIP_CLOUD_PROD_PROVIDER_RAILWAY_TOKEN`). The server applies one simple policy when it builds each run's environment:

- **`PAPERCLIP_API_KEY` is never accepted** from your agent, project, routine, or adapter config. The harness mints a short-lived run token for every run, and that minted token is the only source of `PAPERCLIP_API_KEY`.
- **Harness-assigned runtime variables always win.** The variables Paperclip sets for the run itself (like `PAPERCLIP_RUN_ID`, `PAPERCLIP_AGENT_ID`, and the wake/workspace variables above) take precedence over any same-named binding you define, so you cannot accidentally shadow them.
- **Every other `PAPERCLIP_*` binding flows through** to the run environment just like a variable with no prefix. Naming a value with the `PAPERCLIP_` prefix no longer causes it to be dropped.

> **Upgrade note (v2026.722.0):** Earlier releases stripped *every* `PAPERCLIP_`-prefixed binding before resolving the run environment, which silently dropped custom secrets you had named with that prefix — those now pass through as expected. In the same change, a static `PAPERCLIP_API_KEY` you set in adapter or config env to override the run token no longer has any effect. If you relied on that override, drop it: the harness-minted run token is now the only source of the run API key.

---

## SDK client (`paperclipai/sdk`)

A script that uses the `paperclip()` client from `paperclipai/sdk` in Node reads these variables when you don't pass the matching option:

| Variable | Meaning |
|---|---|
| `PAPERCLIP_API_URL` | Server to talk to, when you don't pass `apiBase`. Without it or a saved context, the client uses `http://127.0.0.1:3100`. |
| `PAPERCLIP_API_KEY` | Bearer token, when you don't pass `apiKey` and no saved profile supplies one. |
| `PAPERCLIP_COMPANY_ID` | Company ID or reference, when you don't pass `company`. |
| `PAPERCLIP_PROFILE` | Name of a saved profile to use, when you don't pass `profile`. |
| `PAPERCLIP_CONTEXT` | Path to a saved context file to read in place of `~/.paperclip/context.json`. If that file can't be read, the client falls back to `~/.paperclip/context.json`. Ignored when you pass `homeDir`. |
| `PAPERCLIP_AUTH_STORE` | Path to the stored board sign-in file. Without it, the client reads `auth.json` in `PAPERCLIP_HOME`, or `~/.paperclip/auth.json`. |

---

## LLM Provider Keys

| Variable | Meaning |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic API key for `claude_local` |
| `OPENAI_API_KEY` | OpenAI API key for `codex_local` |
| `GEMINI_API_KEY` | Gemini API key for `gemini_local` |
| `CODEX_API_KEY` | Accepted in place of `OPENAI_API_KEY` for `codex_local` when it runs through ACP |
| `GOOGLE_API_KEY` | Alternate Google API key path for `gemini_local` |

> **Tip:** If an adapter test is failing, start by checking whether the expected provider key is present in the process environment.

> **Heads-up:** Don't set any `ACPX_AUTH_*` variable on the Paperclip server. ACP would use it to sign in every agent with the host's credentials, so while one is set, every run on the ACP engine fails before it starts and the error names the variables to remove. See [Claude Code → ACP Engine](../adapters/claude-code.md#acp-engine).

---

## Adapter Provider Overrides

The local CLI adapters can be pointed at a custom or remote OpenAI-compatible gateway through these server-read variables. Each takes a JSON value that Paperclip writes into the adapter's own runtime config before a run, so you can route an adapter at your own provider without editing the agent's machine by hand. The full JSON shape and behaviour for each live on the adapter's reference page.

| Variable | Adapter | Meaning |
|---|---|---|
| `PAPERCLIP_CODEX_PROVIDERS` | `codex_local` | JSON of custom providers (and an optional `model_provider`) written into Codex's managed `config.toml`. See [Codex](../adapters/codex.md). |
| `PAPERCLIP_PI_PROVIDERS` | `pi_local` | JSON of custom providers written into Pi's managed `models.json`. See [Pi](../adapters/pi.md). |
| `PAPERCLIP_OPENCODE_PROVIDERS` | `opencode_local` | JSON merged into OpenCode's `provider` config. See [OpenCode](../adapters/opencode.md). |
| `PAPERCLIP_OPENCODE_SMALL_MODEL` | `opencode_local` | Sets OpenCode's `small_model` (the auxiliary/helper model). See [OpenCode](../adapters/opencode.md). |

Values support `{env:VAR}` placeholders, which are expanded server-side so secrets stay out of the stored JSON.

### Adding models to the model picker

If an adapter's model dropdown is missing a model you can actually run — for example a model behind your own gateway that the server can't discover — set `PAPERCLIP_ADAPTER_MODELS` on the Paperclip host. Its value is a JSON object that maps an adapter type to the list of models to offer:

```json
{ "codex_local": [{ "id": "my-gateway-model", "label": "My gateway model" }] }
```

Each entry needs a non-empty `id`; `label` is optional and defaults to the `id`. When an adapter has a list here, the dropdown — and its refresh control — shows exactly that list instead of the adapter's built-in or discovered models. Malformed JSON is logged and ignored, so the pickers fall back to their normal lists.

### Choosing the first agent's model in onboarding

`PAPERCLIP_ONBOARDING_MODELS` is optional. Set it on the Paperclip host when you want onboarding to try specific models for a new Claude Code, Codex, Grok Build, or Google Antigravity agent that signs in with a subscription. A Google Antigravity agent that uses an API key can also start on the first model in its `antigravity_runtime` entry. Its value is a JSON object that maps an adapter type to one, two, or three model IDs, in the order to try them:

```json
{ "claude_local": ["claude-opus-5-5", "claude-sonnet-5-5"], "codex_local": ["gpt-6.1-sol", "gpt-6-luna"] }
```

Onboarding tests the first model. If the test reports that the model isn't available, it tries the next one, and it keeps the first model the test doesn't refuse (or the last one in the list). Only `claude_local`, `codex_local`, `grok_local`, and `antigravity_runtime` entries are used.

The whole value is ignored, and onboarding tests the agent with the model it would use without this variable, when any of these is true:

- It's longer than 8,192 characters or isn't valid JSON for an object.
- It has more than 16 keys, or a key that isn't 1 to 64 lowercase letters, digits, and underscores starting with a letter.
- An entry isn't a list of one to three model IDs. A model ID starts with a letter or digit and can contain letters, digits, `.`, `_`, `/`, `[`, `]`, and `-`, up to 160 characters.

---

## Paperclip Cloud Connector

The server still reads these two `PAPERCLIP_CLOUD_CONNECTOR_*` variables:

| Variable | Meaning |
|---|---|
| `PAPERCLIP_CLOUD_CONNECTOR_INSTANCE_ID` | A fallback for `PAPERCLIP_WEBHOOK_BROKER_INSTANCE_ID`, the instance ID that events from a webhook broker have to be addressed to. |
| `PAPERCLIP_CLOUD_CONNECTOR_ENVIRONMENT` | A fallback for `PAPERCLIP_WEBHOOK_BROKER_ENVIRONMENT`, the broker environment those events have to name. |

---

## Connector OAuth Clients

If you registered your own OAuth app with a provider, you can give its client to every connection of that app on your instance, instead of entering the client ID and secret on each connection.

| Variable | Meaning |
|---|---|
| `PAPERCLIP_TOOL_OAUTH_<APP>_CLIENT_ID`, `PAPERCLIP_TOOL_OAUTH_<APP>_CLIENT_SECRET` | The client for one app. `<APP>` is the app's catalog slug in upper case, with anything other than letters and digits turned into `_`; for Xero that's `PAPERCLIP_TOOL_OAUTH_XERO_CLIENT_ID`. |
| `PAPERCLIP_TOOL_OAUTH_CLIENT_ID`, `PAPERCLIP_TOOL_OAUTH_CLIENT_SECRET` | Used when the app's own variable isn't set. |

Paperclip uses these only for apps from the catalog whose sign-in accepts your own OAuth client, and sends them only to that app's fixed token endpoint or, for an app without one, to a token endpoint on the same host as the app's fixed addresses. A custom MCP server you add by URL never gets them. When `PAPERCLIP_TOOL_OAUTH_CLIENT_ID` is set and such a server can't register a client of its own, sign-in stops with code `oauth_manual_client_required` and the message *"The sign-in app set up for this Paperclip server can only be used with the app it was set up for. Add a client ID and secret for this server to the connection, then sign in again."* Add a client ID and secret on that connection instead.

---

## Tailscale Connector

The [Tailscale connector](../../connectors/tailscale.md) runs its own private Tailscale device for each connected tailnet, so the Paperclip server needs the `tailscale` and `tailscaled` programs. The official Docker image ships both, and on other installs Paperclip looks for them on the server's `PATH`. Set these only when the programs live somewhere else:

| Variable | Default | Meaning |
|---|---|---|
| `PAPERCLIP_TAILSCALE_CLI` | `tailscale` | The `tailscale` command Paperclip uses to sign in, list machines, and carry SSH connections to tailnet machines. A bare name is looked up on the server's `PATH`; give a full path if the program isn't there. |
| `PAPERCLIP_TAILSCALED` | `tailscaled` | The `tailscaled` command Paperclip starts for each connection's device. A bare name is looked up on the server's `PATH`; give a full path if the program isn't there. |

Both can go in your `.env` file like any other server setting. Restart the server after you change them. If Paperclip can't start the programs, connecting a tailnet fails with *"Tailscale sign-in could not start. Check that Tailscale is installed, then try again."*

One more setting controls the devices themselves:

| Variable | Default | Meaning |
|---|---|---|
| `PAPERCLIP_TAILSCALE_MTU` | unset (no override) | MTU, in bytes, for the `tailscaled` device Paperclip starts for each connection. Must be a whole number from `576` to `1500`. Paperclip passes it to `tailscaled` as `TS_DEBUG_MTU`. |

If the value isn't a whole number in that range, Paperclip doesn't start the device, and the server log records `Invalid PAPERCLIP_TAILSCALE_MTU; expected an integer between 576 and 1500`.

---

## HTTP Adapter Private Endpoint Allowlist

By default, HTTP adapters may call public HTTP(S) origins but not private ones — the socket-level guard rejects private networks and link-local metadata targets and pins DNS results to prevent rebinding. Use this variable to opt specific trusted private origins into HTTP-adapter calls.

| Variable | Default | Meaning |
|---|---|---|
| `PAPERCLIP_HTTP_ADAPTER_PRIVATE_ENDPOINT_ALLOWLIST` | unset (public origins only) | Comma-separated list of exact origins that may be reached over private networking. Each entry is a full origin — scheme, host, and port, like `http://hooks.internal.example:8080` — matched case-insensitively. Entries must be `http` or `https`, carry no path beyond `/`, and no userinfo, query string, or fragment; anything else in the list is ignored. |
