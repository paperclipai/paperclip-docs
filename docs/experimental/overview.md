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
- **Has a feature gate.** Most flags are off by default.
- **Comes with no compatibility guarantees.** The app puts it plainly when you open the page: *"Experimental features may break at any time. These features are opt-in and come with no compatibility guarantees. They may change, break, or be removed without notice. Avoid relying on them for critical or production workflows."*

Check the feature's own page before changing its flag: hiding a surface and disabling execution can have different effects. Avoid relying on experimental behavior for a workflow that must stay stable, and read the release notes after an upgrade. Features may be renamed, reworked, promoted to core settings, or retired between releases.

## Turning a feature on

All experimental flags live in one place, and they're instance-wide (they apply to every company on your Paperclip instance):

1. Open **Settings → Experimental**.
2. Find the feature's card and flip its toggle.

**Experimental** sits near the bottom of the settings sidebar.

Changes take effect immediately — no restart, no migration. Each feature page in this section repeats the exact toggle name to look for.

Two cards work differently. **Legacy UI** and **Classic workspace** sit right below the warning, before the instance-wide sections, and they're personal preferences rather than instance flags. **Legacy UI** brings back the previous colors, typography and agent portraits in the browser you set it in, and reloads the page when you flip it. **Classic workspace** swaps the standard Coordinator workspace for the previous interface, only for you, across every company on the instance. Both are off until you turn them on. See [Use the Classic workspace instead](coordinator-workspace.md#use-the-classic-workspace-instead).

The instance-wide toggles come first, followed by up to two headed sections, **Paperclip Developer Mode** and **Legacy**. Most cards are in alphabetical order, but a few sit out of order, such as **Google Antigravity swarm** before **Enable Isolated Workspaces** and **Azure Foundry** after **Experimental File Viewer**, so scan the whole list if you don't spot a name. If every toggle in the developer or legacy section is hidden, that section heading disappears too.

## If a toggle is missing

If you're on a hosted Paperclip — a managed cloud or a shared server someone else runs — the operator may have hidden some toggles, or all of them, because they manage those features for you. A hidden toggle simply doesn't appear on the page. It still has a value, though: hiding a control keeps whatever it was set to, so a feature can be on even when you can't see its card. If you need one changed, ask whoever runs your instance. Operators can read how this works in [Operator controls for hosted deployments](../administration/settings.md#operator-controls-for-hosted-deployments).

## If a toggle is locked

On an instance managed by Paperclip Cloud, some of these features are decided for you. Open the Experimental page there and you'll see a small lock badge reading **Managed by Paperclip Cloud** next to the feature's name, and its toggle greyed out — the switch still shows you whether the feature is on or off, you just can't move it. Clicking it does nothing.

That's not a permission problem with your account. Paperclip Cloud sets those values for the fleet your instance runs in, and the app re-applies them every time it reads the settings, so the answer can't drift — nothing you or anyone else does inside the instance changes a managed value. If you need one of these features turned on or off, that's a change on the Paperclip Cloud side rather than something you flip on this page.

Only some features are managed this way. Anything without the badge is still yours to turn on and off exactly as described above, and the two kinds sit side by side in the same list — so the badge is what tells you which is which, on any given release.

On Paperclip Cloud, **Chat connectors** is on by default; on self-hosted instances it's off. A value someone saved on the instance, or a value Cloud manages, still takes precedence.

**Chat connectors** also covers [iMessage Photon](../connectors/imessage-photon.md), not only the four chat apps its description names.

