---
paperclip_version: v2026.1221.0
seo_title: Settings: Profile and Instance
seo_description: Two settings surfaces and why the difference matters. Covers your profile plus instance general, access, adapters, and experimental flags.
---

# Settings

Paperclip has two settings surfaces, and it matters which one you're looking at.

**Profile** is *your* account — your display name and the avatar that shows up next to your comments. Changing it only affects how *you* appear. Other board users on the same instance have their own profiles and see their own.

**Instance settings** are the admin controls. They don't live on a separate instance page — you reach them from the same **Settings** navigation as your organization (tabs like **Access**, **Experimental**, **Plugins**, and **Adapters**, plus the instance sections on **General**). Anything you change there applies to the whole Paperclip instance — every company, every user, every agent that runs against this install. If you're running Paperclip on a VPS that hosts five companies, an instance toggle flips for all five.

> **Note:** A change you save in Settings applies right away on the server that saved it. Each server process keeps its own copy of the instance settings for up to 2 seconds, though, so if you edit the `instance_settings` row directly in the database, or save through a second server process, other processes can take up to 2 seconds to pick up the change.

Company and instance settings now share one navigation. The instance-wide **General** controls described below live on the organization's own **General** page (see [Company Administration](./company.md#general-settings)), so instance admins reach them from the same place as the organization settings rather than a separate area.

This guide walks through both, section by section.

---

## Profile

![The Profile page for Nora Lindqvist, with the avatar and its Change photo and Remove buttons above the Display name and read-only Email fields](../user-guides/screenshots/light/settings/profile.png)

To get here, click your avatar at the bottom of the sidebar to open the account menu, then click your picture and name at the top of the menu. That opens your public profile page; click **Edit profile** there to land on this page. It's scoped to you — nobody else's profile changes when you edit yours.

> **Tip:** The account menu also has an **Invite** row when you're allowed to invite people. It opens the **Members** page on its **Invites** tab. Unless your hosting operator hides the Members or Invites page, or a plugin adds its own account-menu action in that spot, it shows for instance admins, local boards, and company members whose role is owner, admin, operator, or member.

The profile page includes:

- **Avatar** — click the round image (or the **Upload photo** button) to pick a new image from disk. It's uploaded into Paperclip's file storage under the currently selected company's asset space. If no company is selected you can't upload — the page will tell you to select one first. Once an image is set, a **Remove** button appears next to the upload control.
- **Display name** — the name shown in the sidebar account footer, and the name other people see on your comments. When no name is set, the account menu shows "User". The field is capped at 120 characters.
- **Email** — read-only. Your email is managed by the auth session (the login provider), not by this page. If you need to change it, update it wherever you signed in from.

Click **Save profile** to persist name or avatar changes. The button is disabled while the name is empty or a save is in flight.

> **Upgrading from an older release?** On Paperclip Cloud, earlier releases showed a **Product analytics** switch below this form and an analytics banner. Both are gone, so there's no analytics choice to make on this page.

> **Note:** The avatar is stored as an asset under the *selected company*, but the profile itself is a user-level record. If you switch which company is selected in the sidebar later, your avatar keeps working — it's just that new uploads go to whichever company is active when you upload.

### Appearance

Want Paperclip light, dark, or matching your computer? Open the account menu, point at **Appearance**, and pick **Light mode**, **Dark mode**, or **System**. A check mark shows your current choice.

**System** follows your operating system's light or dark setting and switches when that setting changes. Your choice is saved in this browser, so another browser or device keeps its own.

If a plugin adds its own actions to the account menu, they sit at the top of its list of actions.

### Send shortcut

Would you rather have Enter add a new line? Below the profile form, turn on **Use ⌘+Return to send** (it reads **Use Ctrl+Enter to send** on Windows and Linux). Return or Enter then adds a new line, and ⌘+Return or Ctrl+Enter sends. With it off, Return or Enter sends and Shift plus that key adds a new line. The choice is saved for your account. On a phone or touchscreen, Return always adds a new line, and you send with the send button.

Until you choose, you get the instance's default: Enter sends, unless the instance's `enableLegacyComposerSubmit` setting is on.

### Keyboard shortcuts

Keyboard shortcuts are always on for everyone who's signed in — there's nothing to turn on, here or anywhere else. That covers inbox and task-list navigation plus the global shortcuts: `c` to create a task, `/` to search, `?` for the shortcuts cheatsheet, and `[` and `]` to toggle the sidebar and the side panel.

