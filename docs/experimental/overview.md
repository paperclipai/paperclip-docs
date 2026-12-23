---
paperclip_version: v2026.1221.0
seo_title: Experimental Features
seo_description: Real, working features shipped behind opt-in flags while they are evaluated against live usage. What lives here, and what turning one on commits you to.
---

# Experimental features

Paperclip ships some features behind opt-in flags before they become default behavior. They're real, working features — you can turn them on today — but they're still being evaluated against real usage, so they live on a dedicated **Experimental** settings page instead of being on for everyone.

This section has one page per experimental feature: why it exists, how to turn it on, and how to use it.

![The Experimental settings page, with the Classic workspace card and a warning banner above the list of experimental features](../user-guides/screenshots/light/settings/experimental.png)

## What "experimental" means

An experimental feature in Paperclip:

- **Has shipped and works.** These aren't stubs — each flag gates a complete surface.
- **Has a feature gate.** Most flags are off by default. Paperclip Runner is experimental even though its gate defaults to on for self-hosted instances; Cloud can manage a different value.
- **Comes with no compatibility guarantees.** The app puts it plainly when you open the page: *"Experimental features may break at any time. These features are opt-in and come with no compatibility guarantees. They may change, break, or be removed without notice. Avoid relying on them for critical or production workflows."*

Check the feature's own page before changing its flag: hiding a surface and disabling execution can have different effects. Avoid relying on experimental behavior for a workflow that must stay stable, and read the release notes after an upgrade. Features may be renamed, reworked, promoted to core settings, or retired between releases.

## Turning a feature on

All experimental flags live in one place, and they're instance-wide (they apply to every company on your Paperclip instance):

1. Open **Settings → Experimental**.
2. Find the feature's card and flip its toggle.

**Experimental** sits near the bottom of the settings sidebar.

Changes take effect immediately — no restart, no migration. Each feature page in this section repeats the exact toggle name to look for.

Two cards work differently. **Legacy UI** and **Classic workspace** sit right below the warning, before the instance-wide sections, and they're personal preferences rather than instance flags. **Legacy UI** brings back the previous colors, typography and agent portraits in the browser you set it in, and reloads the page when you flip it. **Classic workspace** swaps the standard Coordinator workspace for the previous interface, only for you, across every company on the instance. Both are off until you turn them on. See [Use the Classic workspace instead](coordinator-workspace.md#use-the-classic-workspace-instead).

The page groups its toggles into up to three sections — **Experimental features**, **Paperclip Developer Mode**, and **Legacy** — and lists most of the cards alphabetically within each one. A few sit out of order, such as **Dreamdata connector** after **First task: propose with a plan document**, so scan the whole section if you don't spot a name. If every toggle in the developer or legacy section is hidden, that section heading disappears too.

## If a toggle is missing

If you're on a hosted Paperclip — a managed cloud or a shared server someone else runs — the operator may have hidden some toggles, or all of them, because they manage those features for you. A hidden toggle simply doesn't appear on the page. It still has a value, though: hiding a control keeps whatever it was set to, so a feature can be on even when you can't see its card. If you need one changed, ask whoever runs your instance. Operators can read how this works in [Operator controls for hosted deployments](../administration/settings.md#operator-controls-for-hosted-deployments).

## If a toggle is locked

On an instance managed by Paperclip Cloud, some of these features are decided for you. Open the Experimental page there and you'll see a small lock badge reading **Managed by Paperclip Cloud** next to the feature's name, and its toggle greyed out — the switch still shows you whether the feature is on or off, you just can't move it. Clicking it does nothing.

That's not a permission problem with your account. Paperclip Cloud sets those values for the fleet your instance runs in, and the app re-applies them every time it reads the settings, so the answer can't drift — nothing you or anyone else does inside the instance changes a managed value. If you need one of these features turned on or off, that's a change on the Paperclip Cloud side rather than something you flip on this page.

Only some features are managed this way. Anything without the badge is still yours to turn on and off exactly as described above, and the two kinds sit side by side in the same list — so the badge is what tells you which is which, on any given release.

On Paperclip Cloud, **Chat connectors** is on by default; on self-hosted instances it's off. A value someone saved on the instance, or a value Cloud manages, still takes precedence.

**Chat connectors** also covers [iMessage Photon](../connectors/imessage-photon.md), not only the four chat apps its description names.

