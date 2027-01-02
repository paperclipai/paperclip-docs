---
paperclip_version: v2026.1207.0
seo_title: Execution Workspaces
seo_description: Give agents a real folder with your code checked out. Covers workspace modes, keeping reused workspaces consistent, runtime services, and HTTPS previews.
---

# Workspaces

When an agent picks up a task that involves working with code or files, it needs a place to do that work — a folder with the right code checked out at the right state, ready for the agent to read, edit, and run. That's what an execution workspace is: a snapshot of a project's working directory, tied to a specific task run.

Execution workspaces exist so that multiple agents can work on the same project simultaneously without stepping on each other. When a project is configured for isolated work, agents can get their own copy — their own branch, folder, and runtime context — so work in one workspace doesn't accidentally break another.

This guide covers what execution workspaces are, how they relate to projects, and how to use the workspace detail screen — its tabs, runtime controls, and logs — to inspect and manage them.

---

## Before you start: turning workspaces on

Workspaces are an **experimental** feature, so the **Workspaces** screen is hidden until you opt in.

1. Go to **Settings → Experimental**.
2. Turn on **Enable Isolated Workspaces**.

Once it's on, a **Workspaces** item appears in the sidebar, and a **Workspaces** page appears in the settings of any project that has a workspace set up or workspace activity. With the setting off, the sidebar item isn't shown and visiting `/workspaces` directly sends you to your company's home page.

> **Note:** This is the single switch that exposes all the workspace UI described in this guide — execution-workspace controls in project configuration, the Workspaces screen, and the per-issue workspace mode picker. If you're not using isolated workspaces, leaving it off keeps that UI out of your way.

### What the Workspaces screen is — and isn't

The most common surprise is opening **Workspaces** for the first time and finding it empty, with nothing to click. That's expected, and it's worth understanding why:

- **You don't create workspaces here.** There's no "New workspace" button. Execution workspaces are **provisioned automatically** the first time an agent picks up a task that needs one (see the next section). The Workspaces screen is for *inspecting and managing* what already exists — not for creating anything by hand.
- **It stays empty until work happens.** If no agent has run an isolated task yet, you'll see **"No workspace activity yet."** That's not a bug — there's genuinely nothing to show. Assign a task to an agent, let it run in an isolated workspace, and the workspace will appear here on its own.
- **Only execution workspaces are listed.** A project's primary workspace and its other project workspaces don't appear here, so a project shows up only once it has an execution workspace.

So if the screen looks bare, the fix is usually "run a task," not "find the hidden create button" — there isn't one.

---

## How execution workspaces relate to projects

Most execution workspaces are linked to a project. The project defines the base configuration — where the code lives, how to run it, what the default setup looks like.

