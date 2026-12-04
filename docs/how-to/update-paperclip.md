---
paperclip_version: v2026.1202.0
seo_title: Update Paperclip to the Latest Version
seo_description: Move an existing install to a new release without losing data — what to check first, how to run the update, and how to confirm it actually took.
---

# Update Paperclip to the latest version

A new Paperclip release has dropped — maybe you saw it on the [releases page](https://github.com/paperclipai/paperclip/releases), maybe an agent flagged a bug that's already fixed upstream, maybe you just want the newest UI. This guide walks you through updating an existing install.

The short version, if you installed Paperclip with `paperclipai install`:

```bash
paperclipai update
```

That checks npm, takes a database backup, swaps in the new version, restarts your background service if you have one, and leaves the previous version sitting there ready for an instant rollback. The rest of this page unpacks what that means, and covers the other ways you might have installed Paperclip.

If you're installing for the first time instead, follow [Installation](../guides/getting-started/installation.md).

---

## How Paperclip versions work

Paperclip uses **calendar versioning**: `YYYY.MDD.P`. The pieces are the year, the month-and-day, and a same-day patch slot. So `v2026.525.0` is the first stable release cut on May 25, 2026. Paperclip publishes four moving npm channels: stable on `latest`, beta on `beta`, nightly on `nightly`, and canary on `canary`. Prerelease builds include their channel in the version suffix.

Every stable release has notes at `releases/vYYYY.MDD.P.md` in the parent repo and on the [GitHub releases page](https://github.com/paperclipai/paperclip/releases). Skim those before updating — they call out breaking changes, migrations, and new env vars.

Paperclip also nudges you. `paperclipai run` and `paperclipai doctor` do a cached, once-a-day check against npm and print a one-line notice when a newer version exists on your channel. Set `PAPERCLIP_UPDATE_CHECK=0`, or `updates.checkEnabled` to `false` in your config, to turn that off.

---

## Check before you commit

`--check` looks up your channel on npm, compares it against what you're running, and tells you what it found — without touching anything.

```bash
paperclipai update --check
paperclipai update --check --json
```

It exits with code `10` when an update is available and `0` when you're already current, which makes it easy to script:

```bash
paperclipai update --check || paperclipai update --yes
```

`--dry-run` goes one step further and describes the exact action it *would* take — including whether a backup would be taken — without doing any of it.

```bash
paperclipai update --dry-run
```

---

## Upgrading to v2026.1012.0 or later: stop everything first

> **Warning:** This one release needs a full stop, not a hot restart. Workspace restore and agent-file collection used to lock each target directory with a `<hash>.lock/` folder. They now use OS-backed SQLite file locks under `<instance root>/locks/directory-merge/`, which the operating system releases if a process crashes. Old processes don't take part in the new locks, so an old and a new version writing to the same instance root at the same time can corrupt each other's work.

Your instance root is `~/.paperclip/instances/default` unless you've set `PAPERCLIP_HOME` or `PAPERCLIP_INSTANCE_ID`. If you're coming from an earlier version, do this instead of a plain `paperclipai update`:

1. **Take a backup while the server is still up.** `paperclipai update` needs a reachable database to take its own snapshot, and you're about to stop it, so take one now:

   ```bash
   paperclipai db:backup
   ```

2. **Drain and stop every old process that can write to the instance root.** Let active agent runs finish, then stop the server (`paperclipai service stop`, or Ctrl+C on `paperclipai run`). Don't forget workers on other hosts or in other containers that share the same instance root.
3. **Move leftover legacy lock folders aside.** With everything stopped, move any `<hash>.lock/` directories out of `<instance root>/locks/directory-merge/` into a scratch directory of your own. Keep them if you might need evidence from an unfinished run. Never delete or move the `.lock.sqlite` files — they're permanent, and the locking depends on them staying put.
4. **Update and start the new version.**

   ```bash
   paperclipai update --no-backup    # you took the backup in step 1
   paperclipai service start         # or: paperclipai run
   ```

   Start every other worker on the new version too.
5. **Confirm a run saves its files.** Let one agent run finish and check that its file changes landed in the workspace, not just that the model replied. A successful reply on its own doesn't prove the files were collected.

Rolling back across this release needs the same full stop: drain and stop every new process before starting an old one. The `.lock.sqlite` files can stay on disk — older versions simply ignore them.

> **Tip:** This upgrade also runs a batch of database migrations. They're all additive, and only one, `0298`, touches existing rows: it adds default usage instructions to any Honcho, Mem0, Zep, Supermemory, and Cognee connections you already have. You can edit or turn those off afterwards — see [Saved connection instructions](../connectors/connection-instructions.md).

---

## Upgrading to v2026.1117.0 or later: plan for no way back

> **Warning:** Treat this release as a rollback floor. After the upgrade, company skill packages move out of the database into your configured file or object storage, and older versions can't read them there. On S3-backed installs, new Runner task workspaces on sandbox environments can also enroll in remote workspace storage, which older versions can't read either. Take a backup before you update, and plan to fix forward rather than roll back.

A few things to check before and after:

- **Rolling upgrades with several servers.** Set `PAPERCLIP_SKILL_PACKAGE_STORAGE_ENABLED=false` on every process until all of them run the new version. See [Storage → Company skill packages](../reference/deploy/storage.md#company-skill-packages). To keep remote workspace storage off, store `remoteWorkspaceStorageEnabled: false` before you upgrade; see [Storage → Remote task workspaces](../reference/deploy/storage.md#remote-task-workspaces).
- **Run Paperclip under a supervisor.** A server that loses its database lease while it holds work, for example because the database was unreachable for about a minute, now exits with code 1 so another server can recover that work. A service installed with `paperclipai service install` restarts automatically; in Docker or Kubernetes, give the container a restart policy. See `PAPERCLIP_CONTROLLER_INSTANCE_LEASE` in [Environment Variables](../reference/deploy/environment-variables.md#server-configuration).
- **Some migrations block writes for a while.** Migration `0416` rebuilds a `heartbeat_runs` index and `0445` builds a `native_run_finalizations` index, each inside a transaction that blocks writes to that table until it finishes. `0434` briefly blocks writes to `issues`. On instances with long run, activity, or comment histories, expect the upgrade to take longer, and schedule it for a quiet time.
- **systemd services.** Run `paperclipai service install` (or `paperclipai service restart`) once so the unit picks up `KillMode=mixed`. See [`paperclipai service`](../reference/cli/service.md).
- **Settings you may want to change back.** The built-in [Google Workspace connector](../connectors/google-workspace.md#turn-on-the-built-in-connector) is now off until an admin turns it on, so saved Google Workspace connections stop working until then. If you had switched a CEO's hiring off, [switch it off again](../guides/org/agents.md#permissions-trust). Existing agents get a read-only `agents:read` grant you can remove; see [Reading agent configuration](../administration/roles-and-permissions.md#reading-agent-configuration).

---

## Upgrading to v2026.1202.0 or later: check sign-in accounts first

> **Warning:** Migration `0465` adds a unique index on the `account` table's `provider_id` and `account_id`. If two sign-in account rows share both values, the migration fails. Check before you update.

A few things to check before and after:

- **Find duplicate sign-in accounts.** Run this against your Paperclip database. It should return no rows; if it does, remove or merge the duplicates before you upgrade.

  ```sql
  SELECT provider_id, account_id, count(*)
  FROM account
  GROUP BY provider_id, account_id
  HAVING count(*) > 1;
  ```

- **`projects` is locked briefly.** Migrations `0466` and `0467` drop and re-add `projects.environment_id` in one transaction that locks `projects`.
- **Some migrations take longer on big histories.** `0495` checks every existing `cost_events` and `budget_reservations` row against new constraints, and several new indexes are built on run tables. On instances with long run or cost histories, schedule the upgrade for a quiet time.
- **Remove `ACPX_AUTH_*` variables.** Runs that use the embedded ACPX engine now fail with `Remove … from the Paperclip server environment` while the server's environment has any variable whose name starts with `ACPX_AUTH_`, because ACPX would use those credentials for every agent. Take them out of the server's environment before you upgrade.
- **Review custom instructions and skills for Runner agents.** Native agents no longer receive `PAPERCLIP_NATIVE_MCP_NAME`, `PAPERCLIP_NATIVE_MCP_URL`, or `PAPERCLIP_NATIVE_MCP_TOKEN`, so anything that reads them stops working. Claude's own scheduling tools are now off on the Runner: every Claude launch gets `CLAUDE_CODE_DISABLE_CRON=1`, and in the default isolated provider home `CronCreate`, `CronDelete`, `CronList`, and `ScheduleWakeup` are denied. Move self-scheduled follow-ups to [routines](../guides/projects-workflow/routines.md). See [Paperclip Runner](../reference/adapters/paperclip-runner.md).

---

## Apply the update

```bash
paperclipai update
```

`upgrade` is an alias, if that's the word your fingers reach for.

Here's the sequence, so nothing is a surprise:

1. **It works out how you installed Paperclip.** Managed install, global npm, `npx`, or a source checkout — each gets different treatment, covered below.
2. **It takes a database backup.** This happens before anything is swapped, using the same machinery as [`paperclipai db:backup`](../reference/cli/setup-commands.md#paperclipai-dbbackup). If the instance was never onboarded and has no data, the backup is skipped with a note.
3. **It downloads and verifies the new version**, then flips the active payload over to it atomically. Your previous version stays on disk.
4. **It restarts your background service**, if one is active for this instance, using the [hot restart](../reference/cli/service.md#restart-without-losing-work) that hands active agent runs over to the new process rather than dropping them.
5. **It prunes old payloads** it no longer needs to keep.

If the restarted service fails to come back healthy at the new version, the update rolls itself back to the previous payload and restarts that instead, then reports the failure. You should not end up on a broken build.

**What you see in the browser while the server restarts.** Any open Paperclip tab keeps what's already on screen. If the server stays unreachable for more than a couple of seconds, a small banner at the top says *"Connection interrupted. Reconnecting automatically…"* (or *"You’re offline. Reconnecting when your network is back…"* if your own network dropped). If you made changes in the meantime, it adds how many will send when you're back online. Once the server answers again, the banner briefly shows *"Back online."* and the page picks up where it left off — no manual refresh needed.

**If you reload during an outage.** Paperclip keeps a small saved copy of what you've recently loaded in this browser, so reloading while the server can't answer doesn't leave you with an empty page. You get back your sidebar and organizations, your agent and project lists, the first page of your inbox, and up to 20 tasks you recently opened, with the same banner at the top. A restored task shows its header, description, and properties. Its conversation, comments, and documents aren't saved, so they fill in once the server answers. Changes you make after the reload wait until the server has confirmed you're still signed in.

The page itself still has to load. With nothing saved, you see *"Reconnecting to Paperclip"* with a **Try again** button. If the server can't deliver the page at all, as when a self-hosted server is fully stopped, you usually see *"Paperclip is offline"* with a **Reload page** button instead.

Each saved item expires 24 hours after it was loaded, and the whole copy is dropped when Paperclip moves to a new build. Signing out clears it in every tab, and so does the server rejecting your session. Until then, saved task content stays in this browser, so sign out when you finish on a shared computer. Sign-in tokens and credentials are never saved.

**Your edits and messages wait for the server.** You can keep working while the server is away. Edits to a task title, description, or document show *"Will save when reconnected"* and save on their own once the server answers. A comment or new task you send shows *"Sending when reconnected…"* above the composer. Paperclip keeps your exact text on this device and sends it once, even if it has to retry, so it never posts twice. Each change stays tied to the task and account you started it on, even if you open another task in the meantime.

If automatic retries run out, an edit says *"Automatic saving paused"* with a **Retry saving** link, and a send says *"Couldn’t send this comment yet."* (or *task* / *message*, depending on where you sent it) with **Resend now** and **Cancel**. **Cancel** keeps your text in the composer so nothing is lost. If Paperclip can't tell whether a send went through, it says *"We couldn’t confirm whether this comment was sent."* Check the conversation before you send it again. If the server turns a change down for good, the editor shows *"Couldn't save"* with the reason instead of retrying. A document that someone else changed while you were away is marked *"Out of date"* instead, so you can choose which version to keep.

**Agents on remote computers keep going.** Paperclip Runner agents that work on a remote computer (for example a Daytona sandbox) can keep their current turn running for up to seven minutes while the main server is down or being replaced. When the new server comes up, it reconnects to them and carries on; tools that need the server simply wait for it. For that to work, the new server must use the same PostgreSQL database and the same secrets master key (`PAPERCLIP_SECRETS_MASTER_KEY` or the instance's key file). Agents that were already running before you moved to a version with this behaviour don't gain it retroactively. To check before you swap servers that every running task can carry on this way, an instance admin can read the [hot-upgrade readiness report](../reference/api/instance-admin.md#hot-upgrade-readiness). Read its `handoff` verdict to see whether the swap is safe for running work; Paperclip Runner runs that haven't launched an agent yet don't hold it back, since the new server restarts them.

**Runs a restart cut off pick up again by themselves.** When a restart or a server replacement ends a run that doesn't use Paperclip Runner, either because the old server stopped it on shutdown or because the new server finds it with no owner, that isn't counted as a failed attempt. The task continues automatically, right away for the first continuation, without using up its automatic retries, even if the run was already the last automatic retry. A task gets at most 6 of these continuations in a 60-minute window, so a run that brings the server down again and again can't loop.

| Flag | Use |
|---|---|
| `--check` | Check for an available update without applying it. |
| `--dry-run` | Print the action without changing anything. |
| `--latest` | Switch to the latest stable channel. |
| `--beta` | Switch to the beta channel. |
| `--nightly` | Switch to the nightly channel. |
| `--canary` | Switch to the canary channel. |
| `--version <version>` | Install an exact published version. |
| `--rollback` | Flip back to the retained previous managed payload. |
| `--no-backup` | Skip the pre-update database backup. |
| `-y`, `--yes` | Confirm an explicit downgrade without a prompt. |
| `--json` | Print machine-readable output. |

`--latest`, `--beta`, `--nightly`, `--canary`, and `--version` are mutually exclusive — pick at most one.

---

## See which channel you're on

Before you switch, it helps to know where you are. `paperclipai channels` shows the four release channels and marks which one this install follows.

```bash
paperclipai channels
paperclipai channels --json    # machine-readable output
```

The channels print from most to least stable, each with its currently published version and a one-line install hint:

| Channel | npm dist-tag | What it is |
|---|---|---|
| `stable` | `latest` | Manual, soaked in beta for 3+ days — the recommended release for almost everyone. |
| `beta` | `beta` | Manual promotion behind an approval gate — release candidates: what stable becomes a few days later. |
| `nightly` | `nightly` | Once a night, smoke-gated — yesterday's merges, tested as a unit. |
| `canary` | `canary` | Every merge to master — the bleeding edge. |

At the bottom it tells you which channel this install is on. A source checkout reports a placeholder version that does not map to a published channel, so you'll see that noted instead. The same names apply to the Docker images: `ghcr.io/paperclipai/paperclip:{latest,beta,nightly,canary}`.

To move onto a new build, use the update command with a channel flag.

---

## Switch channels

For a managed install, `update` can switch to any of the four published channels. Without a channel flag, it stays wherever the install manifest says you already are: stable, beta, nightly, and canary each stay on that channel, while an exact version stays pinned. Pass a flag to move.

```bash
paperclipai update --beta                  # try release candidates
paperclipai update --nightly               # follow the nightly build
paperclipai update --canary                # follow the canary build
paperclipai update --latest                # come back to stable
paperclipai update --version 2026.609.0    # pin to one exact version
```

The prerelease channels trade stability for earlier access: beta is closest to stable, nightly follows the daily integration build, and canary gets the earliest published changes. Switching back to `--latest` is always available.

Moving to an older version is a downgrade, and the CLI asks you to confirm it before proceeding. Pass `--yes` to confirm up front in a script. Bear in mind that going back in code does not go back in database schema — see the warning below.

---

## Roll back

If an update goes badly, you do not have to re-download anything. The managed install keeps your previous payload on disk, and `--rollback` flips straight back to it.

```bash
paperclipai update --rollback
paperclipai update --rollback --dry-run    # see which version you'd land on
```

It restarts an active service as part of the rollback, so you're back on the old version and serving within seconds.

> **Warning:** Rollback reverses the *code*, not your *data*. Database migrations that ran during the update are not undone. If the new version migrated your database and you need to go all the way back, restore the pre-update backup — that's exactly why `update` takes one by default.

`--rollback` is only available for managed installs. Other install types have no retained payload to flip back to.

> **Warning:** Rolling back from v2026.1012.0 or later to an earlier version? Don't let `--rollback` hot-restart over running work. Drain and stop every server and worker that writes to the instance root first, then roll back and start the old version — see [Upgrading to v2026.1012.0 or later](#upgrading-to-v202610120-or-later-stop-everything-first). Leave the `.lock.sqlite` files where they are.

---

## About the pre-update backup

Every managed update starts with a database snapshot, using your instance's configured backup directory and retention settings. You don't have to remember to do it.

Two things are worth knowing:

- **If the database isn't reachable, the update stops.** Paperclip won't quietly update without the safety net. The error tells you to start the service with `paperclipai service start` and retry, or to skip the backup deliberately with `--no-backup`.
- **`--no-backup` is a real option, not a trap.** On a throwaway dev instance, or when you've just taken a snapshot yourself, skipping it is reasonable. On anything you care about, let it run.

To take a snapshot outside of an update, use [`paperclipai db:backup`](../reference/cli/setup-commands.md#paperclipai-dbbackup).

---

## If you didn't use the managed install

`paperclipai update` recognizes how you installed Paperclip and does the right thing — which sometimes means telling you it isn't going to touch your setup.

### Global npm install

`update` runs the `npm install -g` for you against the version you asked for, and prompts before an explicit downgrade. `--dry-run` prints the exact npm command without running it.

```bash
paperclipai update
paperclipai update --version 2026.609.0
```

### `npx`

An `npx` run is ephemeral by definition — there's nothing installed to update. `update` says so and points you at the durable path:

```bash
npx paperclipai install     # move to a managed install
paperclipai update          # from then on, this works
```

If you'd rather keep using `npx`, just add `@latest` to force a fresh resolve instead of the cached copy:

```bash
npx paperclipai@latest run
```

### Source checkout

Paperclip will not mutate a git repository you're working in. `update` detects the checkout and hands it back to you:

```bash
git pull
pnpm install
pnpm db:migrate
pnpm dev
```

Stop the dev process before pulling, and resolve a dirty tree first. To pin to a tagged release instead of tracking `master`:

```bash
git fetch --tags
git checkout v2026.525.0
pnpm install
pnpm db:migrate
pnpm dev
```

### Managed install built from a git ref

If you installed with `paperclipai install --ref <branch-or-tag>`, `update` re-resolves that ref on GitHub and rebuilds if the commit moved. It warns you first, because building from source executes that repository's build scripts, and requires confirmation (or `--yes`) before it does. If you pinned to an exact commit SHA, there is nothing to move to and `update` tells you the install is pinned.

---

## Verify the update worked

1. **Check the running version.** In the UI, hover the small **`v`** badge at the bottom of the left sidebar (next to the Documentation link and the settings/theme icons) — the tooltip shows the full server version. From the terminal, `paperclipai --version` reports the CLI and `paperclipai service status` reports what the running server is actually serving.
2. **Run `paperclipai doctor`.** It checks the managed install and the background service, including whether the running server's version matches the version you just installed.
3. **Open the dashboard.** Confirm the UI loads, your companies and agents are present, and nothing renders as an error state.
4. **Trigger one heartbeat.** Assign a small task to an existing agent or wait for the next scheduled heartbeat. Watch the run log for a successful turn. This confirms adapters still launch under the new build.

---

## Troubleshooting

**`doctor` reports a version mismatch between the server and the managed install** — the service is still running the old build. Restart it and require the new version:

```bash
paperclipai service restart --expected-version <version>
```

**The update stopped with "the pre-update backup cannot be taken"** — the database isn't running or isn't reachable. Start it (`paperclipai service start`, or `paperclipai run` in a terminal), then retry. Use `--no-backup` only if you're deliberately skipping the snapshot.

**"Another restart for instance … is still running"** — a previous restart didn't finish and left its lock behind. The message includes the lock file path; once you've confirmed nothing else is restarting, remove it and retry.

**`npx paperclipai` still reports the old version after `@latest`** — npx caches by name and falls back to the cache if the registry lookup is rate-limited or offline. Clear it and retry:

```bash
npx clear-npx-cache         # or: rm -rf ~/.npm/_npx
npx paperclipai@latest --version
```

**Database migration fails on a source checkout** — Don't roll forward against a half-migrated database. Restore your last snapshot, file an issue with the migration error, and stay on the previous tag until it's resolved. See [Back Up and Restore a Company](./back-up-and-restore-a-company.md).

**The server boots but the UI is blank or shows old assets** — Hard-refresh the browser (Cmd+Shift+R) to bypass cached UI bundles. If you're behind a reverse proxy, also flush its cache.

**A task says Waiting for server restart** — The server is starting, recovering, or shutting down for the update. Queued work starts by itself when it's ready, and turns that never started go first, unless that agent has a run still being recovered. See [Queued run says Waiting for server restart](./debug-stuck-heartbeat.md#18-queued-run-says-waiting-for-server-restart).

**New work waits on the budget right after a restart** — A run the restart cut off can still have an unsettled cost. That alone doesn't hold anything, but its reservation and reported cost keep counting against the budget until its accounting closes, so a nearly full budget can refuse new runs with *Available budget is reserved by unfinished runs*. Nothing is paused, and it usually clears by itself, normally within about 10 minutes of that run's recovery finishing. See [When spend is uncertain](../guides/day-to-day/costs.md#when-spend-is-uncertain).

**A task says Remote Runner is out of date** — The app updated before the remote Runner did, and Paperclip's automatic checks ran out first. Check that the Runner received this release's update, then retry the task.

**Agents stop running after the update** — Check the run log for adapter errors. New releases occasionally tighten env-var validation or require a newer adapter binary (Claude Code, Codex, etc.). Update those binaries on the host and re-test.

> **Note:** Using the unofficial, community-maintained desktop app? It updates itself — see [Community Desktop App](./community-desktop-app.md#updating).

---

## Related

- [Installing the CLI](../reference/cli/installation.md) — the managed install store, channels, and `paperclipai uninstall`.
- [Service](../reference/cli/service.md) — running Paperclip in the background, and hot restarts.
- [Installation](../guides/getting-started/installation.md) — fresh install for each path.
- [Back Up and Restore a Company](./back-up-and-restore-a-company.md) — take a snapshot before updating a production install.
- [Deploy to a VPS or Fly.io](./deploy-to-vps-or-fly.md) — production deploy patterns that influence how you restart.