Until **Telegram Bot** has a value saved on the instance, it takes the value saved for **Chat connectors**, and it's off when neither has been saved.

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
| [AWS Bedrock & AgentCore](../connectors/aws-bedrock.md) | **Off by default.** Connect an AWS account through Workload Identity OIDC or IAM credentials for Amazon Bedrock models, hire AgentCore Runtimes you've deployed as agents, and link the account to AWS sandbox environments. Turning it off hides it from onboarding, new-agent setup, connectors, and environments. |
| Beta skills | Lets agents pin beta releases of the Paperclip core skill. Turning it off returns every agent to the default live skill without removing saved pins. |
| [Built-in Agents](../reference/api/built-in-agents.md) | Paperclip-managed built-in agent surfaces: roster badges and setup controls. |
| [Chat connectors](../connectors.md#chat-channels-experimental) | Connect agents to Slack, Discord, Microsoft Teams, and Telegram conversations. When it's off, existing chat connections are not removed, but Slack tools on a task bound to a Slack thread and Slack search are refused with *"Chat connectors are disabled"*, and a person's board comment is copied to the bound Slack thread only when it wakes the agent. AgentMail, GitHub review bots, and [Speko](../connectors/speko.md) voice are unaffected. |
| [Telegram Bot](../connectors/telegram.md#before-you-connect) | **Off by default.** Lets people start and continue Paperclip work with an agent from Telegram. It has its own switch, separate from **Chat connectors**. Turning it off hides Telegram Bot setup and connected-task controls, and new Telegram connections can't be created. |
| [Code Mode](../reference/adapters/paperclip-runner.md#code-mode-experimental) | **Off by default.** Gives Paperclip Runner agents, except Muse, a sandboxed `run_paperclip_script` tool, so they can combine several Paperclip and app tool calls, filter the results, and hand back a short summary in one JavaScript step. Turning it off removes the tool from agent runs and refuses new scripts. |
| [Durable app actions (MCP Tasks)](../connectors/custom-mcp-servers.md#long-running-actions-experimental) | **Off by default.** Lets connected apps that support MCP Tasks run long actions, such as CI runs or deploys, as tasks Paperclip keeps track of, so the agent collects the result later instead of starting the work over. Turning it off stops new tasks, and apps answer as before. |
| [Enable Isolated Workspaces](isolated-workspaces.md) | Execution-workspace controls: per-run isolated copies of a project so agents don't step on each other. Turning it on reveals a **Use Isolated Workspaces By Default** card. |
| [Experimental File Viewer](file-viewer.md) | Task-detail controls for browsing and previewing workspace files relative to a task. |
| [Company BYO Object Storage](../reference/deploy/storage.md#a-companys-own-bucket-experimental) | **Off by default.** Sends a company's attachments, artifacts, skill packages, Runner checkpoints, workspace snapshots, and run logs to a bucket set up for that company: AWS S3 or S3-compatible, or an Azure Blob container. Turning it off sends object reads and writes back to the instance's default storage. |
| Google Antigravity swarm | **Off by default.** Start a comment on a [Google Antigravity](../reference/adapters/paperclip-runner.md#google-antigravity-on-paperclip-runner) agent's task with `/swarm` to run Antigravity's own swarm: a coordinator, helpers, and a checker working together in the task folder. It works only in a standard task, not in Plan mode. The card notes *"Local computers with a Google sign-in only."* Helper actions are approved automatically, and Paperclip doesn't sandbox the helpers, so their shell commands can write outside the task folder. |
| [Google Workspace connector (Paperclip)](../connectors/google-workspace.md#turn-on-the-built-in-connector) | Shows the built-in Google Workspace connector for Gmail, Drive, and Calendar while Google verification is pending. Off by default; while it's off, Google apps are offered through Composio and Arcade, and the built-in connector can't be set up or run. |
| [Muse — Personal agent](external-agents.md) | Connect your personal Meta Muse and verify a background reply before assigning tasks. Needs an authenticated instance with a public HTTPS URL. |
| [OpenAI Dot](external-agents.md) | Adds OpenAI Dot as a standalone agent choice. Needs an authenticated instance with a public HTTPS URL. |
| [Personalized Decisions Prioritization](../guides/day-to-day/decisions.md#sort-by-what-matters-to-you-experimental) | **Off by default.** Adds a **Priority** sort to the Classic workspace's **For you** tab on **Decisions** and to the Coordinator **Inbox** on **Assigned to you**, ranking your cards with your company's decision model and what Paperclip learns from how you handle cards. Needs a decision model that's turned on in **Settings → Connections**, with background decisions allowed. |
| [Simplified English Interactions](../reference/skills/optional/content/simplified-english.md) | Agents write confirmations, questions, and suggested tasks in ASD-STE100 Simplified Technical English. |
| [Teams](teams.md) | **Off by default.** Group people and agents into teams, choose whether each team is private, and share private tasks, projects, and record databases with a whole team. Paperclip won't add a low-trust agent to a team with standard-trust agents, or the other way round. Turning it off hides the Teams UI; memberships and the access they give stay in force. |

### Paperclip Developer Mode

Internal tools for developing, testing, and debugging Paperclip itself.

| Feature | What it adds |
| --- | --- |
| [Auto-Restart Dev Server When Idle](auto-restart-dev-server.md) | Restarts a stale `pnpm dev:once` boot once all local runs finish. |
| Managed Environment Only | Hides the local environment and runs all agents in the platform-managed environment. |
| Paperclip Developer Mode | A switch for Paperclip maintainers. |
| Run tasks in this worktree | Only shown when the server runs inside a git worktree. |
| [Server Info Debug View](server-info-debug-view.md) | A "Server" section in the account drawer with the server restart time and running commit. |
| [Task Plan Decomposition](plan-decomposition-panel.md) | The switch no longer changes anything: accepted-plan decomposition history shows on a task's **Plan** tab whether it's on or off. |

### Legacy

*"These features are going to be removed."*

| Feature | What it adds |
| --- | --- |
| [Goals Sidebar Link](../guides/projects-workflow/goals.md) | **Classic workspace only.** Restores the **Goals** item in the main sidebar. |
| [Separate Inbox + Task List](task-chat.md#an-optional-combined-task-list) | **Classic workspace only, off by default.** The Classic workspace now folds Inbox into **Tasks**; turning this on brings back the separate **Inbox** navigation item and pages. Coordinator always includes personal views in Tasks. No data changes. |

### Not on the page

These have pages in this section but no toggle in this release:

| Feature | Status |
| --- | --- |
| [Task-pinned AI routing](task-pinned-ai-routing.md) | Experimental and off by default, but the `enableAiConnectionRouters` flag has no card on the Experimental page. Needs a router plugin. |
| [Record Databases](../guides/day-to-day/databases.md) | **No toggle any more.** The **Databases** page at `/records` is available on every instance. `enableRecords` remains as a compatibility key, and stored or managed values are ignored. |
| [Coordinator workspace](coordinator-workspace.md) | **No toggle any more.** The standard workspace for everyone. An earlier "off" setting no longer counts; choose **Classic workspace** above if you want the previous interface. |
| [Assistant connections (MCP)](assistant-connections.md) | **No toggle any more.** Always on for every authenticated instance with a public URL, Cloud included. `enablePublicMcp` remains as a compatibility key, and stored or managed values are ignored. |
| [AWS connector](../connectors/aws.md) | **No toggle any more.** Available on every instance. `enableAwsConnector` remains as a compatibility key, and stored or managed values are ignored. |
| [GitHub review bots](../connectors/understanding-github-review-bots.md) | **No toggle any more.** Available on every instance, independent of Chat connectors. The `enableGitHubReviewBots` key is gone: the settings API no longer returns it, and Paperclip ignores it in older stored settings and in settings updates. |
| [Agent Chat](agent-chat.md) | **No toggle any more.** Available to everyone, even on instances that had it off. `enableAgentChat` remains as a compatibility key, and stored or managed values are ignored. |
| [Task Watchdogs](../guides/projects-workflow/task-watchdogs.md) | **No flag any more.** Watchdog controls are always available on tasks. |
| [Artifacts V1](../guides/day-to-day/artifacts.md) | **No toggle any more.** Stacks, tiles, and compact rows are how artifacts look on every instance. A hosting operator can still [hold the older cards in place](../guides/day-to-day/artifacts.md#if-your-instance-shows-the-older-cards). |
| [Auto-Create Recovery Tasks](auto-create-recovery-tasks.md) | **Retired**, along with its toggle and its preview and run actions. |
| [Cloud Sync](cloud-sync.md) | **Retired**, toggle included. Use [company Import/Export](../how-to/back-up-and-restore-a-company.md) to move a company between instances. |
| [Paperclip Runner](../reference/adapters/paperclip-runner.md) | **No toggle any more.** Available on every instance, Cloud included. `enableNativeRunner` remains as a compatibility key, and stored or managed values are ignored. |
| [Environments](environments.md) | **No toggle any more.** Manage environments under **Settings → Environments**. `enableEnvironments` remains as a compatibility key, and stored or managed values are ignored. |
| [Grok Bot](external-agents.md) | **Moved** to the **General** settings page. It's still off until an instance administrator turns it on there. |
| Streamlined UI | **No toggle any more.** The streamlined shell is standard. `enableStreamlinedUi` remains as a compatibility key, and stored or managed values are ignored. |
| [External Objects](external-objects.md) | **No toggle any more.** `enableExternalObjects` remains as a compatibility key, and stored or managed values are ignored. |
| Fast responses | **No toggle any more.** Except on Paperclip Cloud, you configure them in **Settings → Connections**, and their cost history is under **Audit → Costs → Fast responses** ([details](../guides/day-to-day/costs.md#fast-responses)). `enableFastResponses` remains as a compatibility key, and stored or managed values are ignored. |
| [Interactive Decision Views](../guides/day-to-day/decisions.md#answer-an-interactive-review) | **No toggle any more.** `enableInteractiveDecisionViews` remains as a compatibility key, and stored or managed values are ignored. |
| [Dreamdata connector](../connectors.md) | **No toggle any more.** The `enableDreamdataConnector` key is gone: the settings API no longer returns it, and Paperclip ignores it in older stored settings and in settings updates. |
| [Memory connectors](../connectors/memory-connectors.md) | **No toggle any more.** The `enableMemoryConnectors` key is gone: the settings API no longer returns it, and Paperclip ignores it in older stored settings and in settings updates. |
| Decisions | **Retired**, toggle included. The Classic workspace's main sidebar no longer has a **Decisions** item. |
| Status Cards and Summaries | **Removed**, along with their toggles. `enableStatusCards` remains as a compatibility key that always reads `false`, and stored or managed values are ignored. The `enableSummaries` key is gone: the settings API no longer returns it, and Paperclip ignores it in older stored settings and in settings updates. |
| First task: propose with a plan document | **Removed**, toggle included. |
| Cloud starter inference | **No toggle any more.** Its card was removed from this page. |
| [Classic Task Interface](task-chat.md) | **Removed**, toggle included. Every task uses the chat-style task page, in Coordinator and the Classic workspace alike. `enableClassicTaskInterface` remains as a compatibility key that always reads `false`, and stored or managed values are ignored. |
| [Project-based chats](../guides/projects-workflow/projects.md#project-chat) | **No toggle any more.** Opening a project takes you to its chat, in every browser. |
| Command/Ctrl+Enter to Submit | **Moved** to **Settings → Profile**, where each person chooses their own send key. The card there reads **Use ⌘+Return to send** on a Mac, iPhone, or iPad and **Use Ctrl+Enter to send** elsewhere. For people who haven't chosen, `enableLegacyComposerSubmit` still sets the default. |

## Where to go next

- [Instance settings](../administration/settings.md) — the rest of the instance-level settings pages, including where the Experimental page sits.