A task doesn't need a project to have a workspace, though. Each task keeps one lasting workspace choice of its own, separate from which project it's filed under. When nothing else is configured, Paperclip gives the task its own folder, which stays with the task when it's reassigned or resumed. On the **Workspaces** screen, workspaces that don't belong to a project are grouped under **Task workspaces**. A change to a task's workspace choice takes effect the next time an agent picks the task up, never in the middle of a run. To read or change a task's workspace through the API, see [Issues API → Task workspace](../../reference/api/issues.md#task-workspace).

When a task runs, Paperclip resolves which execution workspace to use for that run:

1. **The heartbeat fires** and the agent picks up a task
2. **Paperclip resolves the workspace** — creating a new one, reusing an existing one, or sticking with the project default, depending on your settings
3. **The agent receives the workspace path** and works within it
4. **The workspace persists** after the run if you're using an isolated or reusable workspace mode

---

## Workspace modes

When isolated workspaces are enabled for a project, you can choose how an issue's workspace is handled:

**Isolated (new workspace)**
Paperclip creates a fresh working copy for this task — a new git worktree at a new path, branched from the base. The agent works here without any risk of interfering with other workspaces. When the task is done, you can review and merge the branch, then archive the workspace.

This is the right choice for tasks that make code changes — features, fixes, experiments.

**Reuse existing workspace**
The task shares a workspace with another task or a previous run. Multiple tasks can share one workspace so they can work against the same branch and see the same running services.

This is useful when tasks are closely related and need to coordinate on the same state — for example, multiple issues working against the same feature branch. It works between tasks that aren't parent and child. A subtask can't reuse a workspace from the task above it; see [Subtasks get their own workspace](#subtasks-get-their-own-workspace).

**Project primary workspace**
The task runs in the project's primary checkout, not an isolated copy. Use this carefully — changes made here affect the shared working copy directly.

### Subtasks get their own workspace

A parent task and its subtask often run at the same time. To stop them from overwriting each other's files, Paperclip gives a subtask its own execution workspace, built from the project base the same way a top-level task's workspace is.

A subtask keeps its parent's project and workspace strategy: the mode, base ref, branch template, provision and teardown commands, environment, and runtime settings. It never gets the parent's checkout, branch, or unmerged changes. If a subtask needs work the parent hasn't merged yet, merge that work first.

The exception is shared workspace mode. There, every task uses the project's one folder, subtasks included. A branch the project itself pins also applies to every task in the project.

A few cases work a little differently:

- **The parent reuses a workspace or works on a named branch.** Those modes point at specific files, so they don't carry over. The project's default applies instead.
- **The subtask is in a different project.** It doesn't take the parent's strategy. It uses its own project's defaults.
- **The parent has no project workspace.** The parent worked in its own task files, so the subtask takes the project's defaults, like a top-level task.
- **Something names a workspace from above.** If a create request sets `executionWorkspaceId` or an `existing` workspace selection to a workspace that the new task's parent, or another task above it, created or is bound to, Paperclip drops that choice and keeps only the strategy.
- **`inheritExecutionWorkspaceFromIssueId`.** This field copies only the source task's project and workspace strategy, whether or not the source is the new task's parent. The new task still gets its own workspace.
- **An older subtask already shares a workspace from above.** It moves to its own workspace the next time it starts normally. A run still going finishes where it is, and so does a retry that keeps the current workspace or a run that still has workspace cleanup or recovery to settle. The parent and its workspace aren't changed, and anything the subtask left there stays put.

---

## How Paperclip keeps reused workspaces consistent

Reusing a workspace is convenient, but it raises a fair question: what happens when two different agents — with two different intended environments — land in the same workspace? Paperclip closes that gap so a reused workspace never quietly drifts.

- **No silent environment reuse.** Each task run has an intended environment, resolved in this order: a sandbox an operator picked for a [low-trust](../../administration/trust-and-low-trust-review.md) task wins; otherwise the agent's own default environment; then the instance default; and running locally is the final fallback. Instance-wide execution policies still apply on top: forced Kubernetes execution sends runs to the Kubernetes environment, and managed-sandbox-only mode moves a run that would land on the local environment onto the managed sandbox. When a run reuses a workspace whose environment doesn't match the run's intended one, Paperclip treats that as a conflict to surface rather than silently inheriting whatever the previous occupant left behind.
  If the instance default has been deleted or isn't active, the run falls back to the local environment instead, or to the managed sandbox in managed-sandbox-only mode.
- **Dependent issues wait for finalize.** When an issue depends on another, its wake no longer fires before the upstream workspace has finished finalizing. The dependent task only starts once the workspace it relies on is in a consistent, settled state — so it never reads a half-written checkout.
- **Accepting an interaction waits too.** Accepting a plan or review (`issue.interaction.accept`) now waits for the workspace to finalize before it proceeds, for the same reason.

You don't configure any of this — it's part of how isolated and reused workspaces behave. The practical effect is simply that dependent work and reused workspaces see consistent state, every time.

> **Note:** Execution workspaces are local working copies. Paperclip does not push them to a remote git host on your behalf — finished work is reviewed and merged through Paperclip, not through a `git push` from inside the workspace.

---

## Runtime services

Each workspace can have runtime services: background processes that need to be running for the agent's work to make sense — a development server, a database, a build watcher.

Runtime services are manually controlled from the workspace UI. Paperclip does not start or stop them automatically when a heartbeat fires.

To start services for a workspace:
1. Open your project and click on the workspace
2. Click **Start Services** (or the specific service you want to start)
3. The service runs in the background; the status updates in the UI

> **Note:** Services you start in one workspace don't affect other workspaces. Each isolated workspace has its own runtime, even if the configuration was inherited from the project's base settings.

---

## HTTPS previews for runtime services

When a runtime service runs a dev server, you usually reach it on a loopback URL. On a managed workspace, Paperclip can also publish that same service on your tailnet at a real, cert-valid `https://<node>.<tailnet>.ts.net:<port>` URL — the public port matches the loopback app port — so you can open the preview from another device or share it with a teammate on the same tailnet.

### Reading the HTTPS states

The Services control bar tracks HTTPS exposure as its own lifecycle, **separate from the service's process health**. That separation is deliberate: a service can be up and running while its HTTPS preview is still being provisioned or has failed. A preview is only ever reported ready once an external HTTPS probe actually passes, so a green service light on its own doesn't mean the public URL is live yet.

You'll see these states next to a service:

- **Provisioning HTTPS…** — the service is up and Paperclip is bringing the HTTPS mapping online.
- **HTTPS ready** — the preview is live. You get the public URL with a copy-URL button and an open-in-new-tab button.
- **HTTPS unavailable** — provisioning failed. The bar shows remediation text ("Check the Tailscale broker and node HTTPS configuration.").
- **HTTPS cleanup pending** — a previous mapping still needs tearing down before the port can be reused ("Restart the host broker before reusing this port.").

Because HTTPS is fail-closed, Paperclip never falls back to plain HTTP and calls it ready — if the probe doesn't pass, the preview stays unavailable rather than silently downgrading.

### Opting a service in

Most of the time you don't have to do anything: eligible runtimes are opted in automatically, so a typical dev-server service gets an HTTPS preview without any config.

When you do want to be explicit, add an `expose` block to the service with `type: "tailscale_https"`. Nearly every field defaults, so the shorthand is a complete declaration:

```json
{
  "expose": { "type": "tailscale_https" }
}
```

The recognized fields — `hostname` (`"auto"`, resolved from the local Tailscale node), `publicPort` (`"same"`, matching the loopback app port), `includePaperclipViteHmr`, and `failurePolicy` (`"fail_closed"`) — all fall back to their defaults if you omit them. `includePaperclipViteHmr` defaults to on, which exposes a companion HMR port so Vite hot reload keeps working over the HTTPS origin. To opt a service out, set `type: "none"` (or `tailscaleHttps: false`) on the block.

> **Prerequisite:** HTTPS previews only work when the instance is on a tailnet with the HTTPS broker installed. If you see **HTTPS unavailable**, that host-side helper is usually what needs attention — see [Tailscale HTTPS Broker](../../reference/deploy/tailscale-https-broker.md) for the operator setup.

---

## Opening a workspace

When you want to look inside a workspace as a board member — to poke at its running app, check what the agent built, or see why it won't come up — you open it from the workspace detail screen (**Projects → project → Workspaces → workspace**, behind the same **Enable Isolated Workspaces** toggle described above). The **Workspace access** card there is the honest front door: it tells you the workspace's current state, why it's in that state, and offers the one safe action that makes sense right now.

That card exists because a plain "Open" link used to lie. A workspace whose database had gone missing still showed an **Open** link that then failed when you clicked it. The Workspace access card replaces that with a real state plus the right next step, so you never chase a dead link.

### Reading the access states

The card shows a badge, a title, and a single primary action. The primary action is either a button you can click now or a disabled wait state while Paperclip finishes something:

- **Provisioning** → "Workspace is not running" → **Start workspace** (or a disabled **Provisioning** / **Repair in progress** while it settles).
- **Validating clone** → disabled **Validating** — wait for the clone to be checked.
- **Ready** (or "Ready — snapshot-local sign-in") → **Open workspace**.
- **Degraded** → "Workspace is degraded" → **Repair workspace** (or **Start workspace** when no service is serving yet).
- **Repairing** → "Repairing workspace database" → disabled **Repair in progress** — wait.
- **Failed** → "Database provisioning failed" / "Repair failed" → **Repair workspace**, or for a failed repair a **View repair log** link. A failed repair keeps your data — "The pre-repair backup was kept."

The human-readable cause under the title tells you *why* you're seeing a repair or start action instead of **Open workspace**. Causes the card surfaces include: no healthy runtime service is publishing a URL yet; the runtime is publishing a URL Paperclip can't open; the cloned database isn't ready to accept a login yet; the isolated database isn't answering; the clone restored no company or issue rows; the cloned product tables couldn't be read; or no cloned user has an active company membership. Each of these maps you to **Repair workspace** or **Start workspace** rather than a link that would just fail.

### What "Open workspace" does — the single-use handoff

When the workspace is **Ready** and a login handoff is available, the card notes: "Uses a single-use login handoff — no password needed." Clicking **Open workspace** calls `POST /api/execution-workspaces/{id}/login-handoff`, which mints a short-lived, **single-use** ticket. The isolated workspace exchanges that ticket for its own instance-scoped session, so opening a managed workspace doesn't depend on a cloned password.

The endpoint returns a `url` you navigate to — you don't store it. The workspace answers that URL with a redirect, so the ticket never lands in your browser history. If you want to control where you land inside the workspace, pass an optional request body `{ "next": "<same-origin path>" }`; anything that isn't a same-origin path collapses to `/`.

### The snapshot-local fallback

If the instance has no login handoff configured, or your session has no cloned user to sign in as, the card instead notes it "Signs in with the snapshot-local credentials captured when this clone was made." Two refusal reasons drive this fallback: there's no workspace login handoff configured on the instance, and there's no cloned board identity in your session. In that case you're signing in with the credentials frozen into the clone, not through the single-use ticket.

---

## Workspace inheritance

When you create a project, you can define a base runtime configuration for it — how services should be started, what environment variables they need, what commands to run.

Isolated execution workspaces inherit this configuration by default. You can override specific settings on individual workspaces if a particular task needs different settings than the project default.

The inheritance answers the question "how do I run this?" — but the actual running process is always specific to the workspace. Two workspaces with the same inherited configuration will have two separate running processes.

---

## Workspace lifecycle

Execution workspaces are durable — they persist until you explicitly archive or tear them down. This means:

- The agent's branch state, uncommitted changes, and any running services survive across heartbeats
- Multiple heartbeats can pick up the same workspace and continue from where the last one left off
- Shared workspaces accumulate changes across multiple tasks

When you're done with a workspace:
1. Review the agent's work (merge the branch, approve changes, etc.)
2. Click **Archive** on the workspace
3. Paperclip cleans up the workspace according to its mode and project settings

> **Warning:** Archiving a workspace that has unmerged changes or uncommitted work means that work is gone. Make sure you've reviewed and merged anything you want to keep before archiving.

---

## When you'll encounter this

For most board operators, execution workspaces are something that happens in the background. You don't need to configure them for every issue — the defaults work fine for straightforward agents doing straightforward work.

You'll want to pay closer attention when:
- You have multiple agents working on the same codebase and need to avoid conflicts
- An agent needs specific services running to do its work
- You want to review an agent's changes on a branch before they're merged
- A task needs to pick up from where a previous task left off

---

## Workspace list

There are two places to see your workspaces, and they show the same data from different angles:

- **The Workspaces sidebar item** opens the company-wide view. It's grouped by project, so you see every project that has workspace activity, each with its workspaces underneath. Projects with running services float to the top.
- A project's **Workspaces** page (open the project, click its **Project settings** gear, then **Workspaces** under **Resources**) lists that one project's workspaces as a plain table: each workspace's name and a **View** button that opens its detail screen. It only appears once that project has a workspace set up or workspace activity.

Either way, you'll see the project's primary workspace and any isolated execution workspaces Paperclip has provisioned. If nothing has been provisioned yet, the company-wide view shows **"No workspace activity yet."**

![The company-wide Workspaces screen: the workspace summary at the top, then workspaces grouped by project, starting with Launch Campaign's LAR-25 family landing execution workspace with its branch, path, running service and linked task](../../user-guides/screenshots/light/workspaces/list.png)

Each workspace appears as a card showing:

- Its **kind** — *Execution workspace* or *Project workspace*
- The workspace **name**, with its **branch** and **path**
- Running **services** (for example, `1/1 services`) and a live link when a service exposes a URL
- For an execution workspace, its **status** (active, idle, in review, archived, or cleanup failed) and a **Close workspace** / **Retry close** control
- The **linked tasks** that have run against it, and when it was last updated

If a workspace has runtime config, the card also gives you a **Start services** / **Stop services** button right there. Click the workspace name to open its detail screen, where you can inspect and edit its configuration, control its runtime services, review its operation logs, and see every task that has run against it.

The header of the detail screen shows the workspace name with quick start/stop/restart controls for its services on the right. Below the header, the detail screen is split into tabs:

1. **Tasks** — every task that has run against this workspace (this is the default tab)
2. **Services** — the runtime services and one-shot jobs for this workspace, with start/stop/restart and run controls
3. **Configuration** — workspace settings, workspace context, and concrete location
4. **Runtime logs** — history of runtime and cleanup operations
5. **Routines** — routines that use workspace-specific variables, which you can run against this workspace

Installed plugins can add their own tabs alongside these (for example, a workspace-diff plugin contributes a **Changes** tab). The tabs remember your last selection per workspace, so if you always land on Runtime logs for a specific workspace, Paperclip keeps taking you there.

---

## Services tab

The **Services** tab is the control surface for runtime behaviour: services you want running in the background, and one-shot jobs you want to fire off against this workspace. (The header above the tabs mirrors the service controls as quick start/stop/restart buttons, so you can act on them from any tab.)

![The Services tab of the LAR-32 list dedupe workspace, with its web service running and healthy at its local address](../../user-guides/screenshots/light/workspaces/services.png)

Two rules govern what you can do here:

1. **You need a working directory.** Every command Paperclip runs against the workspace needs an absolute path to run in. If the workspace's `cwd` is empty, the action buttons are disabled and a hint reminds you to fix that first. Fill in the **Working directory** field on the Configuration tab, save, and the controls light up again.
2. **Services need runtime config.** Service commands only show up if there's a runtime config somewhere in the chain — either inherited from the project workspace or overridden on this execution workspace. If neither exists, the services list stays empty with a short note; jobs may still run if they're defined and a `cwd` is set.

The tab groups commands into two sections:

- **Services** — long-running processes like `pnpm dev`, a Postgres container, or a build watcher. For each service you'll see start, stop, and restart controls and the service's last observed status.
- **Jobs** — one-shot commands like `pnpm db:migrate` or a test runner. Each job has a single run action.

When Paperclip is busy running an action (for example, starting a service), the controls show a pending state and block duplicate actions. On success you'll see a short confirmation — "Workspace service started.", "Workspace job completed." — and on failure, the error message from the adapter appears in red. Either way, the full history ends up in the Runtime logs tab.

---

## Configuration tab

The Configuration tab is where you inspect and edit everything that makes this workspace concrete — the path on disk, the repo and branch it points at, the provisioning and teardown commands, and any runtime overrides specific to this execution workspace.

![The Configuration tab of the LAR-32 list dedupe workspace, with its branch, base ref, repository and worktree path](../../user-guides/screenshots/light/workspaces/configuration.png)

### Workspace settings

The **Workspace settings** card holds the editable fields for the workspace. Most of these are populated when Paperclip provisions the workspace; you usually only need to touch them when an agent or project has moved, a branch was renamed, or the provisioning scripts changed.

- **Workspace name** — a human label used in lists, breadcrumbs, and notifications.
- **Branch name** — the git branch this workspace is checked out on. For isolated worktrees, this is typically something like `PAP-946-workspace`.
- **Working directory** — the absolute path on disk. This is where the agent runs its commands. If this path is empty, Paperclip can't run any local commands for this workspace — it's the single most important field to keep correct.
- **Provider path / ref** — the path or reference used by the workspace provider. For git worktrees this is the worktree path; for other providers it's whatever reference that provider needs.
- **Repo URL** — the remote URL the working directory was cloned from. Used for linking out to GitHub/GitLab in the UI.
- **Base ref** — the ref the workspace branched off from, for example `origin/main`.
- **Provision command** — runs when Paperclip prepares this execution workspace (for example, a script that clones a worktree and installs dependencies). If you leave it empty on a git worktree and your repository has a `scripts/provision-worktree.sh` file, Paperclip runs `bash ./scripts/provision-worktree.sh` instead. A command you set always wins. Keep that script quick, because it can run each time Paperclip prepares the worktree for an agent, including when it reuses an existing one. Paperclip's own repository has no file at that path, so its worktrees get no default provision step. To run Paperclip's own setup, enter `bash ./scripts/setup-paperclip-worktree.sh` as the provision command. A project on the Paperclip repository that still has `bash ./scripts/provision-worktree.sh` set needs changing, since that repository doesn't have that file.
- **Teardown command** — runs when the execution workspace is archived or cleaned up.
- **Cleanup command** — an optional workspace-specific cleanup step that runs before teardown (for example, killing a stuck `vite` process).

At the top right of this card you'll find a **Close workspace** button. Closing runs the teardown and cleanup commands, and transitions the workspace to `archived` or `cleanup_failed` depending on how those commands exit. If a previous close attempt left the workspace in `cleanup_failed`, the button changes to **Retry close**.

Below the command fields you'll see a **Runtime config source** notice. It tells you at a glance whether this execution workspace is:

- inheriting the runtime config from its project workspace,
- overriding the project workspace config with its own, or
- has no runtime config at all yet.

If this workspace is overriding the inherited runtime, you can click **Reset to inherit** to drop the override and go back to the project workspace default.

For the rare cases where you need to tweak the raw runtime JSON, expand the **Advanced runtime JSON** panel. It contains:

- A checkbox — **Inherit project workspace runtime config** — that toggles override vs. inherit mode.
- A JSON textarea where you can edit the workspace's `commands` object. Both legacy `services` arrays and the newer `commands` array (supporting both services and jobs) are accepted.

Changes in the Workspace settings card stay local until you click **Save changes**. The **Reset** button reverts the form to whatever Paperclip has currently persisted, so you can back out of a half-edited change without reloading the page.

### Workspace context

The **Workspace context** card (labelled "Linked objects" in the UI) shows the other Paperclip entities this execution workspace is connected to:

- **Project** — the project this workspace belongs to.
- **Project workspace** — the project-level workspace this execution workspace was provisioned from. Runtime config inheritance follows this link.
- **Source issue** — the issue that originally triggered this workspace's creation, if any. Clicking it takes you to the issue detail page.
- **Derived from** — if this workspace was created by splitting or branching off another execution workspace, you'll see a link back to the original. This is how Paperclip represents follow-up worktrees that share a code lineage with an earlier one.
- **Workspace ID** — the raw identifier, shown in monospaced text and copyable for API calls or debugging.

Use this card to navigate quickly back to the project, the issue that kicked off the work, or the parent workspace this one derived from.

### Concrete location

The **Concrete location** card summarises the physical and git-level facts about the workspace. It doesn't introduce new fields — everything here also appears in Workspace settings — but it's formatted for fast scanning and copying rather than editing.

- **Working dir** — the absolute path, with a copy button so you can paste it into a terminal.
- **Provider ref** — the provider-specific reference or worktree path.
- **Repo URL** — when set to a valid `http(s)` URL, this becomes a clickable link out to the remote.
- **Base ref** — the starting ref the workspace was branched from.
- **Branch** — the active branch name.
- **Opened** — timestamp when Paperclip first opened the workspace.
- **Last used** — the most recent time an agent interacted with it.
- **Cleanup** — if Paperclip has scheduled this workspace for cleanup, the eligible-at time and the reason are shown here. Otherwise this reads `Not scheduled`.

Together, Workspace settings, Workspace context, and Concrete location give you everything you need to answer "what is this workspace, where does it live, and what is it connected to?"

### Working with runtime config overrides

Runtime configuration is one of the places where project defaults and workspace-specific needs sometimes pull in different directions. Paperclip resolves this with a two-level inheritance model:

1. The **project workspace** defines a baseline runtime config. This is what gets applied to every execution workspace carved out of that project workspace unless you explicitly override it.
2. The **execution workspace** can either inherit that baseline or override it with its own `workspaceRuntime` object.

The **Runtime config source** notice on the Configuration tab tells you which of these is currently in effect:

- **Execution workspace override** — this workspace has its own runtime config and ignores whatever the project workspace provides. Use this when a specific worktree needs a different port, a different dev command, or extra jobs that don't belong on every workspace.
- **Project workspace default** — this workspace is inheriting the project's runtime config as-is. This is the common case and the one you should aim for — overrides add drift and should be the exception.
- **None** — neither level has runtime config defined, so Paperclip can't start services. Jobs may still run if they're provided, but services won't appear in the Services tab.

If you've added an override and want to go back to inheriting, click **Reset to inherit** — it clears the override and the workspace falls back to the project workspace's config. If the project workspace has no runtime config of its own, that button is disabled; you'd otherwise be resetting the execution workspace to "None".

The **Advanced runtime JSON** panel is hidden behind a disclosure triangle on purpose. Editing the raw JSON is a power-user path; for most teams, configuring services at the project level is enough. When you do need to edit it, the panel accepts both shapes:

- The legacy `{ "services": [...] }` array, kept for backwards compatibility.
- The newer `{ "commands": [...] }` array with `kind: "service"` or `kind: "job"` entries, which is what new workspaces should use.

Paperclip validates the JSON when you hit **Save changes**; if it can't be parsed or isn't a JSON object, you'll get an inline error and the save is aborted.

---

## Runtime logs tab

Switch to the Runtime logs tab to see what Paperclip has actually done with this workspace — which commands ran, when they ran, how they exited, and what they printed.

![The Runtime logs tab of the LAR-32 list dedupe workspace, listing recent commands such as pnpm dev, the database migrations and pnpm install, each with its outcome](../../user-guides/screenshots/light/workspaces/runtime-logs.png)

Under the **Recent operations** heading, each entry represents one workspace operation:

- The **command** that ran (or the **phase**, if this was a lifecycle step rather than a named command).
- The **start time** and, if the operation has finished, the **end time**.
- A short excerpt of **stdout** or, when the command failed, a short excerpt of **stderr**. The stderr excerpt is highlighted in red so you can spot failures at a glance.
- A **status pill** on the right showing whether the operation is running, succeeded, or failed.

This tab covers both kinds of operations:

- **Runtime operations** — service starts, stops, restarts, and one-shot jobs you trigger from the Services tab (or the header quick controls).
- **Cleanup operations** — provision, teardown, and cleanup command runs that happen when Paperclip prepares or closes the workspace.

If nothing has happened yet, you'll see "No workspace operations have been recorded yet." When the operation log fails to load, the error message from the server is shown in red.

Use this tab as your first stop when an agent reports that a service didn't come up, a job failed, or the workspace refused to close. Most of the time, the stderr excerpt is enough to diagnose the problem; the timestamps make it easy to correlate a failed heartbeat run with the exact command that broke.

### How operations map to what you did

If you're new to the Runtime logs tab, it helps to know which UI actions produce which operation entries:

- Clicking **Start** on a service in the Services tab creates an operation with the service's command, a `started` phase, and — on a successful start — a running or finished status depending on whether the service stays alive or exits immediately.
- Clicking **Stop** or **Restart** on a service produces a short operation that records how the service was terminated or bounced.
- Clicking **Run** on a job produces a single operation with the job's command; its final status reflects the job's exit code.
- **Close workspace** (from the Configuration tab) runs the cleanup command and then the teardown command in sequence. Each appears as its own operation so you can tell which of the two failed if the close ends in `cleanup_failed`.
- **Provision** operations are emitted automatically when Paperclip first prepares the workspace; you won't trigger these from the UI, but you'll see them here when debugging first-boot problems.

If nothing about a failure is obvious from the excerpt, remember that excerpts are truncated. Reach into the underlying worktree on disk, re-run the command manually from that directory, and compare its output to the excerpt — the mismatch usually points at an environment or permissions difference between the agent's runtime and your shell.

---

## Tasks tab

The Tasks tab shows every issue that has ever run against this execution workspace — not just the source issue that created it, but also retries and any other task set to reuse the workspace.

![The Tasks tab of the LAR-32 list dedupe workspace, with the workspace summary above the list of tasks that ran in it, here only LAR-32](../../user-guides/screenshots/light/workspaces/issues.png)

The list uses the same components and filters as the main issues view, so you get:

- Issue identifier, title, status, priority, and assignee at a glance.
- The **live-run indicator** — issues whose heartbeat is currently running against this workspace are highlighted so you can see what's active right now.
- Inline actions for updating issue status, reassigning, and opening the issue detail page.
- The view's local state — which columns are visible, how you've sorted — is remembered under the `paperclip:execution-workspace-issues-view` key, so different execution workspaces can have different preferred layouts.

This tab answers three common questions:

- "What work has this workspace actually been used for?" — scroll the list.
- "Is anything running against this workspace right now?" — look for a live-run highlight.
- "Can I safely archive this workspace?" — if every issue here is `done`, `cancelled`, or otherwise inactive, you're probably safe.

If an issue in the list needs to be reassigned or rescheduled before you can close the workspace, click through, make the change, and come back — the list updates automatically.

### Source issue vs. linked issues

Two different relationships show up on the Tasks tab and in the Configuration tab's Workspace context card, and it's worth keeping them straight:

- The **source issue** is the single issue that originally caused Paperclip to provision this workspace. It's stored on the workspace itself and appears in the Workspace context card. For isolated worktrees created from a specific task, this will typically be the task that kicked the whole flow off.
- The **linked issues** listed on the Tasks tab are every issue that has ever been attached to this workspace, including the source issue and any issue set to reuse it. Subtasks normally aren't in this list, because each one [gets its own workspace](#subtasks-get-their-own-workspace).

When you're deciding whether it's safe to archive, look at the full linked list, not just the source issue. An archived workspace takes all its branch state with it, and a task that still references it will end up without a valid cwd the next time it runs.

---

## Archiving and cleanup

Closing a workspace is a two-step operation in Paperclip:

1. **Cleanup** — the cleanup command (if any) runs first. This is where you stop stray dev servers, free ports, and do anything that would otherwise prevent teardown from succeeding.
2. **Teardown** — the teardown command then dismantles the workspace itself. For git worktrees this typically removes the worktree directory and prunes the branch; for other providers it does whatever that provider considers cleanup.

If both succeed, the workspace transitions to `archived` and disappears from the default workspace list. If either fails, the workspace transitions to `cleanup_failed` — it's still there, still visible, and the **Close workspace** button changes to **Retry close** so you can try again after fixing whatever went wrong. Until a retry succeeds, the workspace keeps whatever state it had before the close was attempted.

A shared workspace that's a plain folder, with no Git repository, can close normally: Paperclip treats it as having no Git state to lose. If a folder has a `.git` entry that Paperclip can't read, such as a broken pointer, the close is still blocked with *Paperclip could not verify the workspace git status. Retry before destructive cleanup.*

Some practical tips:

- Before closing, check the Runtime logs tab for anything still running. Services that are `running` will be stopped as part of cleanup, but jobs that are genuinely in-flight will also be killed — make sure you're not about to interrupt something important.
- Review the **Tasks tab** for any issue still in `in_progress` that's tied to this workspace. Archive the workspace only after those issues are done, cancelled, or moved to another workspace.
- If an agent had uncommitted changes on the branch, those changes go away at teardown. Either merge the branch first or stash/commit anything you want to keep.

The **Cleanup** row on the Concrete location card tells you whether Paperclip has already scheduled the workspace for automatic cleanup — for example, because it's been idle past a retention window — and what the reason is. If you see a scheduled cleanup you didn't expect, look at the project's workspace lifecycle settings to understand why.

### Automatic cleanup of finished work

Isolated worktrees add up fast. Each one carries its own installed dependencies and build output, and a recurring task makes a new one every run. So Paperclip tidies up finished work on its own, in stages. Nothing here touches a workspace while any task in its tree is still open, a run is queued or running, or a runtime service is up.

1. **Compaction, about an hour after the task tree finishes.** Once every task in the tree is done or cancelled, the reaper removes regenerable folders from the worktree: `node_modules`, `dist`, `build`, `coverage`, `storybook-static`, `target`, `.cache`, `.next`, `.nuxt`, `.parcel-cache`, `.svelte-kit`, `.turbo`, and `.vite`. It only removes a folder that your repository's own `.gitignore` ignores and that holds no tracked files. The worktree, its branch and commits, your tracked and untracked files, and other ignored files such as `.env` all stay, and the workspace stays active. If the task resumes, the workspace's provision command runs again and rebuilds what it needs, just like it does for a new worktree.
2. **Archiving after the cooldown.** The reaper archives a finished workspace and removes its worktree after a one-day cooldown, as long as the work was delivered and the files are clean. You can reopen the task inside that window.
3. **Git expiration (opt-in).** Operators can also let Paperclip remove Paperclip-owned worktrees 24 hours after the whole task tree finishes, even if the work was never merged. Before it deletes anything, Paperclip proves the exact commit can still be fetched from upstream and saves a recipe for rebuilding it, including nested project repositories and a local `.claude/settings.local.json`. Anything it can't reproduce, such as uncommitted changes, unknown ignored files, or a live run, keeps the workspace on disk. When someone reopens the task later, Paperclip rebuilds the worktree at the saved commit, even if upstream has moved on since. If the repository can't be reached at that point, the request fails with a retryable error and your draft comment is kept, so you can try again once access is back.

Operators tune all of this with environment variables: `PAPERCLIP_WORKSPACE_COMPACTION_DELAY_HOURS` and `PAPERCLIP_WORKSPACE_COMPACTION_ENABLED` for compaction, `PAPERCLIP_WORKSPACE_REAPER_COOLDOWN_DAYS` for the cooldown, and `PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED`, `PAPERCLIP_GIT_CACHE_EXPIRATION_DRY_RUN`, and `PAPERCLIP_GIT_BASE_EXPIRATION_ENABLED` for Git expiration. Git expiration is off by default and starts in dry-run mode when you turn it on. See [Environment Variables](../../reference/deploy/environment-variables.md#server-configuration).

### Restore points for unsaved work

Plain Git expiration only removes a worktree it can rebuild exactly from upstream, so a worktree with uncommitted edits or commits nobody pushed stays on disk for good. Restore points close that gap. When an operator turns them on, Paperclip saves that unsaved work before it removes the worktree, and puts it back when the work resumes.

Restore points build on Git expiration, so they only do anything while `PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED` is `true` (and they follow its dry-run setting). Turn them on with `PAPERCLIP_GIT_RESTORE_POINTS_ENABLED=true`. They're off by default, and they only cover Paperclip-owned isolated Git worktrees, not workspaces a storage plugin manages.

**What a restore point saves.** Your uncommitted and staged changes, untracked files, local commits that aren't on upstream, file permissions, and ignored files that aren't regenerable build output or caches. Each nested project repository under `.paperclip-repositories/` that has unsaved work gets its own restore point. If a nested checkout was converted from an older standalone clone, it can still carry copies of upstream branches that were later deleted or force-pushed. Their commits go into the restore point too, so they no longer keep the worktree on disk. Another local branch (or, in a standalone nested clone, a tag) with commits its remote doesn't have still keeps the worktree on disk. A few things are never saved:

- Files named `.env` or `.env.*` that Git doesn't track. Paperclip deliberately leaves them out, and they don't keep the worktree on disk either, so they're gone once the worktree is removed. Recreate them, for example from your provision command.
- Regenerable folders such as `node_modules` and `dist`. The provision command rebuilds them, just as it does after compaction.

If a worktree can't be captured, it simply stays on disk as before. That happens, for example, when it has submodules, special files, a nested repository Git doesn't track, files that go through a Git filter such as LFS, unresolved merge conflicts, or a draft commit message left by an aborted commit. It also happens when the save would be too big: more than 20,000 changed files, a single file over 64 MiB, more than 256 MiB of changes in total, or more than 1,000 unpushed commits. The limits are much higher when `PAPERCLIP_ISOLATED_SOURCE_REHOME_ENABLED` moves a workspace's private clone onto the project's shared clone (see [Extra project repositories share one clone](#extra-project-repositories-share-one-clone)): up to 500,000 changed files and 1 GiB of changes, because that transfer stays on the same machine. Converting nested clones still uses the normal limits.

**When it happens.** A finished task tree gets a restore point once all of its tasks have been done or cancelled for `PAPERCLIP_GIT_RESTORE_POINT_TERMINAL_DELAY_DAYS` (three days by default). Only the tasks that actually use the workspace count here. If you close a parent task while its children stay open in their own workspaces, the parent's worktree can still be saved and removed. Restore points can also clear out worktrees of tasks that are still open but have gone quiet. If nothing in the task tree, in other tasks using the workspace, or in their runs has changed for `PAPERCLIP_GIT_RESTORE_POINT_IDLE_DAYS` (seven days by default), Paperclip removes the worktree, saving a restore point first if it has unsaved work. A queued or running run, a running service, or a pending recovery always keeps the worktree in place.

**Where it's kept.** Each restore point is encrypted with its own key, which is in turn protected by the instance's secrets master key. The encrypted file goes into the instance's configured [storage](../../reference/deploy/storage.md). If that storage is S3, set `PAPERCLIP_SECRETS_MASTER_KEY` as an environment variable. Without it, worktrees that need a restore point stay on disk, because a key that only lives on the server's disk might not outlast the bucket.

**Getting the work back.** You don't have to do anything. When an agent picks the task up again, or a comment or agent update reopens it, Paperclip rebuilds the worktree at its saved commit and then applies the restore point on top, so the agent finds its files exactly as it left them. If the restore fails, nothing starts in an empty workspace: the run fails, or the comment or update that reopened the task is rejected with a retryable error, and you can try again. Paperclip never overwrites a worktree that has diverged from the saved state.

**How long they last.** `PAPERCLIP_GIT_RESTORE_POINT_RETENTION_DAYS` (90 by default) counts from when the last task in the tree was done or cancelled. While any task in the tree is open, the restore point is kept. Once the window passes, Paperclip deletes the restore point and records that it has expired. Deleting the task or the company removes its restore points promptly.

#### When the saved state has expired

If a task's workspace comes back after its restore point has been deleted, including one belonging to a nested repository, Paperclip doesn't fail. It reopens a fresh worktree on the task's branch, clones the project's nested repositories again before the provision command runs, and posts this system comment on the task:

> The saved state of this workspace expired, so it was reopened as a fresh workspace on its branch. Unpushed and uncommitted work from before it was cleaned up is no longer available.

The branch picks up from its tip if the repository still has it. Otherwise Paperclip creates it again from the base ref. Anything you pushed is still on your remote, but treat unpushed and uncommitted work from before the cleanup as gone. The same warning is recorded on the workspace's `execution_workspace.reopened` activity.

#### Private repositories

When expiration, a re-home, a nested clone migration, or a reopen needs to reach a workspace's remote, it signs in as the task itself: the task's responsible user and assigned agent, the same identity the agent's own runs use. So workspaces with private repositories expire, move, and come back just like public ones, instead of staying on disk because the remote couldn't be read.

### Task directories without a repository

A task in a project with no repository doesn't get a Git worktree. Its agent works in a plain task directory under the instance's `isolated-workspaces` folder, one per company and task. Git expiration can't help with those, so operators can let Paperclip reclaim them separately:

1. **Saved, then removed.** Once every task in the tree has been done or cancelled for `PAPERCLIP_GIT_RESTORE_POINT_TERMINAL_DELAY_DAYS` (three days by default), Paperclip saves the whole task directory as an encrypted restore point, archives the workspace, and removes the directory. A `node_modules` folder that sits next to a `package.json` is left out, because it can be reinstalled. The same size limits as worktree restore points apply. A directory that's too big stays on disk. One that changes while it's being saved stays too, and Paperclip tries again later.
2. **Restored on reopen.** When the task reopens, Paperclip puts the directory back exactly as it was before the agent starts. If the restore point has already expired, the task gets an empty directory and this system comment:

   > The saved files of this task directory expired, so it was reopened as an empty directory. Files from before it was cleaned up are no longer available.

3. **Orphans cleared after a grace period.** Some task directories have no live workspace attached, for example because a shared workspace was archived by hand and the task no longer points at it. Paperclip deletes one once two things are true for `PAPERCLIP_TASK_DIRECTORY_ORPHAN_GRACE_DAYS` (seven days by default): its task tree has been closed that long, and none of its files has changed in that time. If the task no longer exists, only the file check applies. No restore point is made for these, and an active run, service, lease, or recovery action always keeps the directory.

Turn it on with `PAPERCLIP_TASK_DIRECTORY_RETENTION_ENABLED=true`. It doesn't need Git expiration, but saving and removing finished directories needs restore points (`PAPERCLIP_GIT_RESTORE_POINTS_ENABLED=true`, plus `PAPERCLIP_SECRETS_MASTER_KEY` on S3 storage). It starts in dry-run mode, where it only logs each directory it inspects (look for `Isolated task directory retention inspected` and `Isolated task directory inspected`, with an outcome of `dry_run` and the bytes it would free). Set `PAPERCLIP_TASK_DIRECTORY_RETENTION_DRY_RUN=false` when you're happy with what it reports.

**Tasks with no project.** A task with no project at all can also run in an isolated workspace without a repository, as long as neither the agent nor the task sets its own workspace strategy. On the Paperclip host, in a sandbox, or in a plugin environment, its agent gets its own task directory instead of the task being stopped for having no project. A [low-trust](../../administration/trust-and-low-trust-review.md) task gets one only in a sandbox. On an SSH environment, an isolated task still needs a project.

---

## Troubleshooting checklist

When something doesn't behave, run through this checklist before filing a bug:

- **Is the `cwd` set and correct?** Without an absolute working directory, no local command can run. Configuration tab → Workspace settings → Working directory.
- **Is the branch still there?** If someone deleted the branch outside Paperclip, the agent will fail when it tries to check out. Re-create or re-point the branch.
- **Does the runtime config actually apply?** Look at Runtime config source on the Configuration tab. If it says "None", no service commands will be available.
- **Is another workspace holding the port?** Two isolated worktrees on the same machine that both inherit a dev server config will both try to bind. Either override the port on one of them or only start one at a time.
- **Did a previous close fail?** If the workspace is in `cleanup_failed`, you'll keep getting stale state until you either retry the close or manually fix the underlying problem and then retry.
- **Is the agent looking at the right workspace?** A subtask, or a task created with `inheritExecutionWorkspaceFromIssueId`, gets [its own workspace](#subtasks-get-their-own-workspace) and won't see this one's files. To work here on purpose, choose **Reuse existing workspace** on a task that isn't a subtask of the one using this workspace.

Most workspace-level issues come down to one of these six questions.

### When a task stops before the agent starts

Two workspace problems show up in the task thread, as a notice or a **Retry** button, instead of a failed run:

- **The starting branch doesn't exist.** If a task asks for a branch the repository doesn't have (say `main` in a repository that only has `master`), the notice says the branch wasn't found. When Paperclip can read the repository's default branch, it offers a **Use `<branch>` & retry** button. Otherwise, choose **Choose another branch**, type one under **Starting branch**, and click **Save branch & retry**. This changes only that task's starting branch, and Paperclip never switches branches silently.
- **The task couldn't start because its workspace is restricted.** An older task can keep its workspace inside a shared project checkout that also holds another task's workspace. If this run can't read that other task, Paperclip stops before the agent starts rather than copy restricted files, and a **Retry** button appears above the task's message box in place of the usual notice. Click **Retry** and Paperclip moves the task to its own isolated workspace from the project's repository, on a fresh branch for the task, then starts it again with the same agent, model, and environment. You don't need to pick a workspace or ask for access to the other task. The old workspace is kept as it was: its local files aren't copied over or deleted, so push any unpublished work from it if you still need it. If you've already chosen a new workspace for the task, Retry uses your choice instead. When Retry is greyed out, hover it to see why (for example, *"Wait for the current run to finish."*). A fresh task that uses the project's default workspace doesn't hit this: in the same situation it gets its own clone of the project's remote repository instead.

Other workspace problems do fail the run, and the task page tells you why. Once Paperclip has stopped retrying, the status line reads *Couldn’t prepare the task folders.* followed by the reason, for example *Import the local folder for project "Billing" before attaching it to a remote task.* or *A saved project folder is no longer accessible or its trust policy no longer permits this task.* Sensitive details are redacted first. Fix what it names, then click **Retry**.

If a task's sandbox was destroyed before its edits were saved, the last run stays failed and the task offers **Continue from saved sources**. A board member with runtime access picks the task attachments to rebuild from, records what's still missing and which external actions must not be repeated, and clicks **Rebuild and continue**. Paperclip starts a fresh session through its normal execution checks. The lost edits themselves aren't recovered, so attach any surviving source files to the task first.

---

## Isolation and git worktrees

Paperclip's default for "isolated" execution workspaces is a **git worktree** branched off the project workspace's base ref. If you haven't used git worktrees before, here's what that means in practice:

- A worktree is a second (or third, or tenth) checkout of the same repository, living at a different path, with its own branch checked out.
- They share the same underlying object database with the primary checkout, so creating a worktree is cheap — no full re-clone, no duplicated history on disk.
- Because each worktree has its own working directory, agents in different worktrees can't accidentally overwrite each other's uncommitted changes.

When Paperclip provisions an isolated workspace:

1. It picks a path under the project workspace's worktree directory.
2. It creates a new branch off the configured base ref (for example, `origin/main`).
3. It checks that branch out into the new worktree path.
4. It runs the provision command so dependencies, env files, and any other per-worktree setup are in place before the agent starts.

From the agent's perspective, all of this is invisible — it just gets a `cwd` that's ready to read, edit, and run. From your perspective as a board operator, the Concrete location card on the Configuration tab shows exactly which path and branch were picked, so you can always drop into that directory yourself to inspect or debug.

### Extra project repositories share one clone

When a project has more than one repository, each task worktree also gets a checkout of every extra repository under `.paperclip-repositories/<name>`. Paperclip makes these checkouts Git worktrees of a single shared clone per project and repository, the same way task worktrees share the project's main clone. The repository's history is stored once, and each new task only adds its own working files. This applies to extra repositories that have a repository URL and no local folder.

Instances that ran older versions may still have full standalone clones lying around. Operators can move them onto the shared clone, keeping each workspace's exact state:

- `PAPERCLIP_NESTED_CLONE_MIGRATION_ENABLED=true` converts standalone nested clones in open workspaces into worktrees of the shared clone, keeping their branches and local history, and then deletes the standalone clones.
- `PAPERCLIP_ISOLATED_SOURCE_REHOME_ENABLED=true` moves open isolated workspaces that still have their own private clone onto the project's shared clone, then deletes the private clone once nothing else uses it and everything in it can be fetched again: its checkout is clean and its history is either in the shared clone or on the remote. A clone holding work that exists nowhere else is kept. This one also needs Git expiration (`PAPERCLIP_GIT_CACHE_EXPIRATION_ENABLED=true`).

Both are off by default. Each has a matching `_DRY_RUN` variable that only logs what it would change. Any workspace that can't move safely is left exactly as it is.

### When a plugin stores the project

Some projects keep their code somewhere other than the Paperclip host — for example inside remote agent computers — through a [storage plugin](../../administration/plugins.md#plugins-that-store-your-projects-code). The idea is the same: an isolated task still gets its own branch and checkout. The difference is that the plugin prepares, checks, and removes those checkouts in its own storage, so there's no host folder for you to drop into, and file browsing isn't available for those workspaces. A new project's storage comes from the environment it's created in, so a plugin being installed (or marked as a default) doesn't put projects on it by itself; see [the Create project dialog](projects.md#searching-sorting-and-actions). A project stays on the storage it was given when it was created, whether that's a plugin or Paperclip's own: installing a storage plugin doesn't move existing projects, and a project can't switch storage later. If a task on a plugin-backed project runs in an environment that can't use that plugin's storage, the run stops before the storage plugin does any work, with a message naming both, such as *This project's workspace storage (…) does not support the environment "…". Use an agent in a compatible environment, or create a project for this environment.* A project with no repository or folder ignores its saved storage when a task runs, and its tasks use a plain task directory. On a remote environment, this only applies if the project has no other saved workspace settings. If the project uses private GitHub repositories, the plugin can only set up and clean out workspaces in the background once someone has given the project a [background GitHub authorization](projects.md#background-github-authorization). If a storage operation fails, the run names what went wrong and whether trying again can help; see [Workspace storage operation failed](../../how-to/debug-stuck-heartbeat.md#21-workspace-storage-operation-failed).

Once a plugin checkout for a task that's still open has gone unused for seven days (the default), Paperclip archives the workspace and has the plugin remove the checkout, unless the plugin reports uncommitted, untracked, or local-only changes, or work it can't recover from the remote or the base branch. Then the checkout stays and Paperclip checks it again 24 hours later. A later run on the task can reopen the workspace. Operators can change the wait with `PAPERCLIP_PLUGIN_WORKSPACE_IDLE_EXPIRATION_DAYS` or turn it off; see [Environment variables](../../reference/deploy/environment-variables.md).

### When the workspace lives in a sandbox

On an instance with an external PostgreSQL database and S3 storage, a new task that runs on [Paperclip Runner](../../reference/adapters/paperclip-runner.md) in a cloud sandbox keeps its working files in that sandbox, not on the Paperclip host. Paperclip saves encrypted copies to S3 when the workspace is prepared and when each run finishes. If the server is replaced or the sandbox goes away, the task carries on from the last saved copy, unpushed commits included. Changes made since the last save only exist in the live sandbox. Closing a clean, saved workspace frees the sandbox and keeps the saved copy for when you reopen the task. You can't run manual workspace commands, jobs, or services against it: do that work through an agent task. Your operator sets this up; see [Storage → Remote task workspaces](../../reference/deploy/storage.md#remote-task-workspaces). On the same kind of instance, a new task on an SSH machine keeps its files in a private folder on that machine in the same way; see [Run on a machine over SSH](../../experimental/environments.md#run-on-a-machine-over-ssh).

Saved copies leave out an untracked Python virtual environment (a folder with a `pyvenv.cfg` at its root), the same way they leave out an untracked `node_modules`, so a restored workspace won't have one until something recreates it. If the sandbox's disk is full, Paperclip makes one attempt to copy a standalone workspace out without writing to the sandbox. If that fails, the sandbox's files are kept.

Need code from another project in this kind of workspace? @-mention that project in the task's title, description, or a comment. Each Git repository configured on it then appears in the workspace under `.paperclip-repositories/<repo>-<hash>` as a writable copy for this task, and it's saved along with the rest of the workspace. A run can attach up to 10 extra projects this way, and it skips a newly mentioned project it isn't allowed to read. If access to a project already saved with the workspace is lost, or a project's trust policy doesn't permit the task, the task stops instead. A mentioned project that uses a local folder has to be imported first; until then the task stops and tells you so (see [When a task stops before the agent starts](#when-a-task-stops-before-the-agent-starts)).

### When isolation is overkill

Isolation has a cost: each worktree needs its own `node_modules` (or equivalent), its own dev server, its own migrations. For large projects this adds up. You probably don't want isolated workspaces for:

- **Purely read-only tasks** — research, summarising, reviewing documentation. Use the project primary workspace or a reused workspace.
- **Tasks that only touch issue metadata** — triaging, estimating, assigning. These don't need a checkout at all.
- **Coordination between multiple tasks on the same feature** — reuse a single workspace and let the tasks accumulate changes together.

Isolation pays off when agents are genuinely making code changes you'll want to review separately, or when you want to run several experiments in parallel without them tripping over each other.

---

## Observability at a glance

Pulling together the tabs, here's how the detail screen maps to typical questions you'll ask:

- "What is this workspace and where does it live?" → Configuration tab, the Concrete location card.
- "Why does this workspace exist and what's it attached to?" → Configuration tab, the Workspace context card.
- "Who decides how services run here?" → Configuration tab, the Runtime config source notice.
- "What has actually happened in this workspace?" → Runtime logs tab.
- "Who's been running against this workspace?" → Tasks tab.
- "Is anything running right now?" → Services tab (or the header quick controls) for service status plus Tasks tab (live-run indicator).

The breadcrumbs at the top of the screen also tie everything back together: **Projects → {project name} → Workspaces → {workspace name}**. From any workspace detail screen, you're always one click from the project and two from the workspace list.

---

## Common workflows

A few concrete patterns show up often enough to be worth calling out:

**Kicking off a new feature**
1. Create the issue and assign it to the agent who'll do the work.
2. Let Paperclip provision an isolated workspace when the agent checks out the task.
3. When the agent finishes and the branch is ready, review the branch in your usual git workflow.

**Recovering from a failed close**
1. Open the workspace and look at the Runtime logs tab to see which command failed.
2. Fix the underlying problem — a stuck process, a missing permission, a command that assumes the wrong shell.
3. Click **Retry close** and confirm the workspace transitions to `archived`.
4. If retries keep failing, drop into the worktree directory yourself and run the teardown command manually.

**Shipping a migration**
1. Create a job in the workspace's runtime config (for example, `db:migrate`).
2. Open the workspace and click **Run** on that job from the Services tab.
3. Wait for the operation to appear in Runtime logs with a successful status.
4. Link the resulting evidence to the issue — the operation timestamp is enough.

**Reusing a workspace across tasks**
1. On the task that should join in, choose **Reuse existing workspace** and pick the workspace. Setting `parentId` or `inheritExecutionWorkspaceFromIssueId` won't do this, because those give the new task [its own workspace](#subtasks-get-their-own-workspace). A subtask of a task that created or uses the workspace can't reuse it either.
2. Paperclip will wire the new issue up to the existing workspace on checkout.
3. On the Tasks tab of the workspace, you'll see the new issue alongside the original.

These patterns are just defaults — adapt them to how your team actually operates.

---

## You're set

Execution workspaces give agents the isolated, stateful environments they need to do reliable file-based work. The Workspace list shows you everything provisioned for a project; the Configuration tab keeps the path, repo, and runtime config in sync with reality; the Runtime logs tab tells you what actually ran; and the Tasks tab shows you who's been using it.

The next guide covers heartbeats and routines — how you decide *when* an agent runs, and why most agents should stay dormant until real work arrives.

[Heartbeats & Routines →](./routines.md)