**Who can change toggles on Cloud.** On a Paperclip Cloud instance, a person with the Admin role on the Cloud stack can change the editable experimental toggles, even without full instance-admin rights. Members, Support users, and agents can't. Toggles the operator has hidden and values with the lock badge stay protected either way.

On a Cloud staging instance (an address ending in `.staging.paperclip.app`), you can change the experiments that Cloud leaves off, and any change you save sticks across reloads. A feature that Cloud turns on stays on everywhere Cloud manages, staging included: its toggle is locked, an older saved "off" value no longer wins, and trying to switch it off through the settings API is refused with `403`. Cloud's access and execution policies stay managed on staging too, and production Cloud keeps its locked values as described above.

**Self-hosted instances are unaffected.** If you run Paperclip yourself, there is no managed configuration, no lock badge, and every card on the page stays editable. What makes the difference is a single environment variable, [`PAPERCLIP_MANAGED_CONFIG`](../reference/deploy/environment-variables.md#cloud-managed-instances), which only the Paperclip Cloud harness sets.

## The features

Where a feature has a page in these docs, its name links there.

### Your workspace

These cards sit above the instance-wide sections.

| Feature | What it adds |
| --- | --- |
| Legacy UI | **Personal, off by default.** Use the previous colors, typography and agent portraits. It applies to the browser you set it in, and flipping it reloads the page. |
| [Classic workspace](coordinator-workspace.md#use-the-classic-workspace-instead) | **Personal, off by default.** Use the previous workspace instead of the standard Coordinator workspace. Old Coordinator experiment settings don't turn it on; you have to choose it. Turn it off to return to Coordinator. |

### Experimental features

| Feature | What it adds |
| --- | --- |
| [Areas & Responsibilities dashboard](responsibilities.md) | **Off by default.** Replaces the classic dashboard with one built around the areas you care about and the responsibilities you own in each; an agent can interview you to draft it. Turning it off brings back the classic dashboard and keeps your areas and responsibilities. |
| Beta skills | Lets agents pin beta releases of the Paperclip core skill. Turning it off returns every agent to the default live skill without removing saved pins. |
| [Built-in Agents](../reference/api/built-in-agents.md) | Paperclip-managed built-in agent surfaces: roster badges and setup controls. |
| [Chat connectors](../connectors.md#chat-channels-experimental) | Connect agents to Slack, Discord, Microsoft Teams, and Telegram conversations. When it's off, existing chat connections are not removed, but Slack tools on a task bound to a Slack thread and Slack search are refused with *"Chat connectors are disabled"*, and a person's board comment is copied to the bound Slack thread only when it wakes the agent. AgentMail, GitHub review bots, and [Speko](../connectors/speko.md) voice are unaffected. |
| [Code Mode](../reference/adapters/paperclip-runner.md#code-mode-experimental) | **Off by default.** Gives Paperclip Runner agents, except Muse, a sandboxed `run_paperclip_script` tool, so they can combine several Paperclip and app tool calls, filter the results, and hand back a short summary in one JavaScript step. Turning it off removes the tool from agent runs and refuses new scripts. |
| [Combined Inbox + Task List](task-chat.md#an-optional-combined-task-list) | **Classic workspace only.** Reach inbox and task views from one **Tasks** navigation entry. Coordinator always includes personal views in Tasks. |
| Command/Ctrl+Enter to Submit | Restores the previous keyboard shortcut for task replies and new tasks: Command/Ctrl+Enter submits and Enter adds a new line. Off by default, so Enter submits and Shift+Enter adds a new line. |
| [Decisions](../guides/day-to-day/decisions.md) | **Classic workspace only.** Shows the **Decisions** item in the main sidebar, where the tasks awaiting your input collect. Coordinator always has **Inbox**. |
| [Dreamdata connector](../connectors.md) | **Off by default.** Shows the built-in Dreamdata connector while Dreamdata's approval of Paperclip's OAuth client is pending. While it's off, Dreamdata is hidden from **Plugins** and can't be set up or run. |
| [Durable app actions (MCP Tasks)](../connectors/custom-mcp-servers.md#long-running-actions-experimental) | **Off by default.** Lets connected apps that support MCP Tasks run long actions, such as CI runs or deploys, as tasks Paperclip keeps track of, so the agent collects the result later instead of starting the work over. Turning it off stops new tasks, and apps answer as before. |
| [Enable Environments](environments.md) | Environment management in settings, plus project and agent environment assignment — including custom sandbox images. |
| [Enable External Objects](external-objects.md) | Detects external URLs in issues and shows live status for referenced pull requests, tickets, and other work objects. |
| [Enable Isolated Workspaces](isolated-workspaces.md) | Execution-workspace controls: per-run isolated copies of a project so agents don't step on each other. Turning it on reveals a **Use Isolated Workspaces By Default** card. |
| Experimental fast responses | Lets agents post a short acknowledgement while they begin work. You configure it in **Settings → Connections**, which is always visible now. Its cost history is under **Audit → Costs → Fast responses** ([details](../guides/day-to-day/costs.md#fast-responses)). |
| [Experimental File Viewer](file-viewer.md) | Task-detail controls for browsing and previewing workspace files relative to a task. |
| First task: propose with a plan document | For a single-task first request, the chief of staff writes a short plan document and a checkbox card. New companies now start in a chat with your agent and get no automatic first task, so this only affects a company's first task when a board user creates it through the API with `onboardingFirstTask: true`. |
| Google Antigravity swarm | **Off by default.** Start a comment on a [Google Antigravity](../reference/adapters/paperclip-runner.md#google-antigravity-on-paperclip-runner) agent's task with `/swarm` to run Antigravity's own swarm: a coordinator, helpers, and a checker working together in the task folder. It works only in a standard task, not in Plan mode. The card notes *"Local computers with a Google sign-in only."* Helper actions are approved automatically, and Paperclip doesn't sandbox the helpers, so their shell commands can write outside the task folder. |
| [Google Workspace connector (Paperclip)](../connectors/google-workspace.md#turn-on-the-built-in-connector) | Shows the built-in Google Workspace connector for Gmail, Drive, and Calendar while Google verification is pending. Off by default; while it's off, Google apps are offered through Composio and Arcade, and the built-in connector can't be set up or run. |
| [Grok Bot](external-agents.md) | Connect an existing Grok Bot as an agent. Needs Paperclip Runner and authenticated public HTTPS. |
| [Interactive Decision Views](../guides/day-to-day/decisions.md#answer-an-interactive-review) | **Off by default.** Lets agents attach a sandboxed interactive review (`request_decision_view`) to a task, where you make your choices and submit your decision. Turning it off blocks new reviews, and the ones already on tasks stay readable and can still be answered or cancelled. |
| [Memory connectors](../connectors/memory-connectors.md) | Set up Mem0, Zep, Supermemory, Cognee, or Honcho for agents. Existing connections keep running when setup is hidden. |
| [Muse — Personal agent](external-agents.md) | Connect your personal Meta Muse and verify a background reply before assigning tasks. Needs Paperclip Runner and an authenticated instance with a public HTTPS URL. |
| [OpenAI Dot](external-agents.md) | Adds OpenAI Dot as a standalone agent choice. Needs an authenticated instance with a public HTTPS URL. |
| [Paperclip Runner](../reference/adapters/paperclip-runner.md) | Native agent execution, on by default for self-hosted instances and off by default on Cloud. The switch controls the Runner's other providers (Muse and Grok Bot need it, for example). New Codex, Claude Code, OpenCode, and Pi agents resolve to the Runner on supported macOS and Linux hosts even when it's off (OpenCode and Pi stay on the Legacy runner on Linux ARM64, and a Claude Code agent on a macOS SSH host defaults to the Legacy runner), unless you create them with the `legacy` runner through the API or CLI. GitHub Copilot and Google Antigravity agents keep running when the switch is off, and both stay in the agent form's **Harness** list; turning it off hides the **Paperclip Runner** choice. See [GitHub Copilot](../connectors/github-copilot.md) and [Experimental external providers](../reference/adapters/paperclip-runner.md#experimental-external-providers). |
| [Personalized Decisions Prioritization](../guides/day-to-day/decisions.md#sort-by-what-matters-to-you-experimental) | **Off by default.** Adds a **Priority** sort to the Classic workspace's **For you** tab on **Decisions**, ranking your cards with your company's decision model and what Paperclip learns from how you handle cards. Needs a decision model that's turned on in **Settings → Connections**, with background decisions allowed. |
| [Record Databases](record-databases.md) | **Off by default.** Typed company databases under `/records`, with Table and Board views, relations, files, and Markdown record pages; agents create and fill them. Turning it off hides only the web UI: the API, CLI commands, and stored data stay. |
| [Simplified English Interactions](../reference/skills/optional/content/simplified-english.md) | Agents write confirmations, questions, and suggested tasks in ASD-STE100 Simplified Technical English. |
| [Status Cards](status-cards.md) | A shared board of living summaries, kept current by the Summarizer. Enabling it also enables Summaries. |
| Streamlined UI | **On by default.** The simplified sidebar, focused task detail layout, and contextual navigation. Turning it off restores the legacy shell and navigation for people in Classic. Coordinator always uses the streamlined shell, but a few page layouts, such as the Routines **Runs** tab, the Skills browse rails, and the Agents view, still follow this setting there. |
| [Summaries](../reference/api/summary-slots.md) | Summarizer-generated status slots on project and workspace pages. Status Cards needs it. |

### Paperclip Developer Mode

Internal tools for developing, testing, and debugging Paperclip itself.

| Feature | What it adds |
| --- | --- |
| [Auto-Restart Dev Server When Idle](auto-restart-dev-server.md) | Restarts a stale `pnpm dev:once` boot once all local runs finish. |
| Managed Environment Only | Hides the local environment and runs all agents in the platform-managed environment. |
| Paperclip Developer Mode | A switch for Paperclip maintainers. |
| Run tasks in this worktree | Only shown when the server runs inside a git worktree. |
| [Server Info Debug View](server-info-debug-view.md) | A "Server" section in the account drawer with the server restart time and running commit. |
| [Task Plan Decomposition](plan-decomposition-panel.md) | Shows accepted-plan decomposition history on task detail pages. |

### Legacy

*"These features are going to be removed."*

| Feature | What it adds |
| --- | --- |
| [Classic Task Interface](task-chat.md) | Restores the previous task detail page in the Classic workspace; in Coordinator it only changes the properties panel. The chat-style task page is now the default. |
| [Goals Sidebar Link](../guides/projects-workflow/goals.md) | **Classic workspace only.** Restores the **Goals** item in the main sidebar. |

### Not on the page

These have pages in this section but no toggle in this release:

| Feature | Status |
| --- | --- |
| [Task-pinned AI routing](task-pinned-ai-routing.md) | Experimental and off by default, but the `enableAiConnectionRouters` flag has no card on the Experimental page. Needs a router plugin. |
| [Coordinator workspace](coordinator-workspace.md) | **No toggle any more.** The standard workspace for everyone. An earlier "off" setting no longer counts; choose **Classic workspace** above if you want the previous interface. |
| [Assistant connections (MCP)](assistant-connections.md) | **No toggle any more.** Always on for every authenticated instance with a public URL, Cloud included. `enablePublicMcp` remains as a compatibility key, and stored or managed values are ignored. |
| [AWS connector](../connectors/aws.md) | **No toggle any more.** Available on every instance. `enableAwsConnector` remains as a compatibility key, and stored or managed values are ignored. |
| [GitHub review bots](../connectors/understanding-github-review-bots.md) | **No toggle any more.** Available on every instance, independent of Chat connectors. `enableGitHubReviewBots` remains as a compatibility key, and stored or managed values are ignored. |
| [Agent Chat](agent-chat.md) | **No toggle any more.** Available to everyone, even on instances that had it off. `enableAgentChat` remains as a compatibility key, and stored or managed values are ignored. |
| [Task Watchdogs](../guides/projects-workflow/task-watchdogs.md) | **No flag any more.** Watchdog controls are always available on tasks. |
| [Artifacts V1](../guides/day-to-day/artifacts.md) | **No toggle any more.** Stacks, tiles, and compact rows are how artifacts look on every instance. A hosting operator can still [hold the older cards in place](../guides/day-to-day/artifacts.md#if-your-instance-shows-the-older-cards). |
| [Auto-Create Recovery Tasks](auto-create-recovery-tasks.md) | **Retired**, along with its toggle and its preview and run actions. |
| [Cloud Sync](cloud-sync.md) | **Retired**, toggle included. Use [company Import/Export](../how-to/back-up-and-restore-a-company.md) to move a company between instances. |

## Where to go next

- [Instance settings](../administration/settings.md) — the rest of the instance-level settings pages, including where the Experimental page sits.