Shortcuts stay out of your way while you type: they ignore key presses inside text fields, and they don't fire while a dialog is open.

On a Mac or iPad, in the Coordinator workspace, **⌘** plus a number from 1 to 9 opens one of your own sidebar items: the agent tiles at the top first, then your pinned tasks and projects. It works even while you're typing. See [The sidebar](../experimental/coordinator-workspace.md#open-sidebar-items-with-a-number-key).

> **Upgrading from an older release?** Earlier releases had a **Keyboard shortcuts** switch — first on the instance **General** page, then on this Profile page, off by default. Both switches are gone, so after the upgrade shortcuts simply work for every signed-in user.

---

## Instance: General

![The instance-wide sections of the General settings page: Deployment and auth in Local trusted mode, the Censor username in logs toggle, and the Backup retention choices](../user-guides/screenshots/light/settings/instance-general.png)

There's no separate instance General page anymore. Open **Settings** and you land on **General** — the first item in the settings sidebar. The top of that page holds your organization's own settings (**Organization name**, **Description**, **Logo**, hiring, interaction governance, and agent observability). Scroll past **Agent observability** and you reach the instance-wide sections described below, sitting just above the **Danger Zone**. This is where you see how the instance was deployed and flip a few cross-cutting toggles.

When you're done, click **Back to app** at the top of the settings sidebar. It takes you to **Chat**, the same page the main sidebar's **Chat** item opens.

> **Upgrading from an older release?** Old links to the instance General or Heartbeats pages still work — they redirect to this **General** page.

### Deployment and auth

Next to the **Deployment and auth** heading, a small mode badge tells you which deployment profile this instance is running under. The text underneath explains what that means in practice:

- **Local trusted** — the instance is treating browser requests as a local board operator. No sign-in is required. This is the default when you run Paperclip on your own machine.
- **Authenticated public** — sign-in is required and the instance is intended to sit on a public URL.
- **Authenticated private** — sign-in is required, but the instance is intended for a private network (LAN, VPN, or similar).

Three status boxes summarize readiness:

- **Auth readiness** — whether the auth subsystem is fully configured.
- **Bootstrap status** — "Setup required" if the initial CEO/board setup hasn't completed yet, otherwise "Ready".
- **Bootstrap invite** — whether an active first-run invite link is outstanding.

These fields are informational. To change them you change the deployment itself — see [Environment Variables](../reference/deploy/environment-variables.md).

### Grok Bot

Lets organizations on this instance connect an existing Grok Bot as an agent. It's off until you turn it on, and it needs authenticated public HTTPS. Grok doesn't report usage or costs. Turning it off stops new assignments and blocks calls from connected Bots. This switch used to be on the Experimental page. When a hosting operator manages it, the section says *"Managed by your hosting operator."* and the switch is locked; an operator can also hide the section. To connect a Bot, see [External agents](../experimental/external-agents.md#grok-bot).

### Censor username in logs

Hides the username segment inside home-directory paths and similar operator-visible log output. Useful if you're sharing screen recordings or pasting transcripts. Off by default. Note that bare username mentions outside of path strings are not masked in the live transcript view — this is a best-effort filter, not a guarantee.

### Backup retention

Controls how long automatic database backups are kept at each tier. Paperclip backs up roughly every hour and then thins the backups out over time:

- **Daily** — every backup is kept for the selected number of days.
- **Weekly** — one backup per week kept for the selected number of weeks.
- **Monthly** — one backup per month kept for the selected number of months.

Each tier is a preset picker, so you can only choose from vetted retention windows. Backups are gzipped on disk. Longer retention means more storage — raise the windows only as far as your disk and compliance story require.

### AI feedback sharing

Controls whether thumbs-up / thumbs-down votes on AI output can send the voted output to Paperclip Labs. There are two buttons, plus a starting state:

- **No default saved yet** — the starting state. There's no button for it; the card just tells you the next thumbs up or thumbs down will ask once and then save your answer here.
- **Always allow** — voted AI outputs are shared automatically.
- **Don't allow** — voted AI outputs stay local.

The local vote is always saved regardless — this setting only controls whether the *content* leaves your instance. A **Read our terms of service** link sits on the same card.

### Sign out

A plain **Sign out** button, the last of the instance sections (just above the **Danger Zone**). It ends your session and sends you back to the login page. On a local-trusted instance there's usually nothing to sign out of, but the button is still shown unless your operator has hidden it.

---

## Instance: Access

![The Instance Access page, with the instance's four users listed on the left and Nora Lindqvist's organization access to Saltmarsh Studio and Larkspoon, and her current memberships, on the right](../user-guides/screenshots/light/settings/instance-access.png)

Instance Access is where you promote users to **instance admin** and pick which companies each user can see. This is different from the roles you grant *inside* a company.

### Instance-level vs. company-level roles

It's worth being explicit about this because the two feel similar:

- A **company membership** lets a user see and act within one specific company. A user can be a member of several companies, each with its own membership role (operator, manager, etc.). This is set per-company.
- An **instance admin** can see and manage the instance itself — add/remove instance admins, grant users company access, and open admin-only surfaces. This is set per-user on this page.

A user can be an instance admin without being a member of every company, and a company member without being an instance admin. The two layers are independent.

### Finding and inspecting a user

The left pane is a search box and a scrollable user list. Type a name or email to narrow it down. Each row shows:

- The user's name and email
- A green shield icon if they're currently an instance admin
- A count of active company memberships

Click a user to load their detail view on the right.

### Promote to instance admin

In the detail view, a button toggles the user's instance-admin status: **Promote to instance admin** if they're not one, or **Remove instance admin** if they are. The change takes effect immediately. Be deliberate — instance admins can grant themselves access to any company and can demote other instance admins.

### Company access

The lower half of the detail view is a grid of every company on the instance with a checkbox next to each. Tick the ones this user should be a member of, untick the ones they shouldn't, and click **Save organization access**.

Adding access creates an *active operator* membership by default. If the user needs a higher role inside that company (manager, for example), switch to that company and raise their role there — this page only controls *whether* they have access, not *what role* they have.

Beneath the checkbox grid, **Current memberships** lists what's actually on record, with role, status, and the last update date. Treat this as the source of truth — if it doesn't match what you set in the checkboxes, re-save.

> **Tip:** Running a VPS-hosted instance that hosts multiple companies? Use this page to onboard new people without sharing the database. Create their auth account (through your login provider), find them here, tick the companies they need, and save.

---

## Instance: Adapters

![The Built-in Adapters list on the Adapters page, with ACPX (retired), Claude Code, Codex, Cursor, Cursor Cloud and Gemini CLI, each showing its adapter type, its model count and a power toggle](../user-guides/screenshots/light/settings/instance-adapters.png)

The Adapters page (**Settings → Adapters**) is the operator view of every adapter currently registered against this Paperclip install. Adapters are how Paperclip talks to an AI runtime — Claude's local CLI, Codex, OpenAI, OpenClaw, and so on — so this is the surface you use when you need to add a new runtime, hide one from agent hiring menus, or upgrade a runtime's package to a newer release.

> **Alpha:** The external adapter system is still under active development. APIs and storage format may change between releases — reach for this page when you need it, but expect the details to keep evolving.

### Installed adapters

The page has two sections, stacked top-to-bottom:

- **External Adapters** — anything you have added yourself, whether from an npm package or a local path. Each row shows the adapter's display label, its registered `type`, the package name, the version, and how many models the adapter exposes.
- **Built-in Adapters** — the adapters that ship inside Paperclip itself. They cannot be removed, only hidden. If an external adapter has overridden a built-in (for example, a forked version of the Claude adapter installed from npm), you also see a synthesised "built-in" row tagged **Overridden by …** so it is obvious which built-in has been shadowed.

A small origin icon sits next to each external adapter: a folder for adapters installed from a local path, and a package icon for adapters installed from npm. Versions appear as a mono-typed `v1.2.3` badge.

### Health status

The row badges are the fastest way to read adapter health:

- **External** / **Built-in** — the source of the adapter.
- **v{version}** — the currently loaded package version.
- **Overrides built-in** — this external adapter is replacing a built-in of the same `type`.
- **Hidden from menus** / **Override paused** — the adapter still exists but is not offered when creating or hiring agents. Use this to stage a rollout without uninstalling.

Beneath the label, a subtitle line shows `type`, the npm package name (when different from the type), and the model count. A zero model count usually means the adapter loaded but could not enumerate models — check the package configuration before enabling it for agents.

### Enable / disable

Every row has a **power** icon on the right-hand side. Clicking it toggles the adapter's visibility without deleting anything:

- For regular adapters (both built-in and plain external), the power button flips the **Hidden from menus** state. Hidden adapters are kept registered and existing agents on that adapter continue to run, but the adapter is omitted from the adapter dropdown when creating new agents.
- For external adapters that **override a built-in**, the power button instead pauses or resumes the override. Pausing the override snaps every agent of that `type` back to the built-in implementation on their next run; resuming restores the external adapter.

Two more icons may appear on external rows:

- **Reload** (circular arrow) hot-swaps the adapter module in the running process. Useful after you have published a new version of a local-path adapter and want to pick up changes without bouncing Paperclip.
- **Reinstall** (download arrow) opens a confirmation dialog that checks the npm registry for the latest version, then pulls it and reinstalls the package. Existing agents will use the new version on their next run.

A **Remove** (trash) icon is available on external adapters only. Removing an adapter unregisters it, tears down its npm install on disk, and cannot be undone — Paperclip prompts for confirmation first.

### Per-adapter config

Adapters themselves do not expose configuration on this page — they are packages, not configurable singletons. Each **agent** picks an adapter and then fills in the fields that adapter requires (working directory, environment variables, credentials). Those per-agent fields live on the agent's Configuration tab, not here.

What this page gives you is the ability to add, upgrade, and retire the adapter packages that populate the agent adapter menu. To install a new external adapter, click **Install Adapter** in the top-right of the page. A dialog appears with two source modes:

- **npm package** — enter the package name (for example `my-paperclip-adapter`) and optionally a version. Paperclip installs the package from npm and registers it.
- **Local path** — paste a Linux, WSL, or Windows path to a checked-out adapter package. Paperclip auto-converts Windows paths and installs the adapter from disk. Local-path adapters are the fastest way to iterate on a new adapter before publishing.

In both cases the adapter package must export `createServerAdapter()` — the dialog reminds you of this contract.

For the full catalog of adapters Paperclip supports out of the box, along with the per-agent fields each one expects, see the reference docs: [Adapters overview](../reference/adapters/overview.md).

---

## Instance: Experimental

![The Experimental settings page, with the Classic workspace card and the warning banner above the Experimental features cards](../user-guides/screenshots/light/settings/experimental.png)

Experimental flags opt the instance into features that aren't yet defaults. They're gated here because they may change behaviour, performance, or migrations before they graduate.

### What "experimental" means here

An experimental flag in Paperclip is a feature that:

- Has shipped and works,
- Is being evaluated against real usage before it becomes the default, and
- May be renamed, reworked, or promoted to a core setting in a future release.

Turning one on is not dangerous in the "this will break your data" sense — but experimental features come **without compatibility guarantees**. They may break, change, or be removed at any time, and Paperclip doesn't promise migration or long-term support for them. The page carries a warning to this effect at the top. Flip flags when you have a reason to, not for curiosity; don't lean on an experimental feature for a workflow that has to stay stable, and expect to re-read the release notes if you upgrade.

### The available flags

Open **Settings → Experimental**. The instance-wide toggles come first, followed by up to two headed sections, and most cards are in alphabetical order. Where a flag has its own page in the [Experimental](../experimental/overview.md) section (or elsewhere in these docs), the name links to it.

Below the warning, before those sections, sit two personal cards. They change things for you only, not for the rest of the instance:

- **Legacy UI** brings back the previous colors, typography and agent portraits. It's off, so you get the refreshed look, until you turn it on. It applies only to the browser you set it in, and flipping it reloads the page. If your browser blocks site storage, the card shows *"Couldn’t save Legacy UI. Allow site storage in your browser and try again."*
- **[Classic workspace](../experimental/coordinator-workspace.md#use-the-classic-workspace-instead)** swaps the standard Coordinator workspace for the previous interface across every company on the instance. It's off by default, and old Coordinator experiment settings don't turn it on.

The first group of instance-wide toggles has no heading of its own:

- **[AWS Bedrock & AgentCore](../connectors/aws-bedrock.md)** — connect an AWS account through Workload Identity OIDC or IAM credentials for Amazon Bedrock models, hire AgentCore Runtimes you've deployed as agents, and link the account to AWS sandbox environments. It's off by default; turning it off hides it from onboarding, new-agent setup, connectors, and environments.
- **Beta skills** — lets agents pin beta releases of the Paperclip core skill. Turning it off returns every agent to the default live skill, without removing the pins you saved.
- **[Built-in Agents](../reference/api/built-in-agents.md)** — shows Paperclip-managed built-in agent surfaces (built-in roster badges and the built-in agent setup controls) and makes the built-in-agent API available. Turn it on before you provision `briefs`, `learning`, or `reflection-coach`; with it off, the built-in-agent routes return `404 Not Found`.
- **[Chat connectors](../connectors.md#chat-channels-experimental)** — connect agents to Slack, Discord, Microsoft Teams, and Telegram conversations. Turning it off hides chat setup. Existing chat connections are not removed, but Slack tools on a task bound to a Slack thread and Slack search are refused with *"Chat connectors are disabled"*, and a person's board comment is copied to the bound Slack thread only when it wakes the agent. AgentMail, GitHub review bots, and [Speko](../connectors/speko.md) voice are unaffected.
- **[Telegram Bot](../connectors/telegram.md#before-you-connect)** — lets people start and continue Paperclip work with an agent from Telegram. It's off by default and has its own switch, separate from **Chat connectors**. Turning it off hides Telegram Bot setup and connected-task controls, and new Telegram connections are refused with *"Telegram Bot is turned off on this instance, so this chat endpoint cannot be created."*
- **[Enable Isolated Workspaces](../experimental/isolated-workspaces.md)** — execution-workspace controls in project configuration and isolated (git-worktree) checkouts for task runs. If you're not using isolated workspaces, leave this off. Once it's on, a **Use Isolated Workspaces By Default** card appears at the bottom of this section.
- **[Experimental File Viewer](../experimental/file-viewer.md)** — task-detail controls for browsing and previewing workspace files.
- **[Muse — Personal agent](../experimental/external-agents.md)** — connect your personal Meta Muse: pair it, detect its receiver, and verify a background reply before assigning tasks. Needs an authenticated instance with a public HTTPS URL. Provider usage and cost aren't available. Turning it off blocks new work.
- **[OpenAI Dot](../experimental/external-agents.md)** — adds OpenAI Dot as a standalone agent choice. Pair your Dot and verify event delivery before assigning work. Needs an authenticated instance with a public HTTPS URL. Turning it off blocks Dot calls and new work, but saved connections are kept.
- **[Simplified English Interactions](../reference/skills/optional/content/simplified-english.md)** — tells agents to write confirmations, questions, suggested tasks, and checkbox prompts in ASD-STE100 Simplified Technical English, with brief context on what each decision needs.

**Chat connectors** is on by default on Paperclip Cloud and off by default on self-hosted instances. A value saved on the instance, or one set by managed configuration, still takes precedence.

Until **Telegram Bot** has a value saved on the instance, it takes the value saved for **Chat connectors**, and it's off when neither has been saved.

**Chat connectors** also covers [iMessage Photon](../connectors/imessage-photon.md): while it's off, iMessage Photon setup is hidden and its connection pages send you back to **Plugins**.

**Paperclip Developer Mode** — *"Internal tools for developing, testing, and debugging Paperclip."* You won't need these for day-to-day use.

- **[Auto-Restart Dev Server When Idle](../experimental/auto-restart-dev-server.md)** — only relevant under `pnpm dev:once`; restarts a stale dev boot once all local agent runs finish.
- **Managed Environment Only** — hides the local environment and runs all agents in the platform-managed environment.
- **Paperclip Developer Mode** — a switch for Paperclip maintainers.
- **Run tasks in this worktree** — only appears when the server is running inside a git worktree.
- **[Server Info Debug View](../experimental/server-info-debug-view.md)** — a "Server" section in the account drawer with the server restart time and running commit.
- **[Task Plan Decomposition](../experimental/plan-decomposition-panel.md)** — its switch no longer changes anything: accepted-plan decomposition history shows on a task's **Plan** tab whether it's on or off.

**Legacy** — *"These features are going to be removed."*

- **[Goals Sidebar Link](../guides/projects-workflow/goals.md)** — restores the **Goals** item in the Classic workspace's main sidebar while the goals surface is being evaluated.
- **[Separate Inbox + Task List](../experimental/task-chat.md#an-optional-combined-task-list)** — brings back the separate **Inbox** navigation item and pages in the Classic workspace. It's off by default, so Classic folds Inbox into **Tasks**: one Tasks row carries the unread badge, and its view menu reaches the **My work** and **Organization** task views. Coordinator always includes personal views in Tasks.

#### No longer on this page

If you're coming from an older release, a few toggles you may remember are gone:

- **[Coordinator workspace](../experimental/coordinator-workspace.md)** — no toggle any more. It's the standard workspace for everyone, and an earlier "off" setting no longer counts. Choose **Classic workspace** if you want the previous interface.
- **[Assistant connections (MCP)](../experimental/assistant-connections.md)** — no toggle any more. Connecting Codex, Claude, and other assistants is always available on an authenticated instance with a configured public URL, Cloud included. `enablePublicMcp` remains as a compatibility key, and stored or managed values are ignored.
- **[Agent Chat](../experimental/agent-chat.md)** — no toggle any more. It's available to everyone, even on instances that had it off. `enableAgentChat` remains as a compatibility key, and stored or managed values are ignored.
- **[Task Watchdogs](../guides/projects-workflow/task-watchdogs.md)** — no flag any more. Watchdog controls are always available on tasks.
- **[Artifacts V1](../guides/day-to-day/artifacts.md)** — no toggle any more. Stacks, tiles, and compact rows are how artifacts look on every instance. A hosting operator can still [hold the older cards in place](../guides/day-to-day/artifacts.md#if-your-instance-shows-the-older-cards).
- **[Auto-Create Recovery Tasks](../experimental/auto-create-recovery-tasks.md)** — retired, along with its preview and run actions.
- **[Cloud Sync](../experimental/cloud-sync.md)** — retired, toggle included. To move a company between instances, use [company Import/Export](../how-to/back-up-and-restore-a-company.md).
- **Smoke Lab** — retired, toggle included.
- **[Record Databases](../guides/day-to-day/databases.md)** — no toggle any more. The **Databases** page at `/records` is available on every instance. `enableRecords` remains as a compatibility key, and stored or managed values are ignored.
- **Streamlined Left Navigation Bar** — replaced by **Streamlined UI**, which is now standard too.
- **[Paperclip Runner](../reference/adapters/paperclip-runner.md)** — no toggle any more. It's available on every instance, Cloud included. `enableNativeRunner` remains as a compatibility key, and stored or managed values are ignored.
- **[Enable Environments](../experimental/environments.md)** — no toggle any more. Manage environments under **Settings → Environments**. `enableEnvironments` remains as a compatibility key, and stored or managed values are ignored.
- **[Grok Bot](../experimental/external-agents.md)** — moved to the [General](#grok-bot) page.
- **Streamlined UI** — no toggle any more. `enableStreamlinedUi` remains as a compatibility key, and stored or managed values are ignored.
- **[Enable External Objects](../experimental/external-objects.md)** and **Experimental fast responses** — no toggles any more. Their keys (`enableExternalObjects`, `enableFastResponses`) remain as compatibility keys, and stored or managed values are ignored.
- **[Memory connectors](../connectors/memory-connectors.md)** and the **Dreamdata connector** — no toggles any more. Their keys (`enableMemoryConnectors`, `enableDreamdataConnector`) are gone: the settings API no longer returns them, and Paperclip ignores them in older stored settings and in settings updates.
- **Interactive Decision Views** — no toggle any more. `enableInteractiveDecisionViews` remains as a compatibility key, and stored or managed values are ignored.
- **Decisions** — retired, toggle included. The Classic workspace's main sidebar no longer has a **Decisions** item.
- **Status Cards** and **Summaries** — removed, along with their toggles.
- **First task: propose with a plan document** — removed, toggle included.
- **Cloud starter inference** — no toggle any more.
- **[Classic Task Interface](../experimental/task-chat.md)** — removed, toggle included. Every task uses the chat-style task page. `enableClassicTaskInterface` remains as a compatibility key that always reads `false`, and stored or managed values are ignored.
- **[Project-based chats](../guides/projects-workflow/projects.md#project-chat)** — no toggle any more. Opening a project takes you to its chat, in every browser.
- **Command/Ctrl+Enter to Submit** — moved to your [Profile](#send-shortcut), where each person picks their own send key. For people who haven't picked one, `enableLegacyComposerSubmit` still sets the default.

Toggles take effect immediately on save. If one misbehaves, flip it back off — no migration is required.

---

## Operator controls for hosted deployments

If you run Paperclip for other people — a managed cloud, an internal shared server — you can shape which settings surfaces your users see and what the defaults are, without touching any user's data. Two environment variables do this. Both are read at boot, applied at read time, and **never persisted**: clear the variable and stock behavior comes back everywhere a user hasn't chosen otherwise. With both unset, the UI and API behave exactly as this page describes.

### Hide surfaces with `PAPERCLIP_HIDDEN_SETTINGS`

Set `PAPERCLIP_HIDDEN_SETTINGS` to a comma-separated list of surface keys to remove from the UI. Some keys also floor their mutation API with a `403` (carrying the `settings_operator_managed` code); the rest hide UI only, so agents and integrations keep working against the underlying routes.

The keys you can list:

- **Instance pages** — `instance.profile`, `instance.environments`, `instance.access`, `instance.experimental`, `instance.plugins`, `instance.adapters`. (The Instance General page is the settings root and can't be hidden; hide its sections individually instead.)
- **Company pages** — `company.members`, `company.invites`, `company.secrets`, `company.export`, `company.import`. Hiding `company.import` also floors the import API; the other company keys are UI-only.
- **Company sub-tabs and sections** — `company.secrets.vaults`, `company.secrets.proposals` (hide one tab while the Secrets page stays up), and `company.connections.fastResponses`, which hides the fast-response section of **Connections** and the **Fast responses** view under **Costs**. That key also floors the fast-response configuration API.
- **Instance General sections** — `instance.general.deploymentStatus`, `instance.general.censorUsernameInLogs`, `instance.general.backupRetention`, `instance.general.feedbackDataSharingPreference`, `instance.general.signOut`. Field-backed sections also floor writes to that field; `deploymentStatus` and `signOut` are read-only UI. The old `instance.general.keyboardShortcuts` key no longer exists — keyboard shortcuts are always on — so if it's still in your list, Paperclip ignores it and logs a warning.
- **Experimental flags** — `instance.experimental.<flagKey>` for any individual flag, or hide the whole page with `instance.experimental`.
- **Every experimental flag, now and later** — `instance.experimental.*`. The wildcard hides every toggle in the server's own feature catalog, so toggles added by a future upgrade arrive hidden too, with no change to your environment. The Experimental page itself stays reachable. To keep a few toggles available, add exceptions prefixed with `!`, such as `!instance.experimental.enableTeams`.

For example, this keeps the **Teams** toggle while hiding the rest of the feature catalog's toggles, and hides the **System plugins** page:

```sh
PAPERCLIP_HIDDEN_SETTINGS='instance.plugins,instance.experimental.*,!instance.experimental.enableTeams'
```

Exceptions only loosen the wildcard. If you also list a toggle explicitly, or hide the whole `instance.experimental` page, that wins no matter what order the entries are in — and an exception without the wildcard does nothing. Hiding a toggle never changes its value: the setting keeps whatever it was set to, and the settings API still lets you read it, but trying to change it returns `403` with `settings_operator_managed`. Images that predate wildcard support ignore the wildcard and its exceptions, so during a rolling upgrade keep any explicit per-toggle entries until every image is on the newer release.

Unknown keys are warned about and ignored rather than rejected, so you can roll one list across a fleet of mixed app versions — an image that predates a key simply keeps that surface visible instead of refusing to boot.

### Override defaults with `PAPERCLIP_SETTING_DEFAULTS`

Set `PAPERCLIP_SETTING_DEFAULTS` to a JSON object to replace the schema default of selected Instance General settings — currently `feedbackDataSharingPreference`. For example:

```sh
PAPERCLIP_SETTING_DEFAULTS='{"feedbackDataSharingPreference":"allowed"}'
```

Your value substitutes for the schema default at read time: any field still sitting at its default resolves to yours, while a user's explicit non-default choice always wins. Parsing is fail-closed — malformed JSON or an invalid value for a known field stops the server from booting, because a silently dropped policy default is worse than a loud failure. Unknown field names are warned about and ignored.

The two controls are orthogonal: pair them when you want a default *and* want the control hidden.

---

## Where to go next

- [Heartbeats & Routines](../guides/projects-workflow/routines.md) — the full picture of timer vs. event-driven wakes, and how to configure individual agents.
- [Environment Variables](../reference/deploy/environment-variables.md) — the deployment-level settings that the General page reports on (auth mode, bootstrap state, exposure).
- [Agent complaints and suggestions](agent-commentary.md) — agent-submitted feedback you read in Audit → Commentary, separate from the AI feedback-sharing preference.
