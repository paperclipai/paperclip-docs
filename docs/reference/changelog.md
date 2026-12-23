---
paperclip_version: v2026.1221.0
seo_title: Documentation Changelog
seo_description: What changed in these docs — pages added, rewritten, or expanded — with every documentation update. For product releases, see the Paperclip changelog.
---

# Documentation Changelog

What changed in **these docs** — pages added, rewritten, or expanded — with each documentation update. This is a changelog for the documentation itself, not for Paperclip the product.

The docs track Paperclip's [calendar-versioned](https://github.com/paperclipai/paperclip/releases) releases (`YYYY.MDD.P`), so each entry is tagged with the Paperclip release the docs were brought in line with. For the product's own release notes — the actual feature and fix history — see the [Paperclip releases page](https://github.com/paperclipai/paperclip/releases). To update your install, see [Update Paperclip](../how-to/update-paperclip.md).

---

<details class="accordion" open>
<summary>Docs for v2026.1221.0 <span class="accordion-meta">December 21, 2026</span></summary>
<div class="accordion-body">

This release brings Record Databases, an experimental place for agents to keep typed tables of records, and twelve new connector guides. Slack is now two catalog entries, **Slack** for agent tools and **Slackbot** for chat, Cases are gone, and budgets gain an attempted-run cap next to the spend limit. Every screenshot was taken again from this release.

**New pages**

- [Record Databases](../experimental/record-databases.md): turn the feature on, browse the databases your agents keep under `/records`, and link records to tasks.
- [Records](api/records.md): the REST routes for record databases, their columns, views and permissions, and the records in them.
- [Record Database Commands](cli/records.md): `paperclipai records` and `paperclipai records db` from your terminal.
- [Computer Transfers](api/computer-transfers.md) and [Computer Commands](cli/computer.md): send a large file to an agent's Paperclip Computer.
- Connector guides for [21st Dev](../connectors/21st-dev.md), [Apollo](../connectors/apollo.md), [Attio](../connectors/attio.md), [Buffer](../connectors/buffer.md), [Canva](../connectors/canva.md), [Customer.io](../connectors/customer-io.md), [Dropbox](../connectors/dropbox.md), [Figma](../connectors/figma.md), [HubSpot](../connectors/hubspot.md), [Kitful](../connectors/kitful.md), [Otter.ai](../connectors/otter-ai.md) and [Trello](../connectors/trello.md).

**Updated pages**

- [Slack](../connectors/slack.md), the three Slack tutorials and [Connectors](../connectors.md): Slack and Slackbot are separate entries, each with its own setup.
- [Costs](../guides/day-to-day/costs.md), [Set a monthly budget](../how-to/set-monthly-budget.md), [Costs API](api/costs.md) and [Companies API](api/companies.md): the attempted-run cap, **Emergency STOP** and the AI billing policy.
- [Google Antigravity](adapters/antigravity.md), [Google sign-in vs. Gemini API key for Antigravity](../how-to/antigravity-auth-and-models.md) and [Antigravity `/plan` mode](../how-to/antigravity-plan-mode.md): the runtime this release pins and the API-key default model `gemini-3.1-pro-low`.
- [Cases](../experimental/cases.md) and the [Cases API](api/cases.md): Cases has been removed; the pages say what happened to existing case records.
- [Issues API](api/issues.md), [Agents API](api/agents.md), [Goals and Projects API](api/goals-and-projects.md) and [Projects](../guides/projects-workflow/projects.md): task visibility errors, label filters, budgets set when you hire, and background GitHub authorization for projects.
- [Telegram](../connectors/telegram.md), [iMessage Photon](../connectors/imessage-photon.md) and [Speko](../connectors/speko.md): webhook or long-polling setup for Telegram, sender linking for iMessage, and allowlisted callers for Speko.
- [Understanding GitHub PR review bots](../connectors/understanding-github-review-bots.md), [Set up a GitHub review bot](../connectors/github-review-bot-setup.md) and [Gate merges with GitHub Rulesets](../connectors/github-review-bots-required-checks.md): give each bot its own **Check name**.
- [Composio](../connectors/composio.md), [Set up your own Google OAuth app](../connectors/google-setup.md), [Verify a connector and fix a broken one](../connectors/verify-and-troubleshoot.md) and [Tool Gateway](api/tool-gateway.md): Buffer is a built-in connector, letting an agent set up your Google OAuth client, and pasting an authorization code when sign-in doesn't return to Paperclip.
- [Environment Variables](deploy/environment-variables.md) and [Database](deploy/database.md): `PAPERCLIP_MEMBERSHIP_READ_CACHE_TTL_MS`, `PAPERCLIP_NATIVE_CONNECTOR_YIELD_OVERRIDES`, and a note on the index migrations built concurrently in this upgrade.
- Smaller corrections on more pages, among them [Artifacts](../guides/day-to-day/artifacts.md) (the Grid, Compact grid and List layouts), [Plugins](../administration/plugins.md), [Settings](../administration/settings.md), [Execution Policy](../guides/power/execution-policy.md), [Plugin SDK](plugins/sdk.md) and [Decisions](../guides/day-to-day/decisions.md).

**Screenshots**

- Every screenshot from the demo companies was taken again from this release, in light and dark.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1214.0 <span class="accordion-meta">December 14, 2026</span></summary>
<div class="accordion-body">

This release is a quality pass. Recents is kept on the server so it follows you between browsers, the composer gets list editing and lets you stop a run while it is still starting, and three connectors join the catalog. Most CLI commands no longer insist on `--company-id`, and the reference pages catch up with a long list of adapter, API and deployment changes.

**New pages**

- [LinkedIn](../connectors/linkedin.md): connect your LinkedIn profile so agents can read it and publish or delete posts under your name.
- [SpreadJam](../connectors/spreadjam.md): the SpreadJam remote MCP connector, with reads allowed and writes asking first.
- [Okara](../connectors/okara.md): the Okara remote MCP connector, set up the same way.

**Updated pages**

- [Coordinator workspace](../experimental/coordinator-workspace.md), [Issues](../guides/day-to-day/issues.md) and [Chat-Style Tasks](../experimental/task-chat.md): **Load more tasks** on every task list, Recents stored on the server (and imported from your browser the first time), list editing in the composer, a **Stop** button while a run is getting ready, collapsible question cards, saved plans shown as artifact rows, and changing status from the breadcrumb.
- [Connect a custom MCP server](../connectors/custom-mcp-servers.md) and [Tool Gateway](api/tool-gateway.md): the background check when you add a server, **Setup incomplete** with a **Finish connecting** card, and the `probe-mcp` route.
- [Issues API](api/issues.md): the new `recent-tasks/me` routes, the one-assignee rule and task-level attachments.
- [Agent Commands](cli/agent.md) and the other CLI reference pages: the company can come from `-C, --company-id`, `PAPERCLIP_COMPANY_ID` or your context profile, and `instructions-file:put` works in managed bundles.
- [Update Paperclip](../how-to/update-paperclip.md): `--beta` and `--nightly`, and `update` keeps the channel you are on.
- [Agents](../guides/org/agents.md), [Routines](../guides/projects-workflow/routines.md), [Costs](../guides/day-to-day/costs.md) and [Set a monthly budget](../how-to/set-monthly-budget.md): **Terminate** asks first, the routine list's **Edit** opens the editor, and budget incident cards and paused-agent notices match the screen.
- [Secrets API](api/secrets.md) and [Secrets Commands](cli/secrets.md): deleting a secret detaches it from the settings that used it.
- [Claude Code](adapters/claude-code.md), [Codex](adapters/codex.md), [OpenCode](adapters/opencode.md), [Hermes](adapters/hermes.md), [Pi](adapters/pi.md), [Paperclip Runner](adapters/paperclip-runner.md) and [HTTP](adapters/http.md): Claude Haiku 5.5, tasks held while the bundled Claude Code is too old, the Codex prerelease rule, OpenCode provider keys, Hermes keyless local models, Pi 1.7.0 on the Runner, and the `X-Paperclip-Run-Id` header.
- [Environment Variables](deploy/environment-variables.md) and [Database](deploy/database.md): `PAPERCLIP_ONBOARDING_MODELS`, `PAPERCLIP_ALLOWED_ATTACHMENT_TYPES`, PostgreSQL socket hosts, and a note on the index migrations that can make this upgrade slower on large instances.
- [Plugin SDK](plugins/sdk.md): the task side panel's `closePath` and child tasks delivered as `issue.created`.
- Smaller corrections on 32 more pages, among them [Connectors](../connectors.md) (request a missing plugin), [AWS](../connectors/aws.md), [Composio](../connectors/composio.md), [Artifacts](../guides/day-to-day/artifacts.md), [Execution Policy](../guides/power/execution-policy.md), [Task Watchdogs](../guides/projects-workflow/task-watchdogs.md) and [Setup Commands](cli/setup-commands.md).

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1207.0 <span class="accordion-meta">December 7, 2026</span></summary>
<div class="accordion-body">

This release is about running a board without the web UI and about the new **Plugins** page. Two new reference pages cover the `pc` command and the headless board API: channels, claimable task queues with leases, labels, result schemas and events. Every connector guide now starts from **Plugins** instead of **Connectors**, the AWS connector and GitHub review bots are no longer experimental, and a starting run names the step it is on.

**New pages**

- [Headless Board Commands](cli/board.md): the `pc` command for a headless board. Start a local server with `pc up`, post to channels, claim and finish tasks under a lease, ask and approve, schedule posts and follow the event stream.
- [Headless Board](api/headless-board.md): the routes behind those commands, covering identity and companies, channels and posts, task queues and leases, workflows and dependencies, schemas, events, schedules, interactions and scopes.

**Updated pages**

- [Connectors](../connectors.md) and every connector guide: the sidebar entry is now **Plugins**. In [Plugins](../administration/plugins.md) and the plugin how-tos, the Plugin Manager is now under **Settings → System plugins**.
- [Issues API](api/issues.md), [Issue Commands](cli/issue.md), [Issues](../guides/day-to-day/issues.md), [Agent Commands](cli/agent.md), [Authentication](api/authentication.md), [Assistant MCP](api/assistant-mcp.md) and [Environment Variables](deploy/environment-variables.md): channels, key-value labels and result schemas on tasks, headless agent profiles with `agent connect` and `agent login`, restricted board API keys, and the SDK client variables.
- [AWS](../connectors/aws.md), [Understanding GitHub PR review bots](../connectors/understanding-github-review-bots.md), [Set up a GitHub review bot](../connectors/github-review-bot-setup.md) and [Settings](../administration/settings.md): both are now standard features with no experimental setting, and AWS setup with your agent shows a live checklist.
- [Chat-Style Tasks](../experimental/task-chat.md) and [Plugin SDK](plugins/sdk.md): a starting run shows the step it is on instead of *Thinking*, and an environment plugin can report that step for its tasks.
- [Reauthorize, revoke, or disconnect](../connectors/reauthorize-and-disconnect.md), [Google Workspace](../connectors/google-workspace.md) and the single-app Google guides: Paperclip deletes data read from Google when access ends, and Paperclip-managed Google sign-in works only on Paperclip Cloud.
- [Paperclip Runner](adapters/paperclip-runner.md), [Agent Adapters](../guides/org/agent-adapters.md), [Experimental features](../experimental/overview.md) and [Runtime Commands](cli/runtime.md): Google Antigravity on `agy` 1.5.19, the experimental **Google Antigravity swarm** setting and `/swarm`, and the hosts each harness runs on.
- [Agents](../guides/org/agents.md), [Attention API](api/attention.md), [Coordinator workspace](../experimental/coordinator-workspace.md) and [Debug a stuck heartbeat](../how-to/debug-stuck-heartbeat.md): usage-limit holds that belong to one account, grouped provider-limit cards with a **Waiting** view, personal archiving, and more recovery cases.
- [Areas & Responsibilities](../experimental/responsibilities.md) and [Responsibilities API](api/responsibilities.md): every area and responsibility you see now belongs to one person.
- [Roles & Permissions](../administration/roles-and-permissions.md): the `tasks:retry` grant that lets one agent press **Retry** for you.
- Smaller updates: [Create Your First Company](../guides/getting-started/your-first-company.md) (the welcome card in the first chat), [Work modes](../guides/day-to-day/work-modes.md) (`/plan`), [Agent Chat](../experimental/agent-chat.md), [Tool Gateway](api/tool-gateway.md), [Routines API](api/routines.md), [Activity Log](../guides/day-to-day/activity-log.md), [Secret scopes](../administration/secret-scopes.md), [Update Paperclip](../how-to/update-paperclip.md), and fixes across the connector guides and the API and CLI reference.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1202.0 <span class="accordion-meta">December 2, 2026</span></summary>
<div class="accordion-body">

This release is about starting with a conversation and knowing who owns what. A new company now opens in a chat with your first agent, the Decisions inbox works out whose each card is, and an experimental dashboard is built around the responsibilities you own. Routines get a redesigned page, and connected apps can show cards, publish skills and ask you questions in the task chat. Before you upgrade, check your database for duplicate sign-in accounts, as the new section of Update Paperclip explains.

**New pages**

- [Areas & Responsibilities](../experimental/responsibilities.md): an experimental dashboard built around the areas you care about and the responsibilities you own, drafted with an agent and undoable at any time.
- [Responsibilities API](api/responsibilities.md): the routes behind that dashboard, covering areas, responsibilities, bars, dashboard conversations and routine offers.
- [AWS](../connectors/aws.md): let agents work in an AWS account through AWS's hosted server, with short-lived credentials made per connection and **Read only** by default. Experimental, and off until an admin turns it on.
- [Circleback](../connectors/circleback.md): let agents search meetings, transcripts and action items, and show meetings as cards in the task chat.
- [Tailscale](../connectors/tailscale.md): join Paperclip to your tailnet so its machines show up as choices when you create an SSH environment.

**Updated pages**

- [Update Paperclip](../how-to/update-paperclip.md): the new **Upgrading to v2026.1202.0 or later** section. Find duplicate sign-in accounts before migration `0465` fails on them, expect a brief lock on `projects` and slower migrations on long histories, remove `ACPX_AUTH_*` variables from the server, and review Runner agents' instructions and skills, because Claude's own scheduling tools are now off there.
- [Create Your First Company](../guides/getting-started/your-first-company.md) and [Agent Chat](../experimental/agent-chat.md): **Get started** opens a chat with your new agent, which helps you shape a first task and suggests it for you to accept. Onboarding itself creates no task or project, and your first accepted task is number 1.
- [Decisions](../guides/day-to-day/decisions.md), [Coordinator workspace](../experimental/coordinator-workspace.md), [Attention API](api/attention.md) and [Approvals API](api/approvals.md): see the cards meant for you under **For you**, pick a **Default decision owner**, **Budget owner** or a project's **Decision owner** for cards nobody owns, claim, transfer or withdraw a card, and clear out **Stale** ones.
- [Heartbeats & Routines](../guides/projects-workflow/routines.md), [Create a routine that runs daily](../how-to/create-a-daily-routine.md), [Routines API](api/routines.md) and [Routine commands](cli/routine.md): the routine page is now one two-column page with **Repeats**, **History**, version history and an audit log. The list adds filters and columns, a webhook asks what's sending it, and you can test a live webhook again without starting work. Agents can only create authenticated webhooks.
- [Connectors](../connectors.md), [Connect a custom MCP server](../connectors/custom-mcp-servers.md), [Skills](../guides/org/skills.md), [Skills Reference](skills.md) and [Tool Gateway](api/tool-gateway.md): choose how a server signs in, use **Machine sign-in** for organization connections, and see interactive cards, live progress and app questions in the task chat. Skills an app publishes reach agents only after you approve them, and **Durable app actions (MCP Tasks)** is a new experiment for long-running actions.
- [Secret folders](../administration/secret-folders.md), [Secret scopes](../administration/secret-scopes.md), [Connect an AWS Secrets Manager vault](../how-to/connect-aws-secrets-vault.md), [Update or rotate a provider API key](../how-to/rotate-provider-api-key.md) and [Secrets](deploy/secrets.md): the redesigned Secrets screen. Folders are always on, with **Provided by** and **Used by** columns and a **Managed by Paperclip** section, vaults live on the **Vaults** tab, and values bound to secrets are masked in run output.
- [Roles & Permissions](../administration/roles-and-permissions.md), [Agent Commands](cli/agent.md) and [Agents API](api/agents.md): interaction permissions that stop one agent assigning, mentioning, commenting on or configuring others, granting or revoking a single permission, and budgets that only a board user can set.
- [Issues](../guides/day-to-day/issues.md), [Chat-Style Tasks](../experimental/task-chat.md), [Blocked Inbox](../guides/day-to-day/blocked-inbox.md) and [Issues API](api/issues.md): tasks waiting in an agent's line say so instead of looking busy, **Stop** takes one out of line, and you can edit or remove your own queued messages. Hover a pull request link to see its status, and read what happens when a Runner agent reports a blocker it can't hand on.
- [Debug a stuck heartbeat](../how-to/debug-stuck-heartbeat.md) and [Adapter errors and what they mean](adapters/troubleshooting.md): six new sections for storage outages, **Waiting for agent files**, tasks stopped before the agent started, waiting to start, paused automatic work and a full sandbox disk, plus failures with a named cause.
- [Environments](../experimental/environments.md), [Projects](../guides/projects-workflow/projects.md), [Plugins](../administration/plugins.md) and [Goals and Projects API](api/goals-and-projects.md): run tasks over SSH on a machine on your tailnet with the AI account you select, and pick where a project's files live when you create it. That storage choice can't be changed afterwards. Plugins can add their own connectors to the catalog.
- [Paperclip Runner](adapters/paperclip-runner.md), [Sandbox Providers](adapters/sandbox-providers.md), [Claude Code](adapters/claude-code.md), [Codex](adapters/codex.md) and [Agent Adapters](../guides/org/agent-adapters.md): the new `claude-fable-5-2`, `gpt-6.2-sol` and `gpt-6.2-astra` models and the harness versions they need, what happens when a new Daytona sandbox is slow to start or its disk fills up, and Claude's scheduling tools switched off on the Runner.
- [Google Workspace](../connectors/google-workspace.md), [Set up your own Google OAuth app](../connectors/google-setup.md), the single-app Google guides and [Reauthorize, revoke, or disconnect](../connectors/reauthorize-and-disconnect.md): Google Chat, Google People and Google Workspace Search need your own OAuth app for new setup, and you can delete the data Paperclip saved from a connection's tool calls.
- [Understanding GitHub PR review bots](../connectors/understanding-github-review-bots.md) and [Set up a GitHub review bot](../connectors/github-review-bot-setup.md): when the bot's Paperclip task finishes, with a completion rule you can paste, and what happens when you push while a review is running.
- [Settings](../administration/settings.md), [Assistant connections (MCP)](../experimental/assistant-connections.md), [Deployment Modes](deploy/deployment-modes.md), [Environment Variables](deploy/environment-variables.md) and [Instance Admin API](api/instance-admin.md): assistant connections are no longer experimental and have no toggle, agents don't share your `local_trusted` access, and there are new Tailscale, Cloud analytics and server metrics settings. On Paperclip Cloud, a **Product analytics** switch controls this browser's analytics.
- Smaller updates: [Sentry](../connectors/sentry.md) (connect with a user auth token), [OpenAI](../connectors/openai.md) (which ChatGPT workspace a connection uses), [Agents](../guides/org/agents.md) and [Org structure](../guides/org/org-structure.md) (roster filters, and chart cards sized by their place in the chart), [Delegation](../guides/org/delegation.md), [Costs and Budgets](../guides/day-to-day/costs.md), [Storage](deploy/storage.md), [Database](deploy/database.md), [Plugin SDK](plugins/sdk.md), [Companies API](api/companies.md) (link previews) and smaller fixes across the connector guides, the API and CLI reference and the bundled skill pages.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1117.0 <span class="accordion-meta">November 17, 2026</span></summary>
<div class="accordion-body">

This release is about the new standard workspace. The Coordinator layout and Agent Chat are on for everyone, and task chat shows what a Runner agent did: its plan, diffs, tool calls and subagents. Agents can now set up connections within the authority you delegate to them, and you can edit an agent as one YAML document. Before you upgrade, read the new section on rollbacks and the Google Workspace change below.

**New pages**

- [Coordinator workspace](../experimental/coordinator-workspace.md): the standard workspace, built around Chat, Tasks and Inbox, and how to switch back to the Classic workspace.
- [Edit an agent as YAML](../guides/org/agent-configuration-yaml.md): view and edit an agent's settings as one `paperclip/v1` document, preview changes, and recover from conflicts or partial saves.
- [1Password](../connectors/1password.md): let agents read and manage items in the vaults you choose, with archive and delete marked destructive so you can gate them separately.
- [Vercel](../connectors/vercel.md): let agents deploy and manage projects, environment variables and domains, with preview deploys by default.

**Updated pages**

- [Update Paperclip](../how-to/update-paperclip.md): plan for no way back. Skill packages and remote workspaces set a rollback floor, a few migrations block writes while they run, and some settings need re-checking after you upgrade.
- [Google Workspace](../connectors/google-workspace.md) and [Experimental features](../experimental/overview.md): the built-in connector is now off by default, and the setting that turns it back on.
- [Task chat](../experimental/task-chat.md), [Agent Chat](../experimental/agent-chat.md) and [Issues](../guides/day-to-day/issues.md): the new run rows, status chips such as **Compacting context**, documents and image galleries in the thread, what happens when a subtask or blocker needs the board, and sending messages over a dropped connection.
- [Access model](../connectors/access-model.md) and [Tool gateway API](api/tool-gateway.md): what an agent may set up for you, where its delegated authority stops, and the steps that stay with you.
- [Agents](../guides/org/agents.md), [Agents API](api/agents.md) and [Org structure](../guides/org/org-structure.md): the redesigned agent page (header, metric tiles, Profile and Skills), and why a CEO whose hiring you switched off can hire again after upgrading.
- [Trust and low-trust review](../administration/trust-and-low-trust-review.md): the projects each agent is allowed to work in, and what happens when a task falls outside the list.
- [Paperclip Runner](adapters/paperclip-runner.md) and the [Codex](adapters/codex.md), [OpenCode](adapters/opencode.md) and [Grok Build](adapters/grok-local.md) adapter pages: warm runners by default for local Codex and OpenCode, the new `gpt-6.1-sol` Codex default, and the agent form without a **Runner** setting.
- [Plugin SDK](plugins/sdk.md) and [Plugins](../administration/plugins.md): plugin environments, workspace finalization, Git credential brokering, and managed plugin settings.
- [Storage](deploy/storage.md), [Database](deploy/database.md) and [Environment variables](deploy/environment-variables.md): run logs and skill packages in your configured storage, remote workspace storage on S3, named database pools, and new controller-lease and capture settings.
- [Debug a stuck heartbeat](../how-to/debug-stuck-heartbeat.md), [Workspaces](../guides/projects-workflow/workspaces.md), [Environments](../experimental/environments.md), [Costs](../guides/day-to-day/costs.md) and [Routines](../guides/projects-workflow/routines.md): new recovery sections, subtask workspaces, deleting an environment, unpriced usage, and who a routine's tasks belong to.
- [Supabase](../connectors/supabase.md), [Slack](../connectors/slack.md), [Sandbox providers](adapters/sandbox-providers.md) and smaller fixes across the connector guides, the API reference and the bundled skill pages.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1106.0 <span class="accordion-meta">November 6, 2026</span></summary>
<div class="accordion-body">

This release is about agents starting in the right place and workspaces looking after themselves. New Claude, Codex, OpenCode and Pi agents start on the Paperclip Runner on supported hosts. Repositories attached to a project become skill sources, and finished workspaces clean up after themselves, with optional restore points for unsaved work. Before you upgrade, read the changes to run history, Sentry reporting and custom Docker images below.

**New pages**

- [Prompt injection prevention](../connectors/prompt-injection-prevention.md) — use a model on a shared OpenRouter connection to check tool results before they reach an agent.
- [Google Workspace](../connectors/google-workspace.md) — one connection for Gmail, Drive and Calendar, with read-only choices for each.
- [GitHub Copilot](../connectors/github-copilot.md) — connect Copilot with a saved GitHub token and run it through the Paperclip Runner.
- [Speko (voice)](../connectors/speko.md) — talk to an agent by browser voice or phone from a task, while **Chat connectors** is on.
- New connector guides: [Braintrust](../connectors/braintrust.md), [Daytona](../connectors/daytona.md), [Ditto](../connectors/ditto.md) and [Unikraft](../connectors/unikraft.md).

**Updated pages**

- [Agent adapters](../guides/org/agent-adapters.md), [Paperclip Runner](adapters/paperclip-runner.md) and [Adapters overview](adapters/overview.md) — the Runner as the default for new agents, the **Legacy runner** choice, **Upgrade runner** for existing agents, and the tools Runner agents use to manage their own workspace.
- [Workspaces](../guides/projects-workflow/workspaces.md) — automatic cleanup of finished workspaces, optional Git expiration, and restore points that save unpushed and uncommitted work, including what happens when one has expired.
- [Skills](../guides/org/skills.md) and [Skills reference](skills.md) — project repositories as skill sources, the branch picker, and repairing or disconnecting a source.
- [Agents](../guides/org/agents.md) — edit the connection and default model of many agents at once, and the roster's new columns and **Harness** filter. Raw tracing now lives in the agent's **Debugging** card.
- [Issues](../guides/day-to-day/issues.md), [Task chat](../experimental/task-chat.md) and [Issues API](api/issues.md) — agent-created tasks hidden by default, a stricter Inbox **Mine**, dismissals that stick, one task-level **Retry**, and `expectedStatusVersion`.
- [Artifacts](../guides/day-to-day/artifacts.md) — the experimental Artifacts V1 look, and uploading files straight into the panel.
- [Environment variables](deploy/environment-variables.md), [Docker](deploy/docker.md) and [Database](deploy/database.md) — new cleanup, restore point and Sentry settings, the new Docker start command for custom images, and migrations that take longer on large instances.
- [Costs API](api/costs.md) — the run history list now returns 200 runs by default and at most 1,000.
- [Agents API](api/agents.md) — corrected which permissions let an agent read a peer's configuration and manage instructions, plus the `runtimeSettings` update.
- [Plugin SDK](plugins/sdk.md) and [Plugins](../administration/plugins.md) — plugins as the default workspace provider for projects, fresh retry workspaces, durable agent lifecycle hooks, and owned secrets.
- [Agent complaints and suggestions](../administration/agent-commentary.md), [Company settings](../administration/company.md) and [Roles and Permissions](../administration/roles-and-permissions.md) — the **Commentary** tab in Audit, `commentary:view`, and sending agent logs and traces to your own observability backend.
- [External agents](../experimental/external-agents.md) and [Cases](../experimental/cases.md) — Grok Bot and Muse, and cases that keep one primary task across handoffs with reusable workflows.
- Smaller updates: [Slack](../connectors/slack.md) (direct messages never need a mention, and **Task defaults**), [Org structure](../guides/org/org-structure.md), [Projects](../guides/projects-workflow/projects.md) (the **Create project** dialog) and [Attention API](api/attention.md) (`deskBadgeCount`).

**Removed**

- `pipelines:write` from [Roles and Permissions](../administration/roles-and-permissions.md). Paperclip removed the Pipelines experiment in this release, along with its routes, CLI commands and that permission.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1023.0 <span class="accordion-meta">October 23, 2026</span></summary>
<div class="accordion-body">

This release is about control over who sees what and what it costs. Tasks and projects can be private and shared with chosen people. Costs separate estimated, unpriced and subscription spend from API spend. A company can choose a small decision model for quick yes/no questions. The connector catalog also grows by fourteen apps, and agents can now report complaints and suggestions about their own tools.

**New pages**

- [Custom model providers](../connectors/custom-model-providers.md) — supply model access from your own gateway, a model server in the agent's environment, or Amazon Bedrock, and select it on any compatible agent.
- [Decision Models API](api/decision-models.md) — choose the one shared connection your company pays for small, structured model questions, and read what it's been asked.
- [Cases](../experimental/cases.md) — the experimental durable record for work that outlives a single task, such as a blog post or a docs page, with its fields, documents and linked tasks.
- [External agents: OpenAI Dot](../experimental/external-agents.md) — invite your Dot from ChatGPT in as an agent with a pairing code. It keeps its own model, apps and memory.
- [Agent cryptographic identity](../guides/org/agent-identity.md) — every agent gets a persistent Ed25519 keypair, so you can recognize its signatures across runs, renames and restarts.
- [Agent complaints and suggestions](../administration/agent-commentary.md) — what agents can report about their tools and workflow, and where to read it.
- [Runtime Commands](cli/runtime.md) — prepare a host to run Cursor or Pi on Paperclip Runner with `paperclipai runtime setup`.
- New connector guides: [Bitly](../connectors/bitly.md), [Calendly](../connectors/calendly.md), [Context7](../connectors/context7.md), [Enterpret](../connectors/enterpret.md), [Exa](../connectors/exa.md), [Firecrawl](../connectors/firecrawl.md), [Gauge](../connectors/gauge.md), [GSC Wizard](../connectors/gsc-wizard.md), [Make](../connectors/make.md), [Parallel Search](../connectors/parallel-search.md), [Superagent](../connectors/superagent.md), [Tavily](../connectors/tavily.md), [Telem.AI](../connectors/telem.md) and [Windsor.ai](../connectors/windsor-ai.md).

**Updated pages**

- [Issues](../guides/day-to-day/issues.md), [Projects](../guides/projects-workflow/projects.md), [Issues API](api/issues.md) and [Goals and Projects API](api/goals-and-projects.md) — private tasks and projects: who can see them, how to share one, and how privacy is inherited from a parent or project. Also covers waiting on a pull request review, and the **Created from** source on follow-up tasks.
- [Costs and Budgets](../guides/day-to-day/costs.md) and [Costs API](api/costs.md) — estimated, unpriced and still-being-counted spend, plus subscription fees beside API spend. Also: linking duplicate accounts, the Overview breakdowns by user, provider cost reports and invoices, and the new Decisions view.
- [Roles and Permissions](../administration/roles-and-permissions.md), [Company settings](../administration/company.md) and [Agents API](api/agents.md) — Operators now get default company editing rights, and decision models and fast responses are set up from company settings.
- [Agents](../guides/org/agents.md) — the setup checks a new agent passes before it starts work, your personal primary agent, and the agent's cryptographic identity.
- [Slack](../connectors/slack.md) — automatic bot setup and install, the **Require at-mention** setting, and how people connect their own Slack accounts.
- [Set up a review bot](../connectors/github-review-bot-setup.md), [Understanding review bots](../connectors/understanding-github-review-bots.md), [GitHub setup](../connectors/github-setup.md) and [GitHub](../connectors/github.md) — the simpler dedicated GitHub App setup.
- [Paperclip Runner](adapters/paperclip-runner.md), [Cursor](adapters/cursor-local.md), [Codex](adapters/codex.md), [Pi](adapters/pi.md) and [Adapters overview](adapters/overview.md) — Cursor and Pi qualify on the Runner, the experimental OpenAI Dot provider, the Codex CLI version floor, and the **Harness** picker.
- [Assistant connections](../experimental/assistant-connections.md) and [Assistant MCP API](api/assistant-mcp.md) — more direct tools for work and configuration, plus the `paperclip:configure` scope.
- [Artifacts](../guides/day-to-day/artifacts.md) — CSV files open as tables, and HTML reports open rendered in a locked-down sandbox.
- [Plugin SDK](plugins/sdk.md) and [Plugins](../administration/plugins.md) — the agent lifecycle contract for plugin setup and status, idle drain before sleep, workspace acquisition and sync diagnostics, and how plugin items behave when the server can't be reached.
- [Anthropic](../connectors/anthropic.md), [OpenAI](../connectors/openai.md), [OpenRouter](../connectors/openrouter.md) and [xAI](../connectors/xai.md) — server-host browser sign-in, and recovering a missing personal AI credential from chat. Also new sign-in methods for [Linear](../connectors/linear.md) (API key), [Airtable](../connectors/airtable.md) (token) and [Hugging Face](../connectors/hugging-face.md) (public Hub, no sign-in).
- Smaller updates: the [connector catalog](../connectors.md), [Workspaces](../guides/projects-workflow/workspaces.md) (repairing an unavailable branch inline), [Environment variables](deploy/environment-variables.md), [Database](deploy/database.md), [Skills Reference](skills.md), [Task chat](../experimental/task-chat.md), [Settings](../administration/settings.md), [Experimental overview](../experimental/overview.md), and setup-button labels across the connector guides.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1012.0 <span class="accordion-meta">October 12, 2026</span></summary>
<div class="accordion-body">

This release lets outside assistants join your team. Claude Code, Codex, OpenCode and other MCP clients can now sign in to Paperclip as you, then read, create and delegate work. Connections can also carry instructions that reach your agents automatically. The release has two breaking changes that operators should read before upgrading: workspace restore locks now use a new protocol, and stored tool grants are enforced exactly as written.

**New pages**

- [Assistant connections (MCP)](../experimental/assistant-connections.md), with the [Assistant MCP API](api/assistant-mcp.md) and [MCP Commands](cli/mcp.md) references — connect Claude Code, Codex, OpenCode or any MCP client with browser or device-code consent, choose whether it can write, and revoke it later.
- [Saved connection instructions](../connectors/connection-instructions.md) — write usage notes on a connection once, and every agent allowed to use it receives them on each turn.
- [Check AI account usage](../connectors/ai-usage.md) — read the current provider limits for a saved OpenAI (Codex), Claude, Grok or OpenRouter account from the **Check usage** action.
- [Task-pinned AI routing](../experimental/task-pinned-ai-routing.md) — the experimental connection pools that rotate new tasks across saved AI accounts while each task stays on the account it started with.
- [Neon](../connectors/neon.md) — connect serverless Postgres with Neon sign-in or an API key, pin it to one project, and keep it read-only if you want.

**Updated pages**

- [Update Paperclip](../how-to/update-paperclip.md) — the restore-lock breaking change: stop every old server and worker before you upgrade or roll back, and clear away the legacy lock folders. Also: which migration in this release changes existing rows.
- [Tool Gateway API](api/tool-gateway.md) and [Access model](../connectors/access-model.md) — stored grants are now enforced as written, and a grant with an unknown selector denies access. Check your custom grants after upgrading.
- [HTTP adapter](adapters/http.md), [Process adapter](adapters/process.md) and [Creating an adapter](adapters/creating-an-adapter.md) — how custom adapters receive connection instructions, through `connectionInstructions` or `PAPERCLIP_CONNECTION_INSTRUCTIONS_FILE`.
- [Agents](../guides/org/agents.md), [Agents API](api/agents.md), [Delegation](../guides/org/delegation.md) and [Team catalog](../guides/org/team-catalog.md) — much shorter default instructions for new companies and hires, and the default configuration grants new agents now receive.
- [Skills](../guides/org/skills.md), [Skills Reference](skills.md) and [Write a company skill](../how-to/write-a-company-skill.md) — agents can update company skills with the `update_skill` tool, which uses version checks and safe retries.
- [MCP aggregators](../connectors/mcp-aggregators.md), [Composio](../connectors/composio.md), [Arcade](../connectors/arcade.md) and the [connector catalog](../connectors.md) — accounts you already connected upstream show up in one Apps catalog, grouped with your native accounts. AgentMail is now a default connection, and [Asana](../connectors/asana.md) signs in again.
- [Agent Chat](../experimental/agent-chat.md), [Chat-Style Tasks](../experimental/task-chat.md) and [Issues](../guides/day-to-day/issues.md) — Chat leads the navigation, an optional combined Inbox and task list, the rebuilt **New task** dialog, and the "Model at capacity" and "Model unavailable" recovery cards.
- [Claude Code](adapters/claude-code.md), [Codex](adapters/codex.md), [OpenCode](adapters/opencode.md), [Paperclip Runner](adapters/paperclip-runner.md) and [Agent adapters](../guides/org/agent-adapters.md) — Claude Sonnet 5.5, GPT-6.1 Sol, refreshed harness pins, the supported range for remote Codex, and Codex runs that survive server restarts.
- [Anthropic](../connectors/anthropic.md), [OpenAI](../connectors/openai.md), [xAI](../connectors/xai.md) and [OpenRouter](../connectors/openrouter.md) — reconnect an unavailable account in place from agent settings, and check usage.
- [Trust & Low-Trust Review](../administration/trust-and-low-trust-review.md) — low-trust agents can take self-assigned work inside their scope, accept work from a person who messages them or assigns them a task directly, and update their own `AGENTS.md` when you ask from their chat.
- Smaller updates: [Settings](../administration/settings.md), [Experimental overview](../experimental/overview.md), [Task watchdogs](../guides/projects-workflow/task-watchdogs.md) (the new 5- and 15-minute silence thresholds), [Docker](deploy/docker.md), [Sandbox Providers](adapters/sandbox-providers.md) (exe.dev **Source VM**), [Plugin SDK](plugins/sdk.md) (AI connection routers), [Artifacts](../guides/day-to-day/artifacts.md), [Work modes](../guides/day-to-day/work-modes.md), the memory connector guides, and [Verify and troubleshoot](../connectors/verify-and-troubleshoot.md).

**Screenshots and interface refresh**

Every screenshot was recaptured from Paperclip v2026.1012.0, in light and dark. Some screens moved in this release, so the guides that show them were updated to match:

- [Costs and Budgets](../guides/day-to-day/costs.md), [Activity Log](../guides/day-to-day/activity-log.md), [Work Timeline](../guides/day-to-day/work-timeline.md) and [Set a monthly budget](../how-to/set-monthly-budget.md): costs, budgets, runs and the timeline now live under **Audit**. Set agent budgets from the CLI or API, and project budgets from the project's **Budget** tab.
- [Agents](../guides/org/agents.md), [Your first agent](../guides/getting-started/your-first-agent.md), [Watching agents work](../guides/getting-started/watching-agents-work.md) and [Org Structure](../guides/org/org-structure.md): the agent page's side menu, including **Overview** and **Harness / Runtime**. Also the two-step **New agent** dialog, **Run now**, and the org chart as a view on the Agents page.
- [Projects](../guides/projects-workflow/projects.md), [Routines](../guides/projects-workflow/routines.md), [Issues](../guides/day-to-day/issues.md), [Approvals](../guides/day-to-day/approvals.md), [Skills](../guides/org/skills.md), [Company settings](../administration/company.md), [Settings](../administration/settings.md) and [Plugins](../administration/plugins.md): current tab names, buttons and flows. That covers instant-join invites, the Experimental settings list, and **Settings → Experimental** paths across the docs.
- Screenshots that showed screens no longer in this release were retired, including Auto-Create Recovery Tasks. [Cloud Sync](../experimental/cloud-sync.md) and [Auto-Create Recovery Tasks](../experimental/auto-create-recovery-tasks.md) are now marked as removed.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1005.0 <span class="accordion-meta">October 5, 2026</span></summary>
<div class="accordion-body">

This release lets agents carry more with them: their own files that persist across tasks, company skills synced from GitHub, a live browser you can watch and take over, and Grok Build on the native runner. It also brings three breaking changes you may notice. @-mentioning an agent no longer starts a run, keyboard shortcuts are always on, and connectors set up from a single screen.

**New pages**

- [Browser Use Cloud](../connectors/browser-use-cloud.md) — give agents a governed browser, follow along from the task's browser tabs, take over the page yourself, and see what each session cost.
- [Memory connectors](../connectors/memory-connectors.md), with guides for [Cognee](../connectors/cognee.md), [Honcho](../connectors/honcho.md), [Supermemory](../connectors/supermemory.md), and [Zep](../connectors/zep.md) — five experimental long-term memory providers behind the default-off **Memory connectors** setting, and how to choose between them.
- [Agent Chat](../experimental/agent-chat.md) — one ongoing conversation per agent, with its own sidebar and landing page, tasks that report back to the chat when they finish, and approvals you can answer in the conversation.
- [Paperclip Runner](adapters/paperclip-runner.md) — the native runner: which providers it runs, Grok Build included, its permission modes, and the governed `search_api` and `call_api` tools it now enables by default.

**Updated pages**

- [Issues](../guides/day-to-day/issues.md), [Issues API](api/issues.md), and [Agents](../guides/org/agents.md) — a mention is now context only. To bring another agent onto a task, assign it or request a review. Also: tasks can be created from a prompt alone, and the agent names them.
- [Agents](../guides/org/agents.md), [Agents API](api/agents.md), and [Back up and restore a company](../how-to/back-up-and-restore-a-company.md) — an agent's files now persist across tasks and are shared with the Instructions editor, along with where they live and how to back them up.
- [Skills](../guides/org/skills.md), [Skills Reference](skills.md), and [Write a company skill](../how-to/write-a-company-skill.md) — the new **Sources** tab: pick skill folders from a GitHub repository, refresh on demand, and keep the last good version if a refresh fails.
- [Your first connector](../connectors/first-connector.md) and the connector guides — setup is now one screen. It states who the connection signs in as and which agents can use it, and **Change** adjusts either. The MCP aggregators ([Zapier](../connectors/zapier.md), [Arcade](../connectors/arcade.md), [Composio](../connectors/composio.md), [Executor](../connectors/executor.md)) no longer need an experimental setting.
- [Slack](../connectors/slack.md) and [Wire Slack and Discord notifications](../how-to/wire-slack-discord-notifications.md) — replies you post on the board reach the Slack thread. Agents also get their Slack tools during ordinary tasks and routines.
- [GitHub](../connectors/github.md), [Linear](../connectors/linear.md), [Hugging Face](../connectors/hugging-face.md), and the Google connector guides — the GitHub Code Review Bot gets its own card, Linear gets browser sign-in, and Hugging Face's scopes are corrected. The Google guides cover the smaller scopes Google connectors now request, and that those connectors are temporarily hidden from the Connections page.
- [Settings](../administration/settings.md), [Command Palette](../guides/day-to-day/command-palette.md), and [Instance Admin API](api/instance-admin.md) — keyboard shortcuts are always on, and the instance toggle, profile preference, and `/api/auth/preferences` routes are gone. `PAPERCLIP_HIDDEN_SETTINGS` also accepts a wildcard with named exceptions.
- [Artifacts](../guides/day-to-day/artifacts.md), [Chat-Style Tasks](../experimental/task-chat.md), and [Work modes](../guides/day-to-day/work-modes.md) — rich artifact cards with previews, the per-message model and effort picker, and Markdown and text attachments that open in task tabs.
- [Grok](adapters/grok-local.md), [Claude Code](adapters/claude-code.md), [Codex](adapters/codex.md), [OpenCode](adapters/opencode.md), and the other adapter pages — Grok Build on Paperclip Runner, refreshed model catalogs and harness pins, and `CODEX_API_KEY` for Codex's ACP engine.
- [Environment Variables](deploy/environment-variables.md) — Runner API tool and capture limits, workspace snapshot timeouts, and the corrected `PAPERCLIP_CLOUD_CONNECTOR_*` names.
- Smaller updates: [Trust & Low-Trust Review](../administration/trust-and-low-trust-review.md), [Members & Access](../guides/org/members-and-access.md), [Routines](../guides/projects-workflow/routines.md), [Sandbox Providers](adapters/sandbox-providers.md), [Plugin SDK](plugins/sdk.md), [Connection Intents API](api/connection-intents.md), [Company Skill Policy](api/company-skill-policy.md), and [The connections Command](cli/connections.md).

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.1001.0 <span class="accordion-meta">October 1, 2026</span></summary>
<div class="accordion-body">

This release brings agent characters, a rebuilt Slack setup, safe routine webhooks, and experimental MCP aggregators. It also changes two defaults you may notice: coding agents now run in full auto, and the legacy Composio broker is retired. This entry also rounds up the connector guides published since v2026.916.1.

**New pages**

- [Connect apps through an MCP aggregator](../connectors/mcp-aggregators.md) — reach many apps through Arcade, Composio, Executor, or Zapier: how to turn the experimental setting on, which provider to pick, and what Paperclip governs versus what the aggregator governs.
- Connector guides published since v2026.916.1: [Arcade](../connectors/arcade.md), [Composio](../connectors/composio.md), [Executor](../connectors/executor.md), [Fireflies](../connectors/fireflies.md), [Railway](../connectors/railway.md), and [You.com](../connectors/youcom.md).

**Updated pages**

- [Agents](../guides/org/agents.md) and [Agents API](api/agents.md) — every agent now has its own illustrated character that follows it around the app. Learn how it reacts to the agent's status, how to set it with `appearance`, and how the avatar image route works.
- [Agent Adapters](../guides/org/agent-adapters.md) and the [Claude Code](adapters/claude-code.md), [Codex](adapters/codex.md), [Gemini CLI](adapters/gemini-cli.md), [OpenCode](adapters/opencode.md), [Kimi](adapters/kimi-local.md), and [Grok](adapters/grok-local.md) adapter pages — coding agents start in full auto, and each page shows how to dial that back. Also: `engine: auto` now fails with a setup error instead of quietly falling back to the CLI, and Codex's inactivity timeout default is 30 minutes.
- [Slack](../connectors/slack.md) — the seven-step setup wizard, linking your Slack account, communication guidance that follows Slack conversations into tasks, and downloading the agent's avatar for the bot.
- [Routines](../guides/projects-workflow/routines.md), [Create a Daily Routine](../how-to/create-a-daily-routine.md), and [Routines API](api/routines.md) — the trigger wizard for schedules and webhooks, one-time credentials, test deliveries, the warning when a webhook URL may not be publicly reachable, and a routine's runs listed inside the routine. The webhook signature headers for `hmac_sha256` and `github_hmac` are also corrected.
- [Issues](../guides/day-to-day/issues.md), [Chat-Style Tasks](../experimental/task-chat.md), and [Skills](../guides/org/skills.md) — answering a question or approval while the agent is still working, skills an agent creates from a finished task, and the first-task onboarding skill. Chat-Style Tasks is now described as the default, with the Classic Task Interface as the legacy toggle.
- [Tool Gateway API](api/tool-gateway.md) and [Providers Paperclip recognizes but does not list](../connectors/recognized-providers.md) — the legacy Composio broker and its per-toolkit services routes are gone. Old connections are refused with `422 composio_broker_retired` and need to be recreated as Composio MCP connections.
- [Zapier](../connectors/zapier.md), [Arcade](../connectors/arcade.md), [Composio](../connectors/composio.md), and [Executor](../connectors/executor.md) — all four are now hidden until an administrator turns on the experimental **MCP aggregators** setting.
- [Sandbox Providers](adapters/sandbox-providers.md) — the new CreateOS provider and its configuration fields.
- [Plugins](../administration/plugins.md) and [Plugin SDK](plugins/sdk.md) — shipping prebuilt plugins inside a custom image's distribution catalog, and the `appShellOverlay` slot that wraps the whole app.
- Smaller updates: [Artifacts](../guides/day-to-day/artifacts.md), [Command Palette](../guides/day-to-day/command-palette.md), [Experimental features](../experimental/overview.md), [Task Plan Decomposition Panel](../experimental/plan-decomposition-panel.md), [Connections v3](../experimental/connections-apps.md), [Connect a custom MCP server](../connectors/custom-mcp-servers.md), [Use separate accounts for people and agents](../connectors/separate-accounts.md), [Company Skill Policy](api/company-skill-policy.md), and [Skills Reference](skills.md).

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.916.1 <span class="accordion-meta">September 21, 2026</span></summary>
<div class="accordion-body">

A patch release: the task conversation's send button no longer starts out disabled while Paperclip checks whether the task is paused. The docs already described the composer working normally, so no page needed correcting. This entry also rounds up the pages published since v2026.916.0.

**New pages**

- [Set Up HTTPS](deploy/https.md) — give your instance a browser-trusted HTTPS address with Tailscale or a reverse proxy, and make connection webhooks reachable from services outside your network.
- [Understanding GitHub PR review bots](../connectors/understanding-github-review-bots.md) — why installing a review bot, choosing when it runs, and requiring its check before merging are three separate decisions.
- [Set up a GitHub review bot](../connectors/github-review-bot-setup.md) — build an experimental agent-powered reviewer end to end: register and install the GitHub App, configure mentions and push events, and watch a failing check turn green on a real PR.

**Updated pages**

- [Trust & Low-Trust Review](../administration/trust-and-low-trust-review.md) — a new section on choosing the agent behind a GitHub bot: a dedicated low-trust agent with a concrete work boundary, isolated workspaces, and a sandbox, because pull requests carry instructions from outside your company.
- [GitHub](../connectors/github.md) and [Set up the GitHub connector](../connectors/github-setup.md) — the chat route now covers PR review bots too and hands off to the new setup guide.
- Smaller updates: the [Deployment Overview](deploy/overview.md) and [Tailscale Private Access](deploy/tailscale-private-access.md) pages link to the new HTTPS guide.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.916.0 <span class="accordion-meta">September 16, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Connection Intents API](api/connection-intents.md) — how an agent asks a person to hook up a service it can't reach: the connection card that lands in the task thread, the `requested` → `connected` lifecycle, and the split between the runtime tools an agent calls and the board routes the person answers.
- [The connections Command](cli/connections.md) — `connections search` and `connections request`, how an agent discovers a connectable service and raises the intent to connect it from inside a running heartbeat.
- [The managed-agent Command](cli/managed-agent.md) — provision and qualify a locked-down Anthropic managed agent and environment, then save the company profile Paperclip reads when it dispatches work to it.
- [The test-drive Command](cli/test-drive.md) — one command spins up an isolated local instance with a ready-made company and CEO agent, seeds the provider credential, and opens the dashboard, so you can try Paperclip without wiring anything up.

**Updated pages**

- [Roles & Permissions](../administration/roles-and-permissions.md) and [Company Administration](../administration/company.md) — the four everyday `tools:*` keys (`manage_connections`, `manage_runtime`, `use`, and `admin`) now ride along with the Owner and Admin roles by default; `tools:view_audit` and `tools:manage_profiles` stay explicit-grant-only, and `tools:admin` is not a superset, so it doesn't imply the other three.
- [Connect an Agent to GitHub](../how-to/connect-agent-to-github.md) — a new **Option C: managed GitHub connection** through Connectors, where Paperclip resolves a per-run credential you never mint or rotate, authors commits as the connected GitHub identity automatically, fails closed rather than falling back to a PAT, and keeps the linked PR's status in sync over the connection's webhook.
- [Agents API](api/agents.md) — a new **Managed and Remote Agent Profiles** section (board-only, company-scoped, upsert by `profileKey`); every serialized agent now redacts plaintext `adapterConfig.env` values as `***REDACTED***` while `secret_ref` bindings pass through; plus a route to rediscover your own active setup-token login session.
- [Tool Gateway API](api/tool-gateway.md) — an agent can now authorize its own connection with `start-authorization` (kick off an OAuth flow) and `token` (mint a short-lived upstream credential) under `/api/agents/me/connections/...`, both scoped to its active run.
- [Instance Admin API](api/instance-admin.md) — documents the instance-settings read/patch routes with their cloud-managed floors, and the task-drain endpoints that pause new work for a clean wind-down.
- [Plugin SDK](plugins/sdk.md) — two new capability-gated context clients: `ctx.access` (company members and invites) and `ctx.authorization` (grants, policy summaries, and the authorization audit trail), plus login-PTY and duplex-channel streaming for environment-driver workers.
- [Environment Variables](deploy/environment-variables.md) — a new **Paperclip ID Connector** block for the Gmail/Workspace OAuth broker (`PAPERCLIP_ID_CONNECTOR_BASE_URL`, `_ENVIRONMENT`, `_INSTANCE_ID`, and the sign/seal private keys), and the HTTP adapter's `PAPERCLIP_HTTP_ADAPTER_PRIVATE_ENDPOINT_ALLOWLIST`.
- [Codex Adapter](adapters/codex.md) — the default model is now the concrete `gpt-5.6-sol` (the bare `gpt-5.6` alias is rewritten automatically), Fast mode via `fastMode`, `modelReasoningEffort` tiers, and interactive sandbox device login backed by a company-scoped credential cache you can disable with `PAPERCLIP_CODEX_AUTH_CACHE`.
- [Claude Code Adapter](adapters/claude-code.md) — Claude Fable 5.1 support with a Claude Code `2.1.251` CLI floor that fails fast as `claude_cli_version_incompatible`, and graceful `--effort` degradation on older CLIs.
- [Grok Local Adapter](adapters/grok-local.md) — subscription (SuperGrok) authentication through a per-company `GROK_HOME` and a sandbox device-login flow, alongside the existing `XAI_API_KEY` metered mode.
- [HTTP Adapter](adapters/http.md) — an SSRF guard that checks every request at the socket boundary with pinned DNS, blocks private, loopback, and link-local origins by default, and only reaches a private origin when it exactly matches the allowlist.
- [Sandbox Providers](adapters/sandbox-providers.md) — Daytona's opt-in warm-runner lifecycle (`runnerLifecycleMode`, `runnerIdleTimeoutMs`), a per-call liveness timeout, image-backed resource overrides, and interactive agent login on a real in-sandbox terminal.
- Smaller updates: the [OpenCode adapter](adapters/opencode.md) model pre-flight now refreshes a stale catalog once before rejecting a run; the [command palette](../guides/day-to-day/command-palette.md) keeps your five most recent tasks in the sidebar with quick actions; and the [adapter](cli/adapter.md) and [setup](cli/setup-commands.md) CLI pages document `detect-model` and the tool-action signing secret `onboard` now provisions.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.831.1 <span class="accordion-meta">September 2, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Kimi Code Adapter](adapters/kimi-local.md) — how to run Moonshot's Kimi Code CLI (`kimi_local`) as a local agent: the shared ACP engine with headless-CLI fallback, models and thinking-effort tiers, session resume, skills injection, and the three ways it authenticates.

**Updated pages**

- [Adapters Overview](adapters/overview.md) — Kimi Code added to the built-in adapter tables and the ACP engine tier.
- [Environment Variables](deploy/environment-variables.md) — new deployment settings: `PAPERCLIP_WORKSPACE_REAPER_COOLDOWN_DAYS` (how long a terminal workspace waits before it's archived), opt-in Sentry error monitoring via `SENTRY_DSN`, and the operator controls `PAPERCLIP_HIDDEN_SETTINGS` and `PAPERCLIP_SETTING_DEFAULTS`.
- [Instance Settings](../administration/settings.md) — a new section for operators hosting Paperclip for others: hiding settings surfaces by key and overriding setting defaults, neither of which is ever persisted.
- [Company Administration](../administration/company.md), [Members & Access](../guides/org/members-and-access.md), and [Roles & Permissions](../administration/roles-and-permissions.md) — settings are now one shared navigation, Invites moved into a tab of the Members page, and the company brand color and per-company attachment size limit were removed.
- [Grok Local Adapter](adapters/grok-local.md) — `permissionMode` no longer defaults to `dontAsk`; when unset no permission-mode flag is passed, and `--always-approve` is the unattended policy.
- [First company](../guides/getting-started/your-first-company.md) and the [five-minute path](../guides/getting-started/five-minute-path.md) — onboarding is rebuilt around a single-card wizard that opens on creating your agent; the separate mission step is gone and you set the goal afterward.
- [Task Watchdogs](../guides/projects-workflow/task-watchdogs.md), [Auto-Create Recovery Tasks](../experimental/auto-create-recovery-tasks.md), and [Issues](../guides/day-to-day/issues.md) — silent-run detection now only surfaces a UI level rather than creating issues, comments, or wakes; stranded-task recovery hands off to a board-owned action instead of taking work over; and automatic run-summary comments carry only the final output, never agent thinking.
- [Authentication API](api/authentication.md) — an invalid agent token now returns a `401` naming the cause instead of falling through to an anonymous actor.
- [Companies API](api/companies.md) and [Cases API](api/cases.md) — `brandColor` removed from the company shape and branding routes; the attachment cap is the deployment-level `PAPERCLIP_ATTACHMENT_MAX_BYTES`, not a per-company field.
- The CLI [installation](cli/installation.md) and [setup](cli/setup-commands.md) pages, [local development](deploy/local-development.md), the [Modal adapter](adapters/modal.md), and several guides now state the raised **Node.js 24.11.0** floor.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.824.1 <span class="accordion-meta">August 25, 2026</span></summary>
<div class="accordion-body">

**Updated pages**

- [CLI Setup Commands](cli/setup-commands.md) — after `onboard` installs the background service, it now hands you off to the running instance: it waits for the port the service actually bound, prints the dashboard URL, and opens it in your browser. Headless runs print the URL, and `PAPERCLIP_NO_BROWSER=1` opts out of the browser launch.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.824.0 <span class="accordion-meta">August 24, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Tailscale HTTPS Broker](deploy/tailscale-https-broker.md) — the operator-side helper that hands out real, cert-valid `https://` preview URLs for the dev servers running inside managed workspaces, instead of loopback-only links.

**Updated pages**

- [Workspaces](../guides/projects-workflow/workspaces.md) — exposing a workspace's dev server as an HTTPS preview on your tailnet, opt-in per service, and what that looks like from the board.
- [Update Paperclip](../how-to/update-paperclip.md) and [CLI installation](cli/installation.md) — the four release channels (`stable`, `beta`, `nightly`, `canary`) and the new `paperclipai channels` command that shows which one your install follows.
- [Export & Import](../guides/power/export-import.md) — large packages now upload in resumable parts, so an interrupted import picks up from the parts it already has instead of starting over.
- [Companies API](api/companies.md) — the chunked import-transfer routes (`/api/companies/import/transfers`) that back resumable imports.
- [Secrets API](api/secrets.md) — the agent-callable secret catalog route for picking a secret to reference without exposing full metadata.
- [Agents API](api/agents.md) — the Claude subscription (setup-token) login flow: a company owner can log Claude in with a subscription instead of pasting an API key.
- [Adapters API](api/adapters.md) — the adapter device-login routes (code-and-URL browser sign-in), starting with Codex.
- [Artifacts](../guides/day-to-day/artifacts.md) — inline, Google-Docs-style comments on Plan and Artifact documents: anchored highlights, threaded replies, resolve/reopen, and shareable comment links.
- [Issues](../guides/day-to-day/issues.md) and [Attention API](api/attention.md) — who may resolve an interaction card (`anyone`, `not_creator`, `human_only`) and company-wide interaction governance.
- [Issues API](api/issues.md) — the workspace file-resource availability check.
- Smaller touch-ups brought in line with the release: [Environment Variables](deploy/environment-variables.md) (workspace Git-scan limits) and [Decisions](../guides/day-to-day/decisions.md).

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.817.0 <span class="accordion-meta">August 17, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Decisions API](api/decisions.md) — proposing and resolving decisions, decision bundles, named queues, triage (decide-by and snooze), and the retention/archive routes.
- [Status Cards API](api/status-cards.md) — the shared status-card board: creating cards, the compiled query, summary writes and revisions, refresh policy, and the agent-authoring limits.
- [Status Cards](../experimental/status-cards.md) — the experimental board itself: writing the one message that drives a card, reading the tiles, the five card states, what counts as a change, and what it costs.
- [Chat-Style Tasks](../experimental/task-chat.md) — the experimental task page as a live conversation: bubbles, folding turns, inline tool calls and diffs, the three-mode composer, and the resizable side pane.
- [`service` CLI](cli/service.md) — installing, starting, and inspecting Paperclip as a background service.
- [Status Card Query skill](skills/bundled/paperclip-operations/status-card-query.md) — the bundled skill that teaches an agent to manage status cards.
- [Simplified English skill](skills/optional/content/simplified-english.md) and [Prepare MCP Integration skill](skills/optional/software-development/prepare-mcp-integration.md) — two new optional catalog skills.

**Updated pages**

- [Decisions](../guides/day-to-day/decisions.md) — named queues, triage deadlines, and answering an agent-proposed decision, now with screenshots throughout.
- [Secrets API](api/secrets.md) — agent secret proposals: what an agent may propose, the run-bound agent-token requirement, and the board-side approve/reject flow.
- [Activity Log API](api/activity.md) — the audit feed of agent actions, its two-tier access model, and CSV export. `/audit` has merged into the single Activity page.
- [Plugin SDK](plugins/sdk.md) — responding to interactions and approvals, and the rules for handling adapter-authored `command` operations and re-validating `cwd` before executing.
- [Back up and restore a company](../how-to/back-up-and-restore-a-company.md) — what the bundle deliberately leaves behind, uploading the zip instead of inline JSON, and running large imports as a background job.
- [Update Paperclip](../how-to/update-paperclip.md) — rewritten around checking before you commit, switching channels, rolling back, and the pre-update backup.
- [Cloud CLI](cli/cloud.md) — the cloud-upstream commands are retired; the page now points at what replaced them.
- [Issues API](api/issues.md), [Attention API](api/attention.md), [Environment Variables](deploy/environment-variables.md), [CLI installation](cli/installation.md), [Export & import](../guides/power/export-import.md), [Sandbox providers](adapters/sandbox-providers.md), [Skills reference](skills.md), and [Issues](../guides/day-to-day/issues.md) — brought in line with the release.

**Screenshots**

- Every screenshot was recaptured against v2026.817.0 — 342 images, light and dark. The previous set was 375 parent-commits old.
- New coverage for Decisions, Status Cards, Chat-Style Tasks, and the secret-proposal review tab. Those first three guides previously shipped with no images at all.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.722.0 <span class="accordion-meta">July 22, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Secret Folders](../administration/secret-folders.md) — organizing secrets into folders.
- [Connections v3](../experimental/connections-apps.md) — experimental Connections v3 (Apps) foundation.

**Updated pages**

- [Secrets API](api/secrets.md) and [Agents API](api/agents.md) — documented run-bound agent secret access (`GET /api/agents/me/secrets/:key/value`).
- [Local Agents (ACPX)](adapters/acpx-local.md) — native Windows execution (no Bash wrapper).
- [Environment Variables](deploy/environment-variables.md) — `PAPERCLIP_*` binding pass-through and opt-outs.
- [Codex Adapter](adapters/codex.md) — the narrower `CODEX_HOME` sandbox-sync allowlist.
- [Plugin SDK](plugins/sdk.md) — environment-sync exports and the `onEnvironmentSyncIn` / `onEnvironmentSyncOut` hooks.
- [`company` CLI](cli/company.md) — the `export --force` flag.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.720.0 <span class="accordion-meta">July 20, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Tool Gateway API](api/tool-gateway.md) — the MCP Tool Gateway: applications and connections, catalog entries and risk levels, profiles/entries/bindings, the tool-access policy, named MCP gateways and tokens, the audit feed, and the Smoke Lab. Documents the `tools:*` permission keys and both experimental gates.
- [Summary Slots API](api/summary-slots.md) — the built-in Summarizer and summary slots (slot addressing, generation, revisions, the `enableSummaries` gate).

**Updated pages**

- [Skills](../guides/org/skills.md) — Skill Studio (the three-pane authoring workspace, saved inputs, test runs, run templates, version history), nested skill folders, the My Skills view, importing skills from a project, and company skill forks.
- [Local Agents (ACPX)](adapters/acpx-local.md) — reduced to a retired stub after the upstream adapter retirement; points at Claude Code / Codex / Gemini CLI and documents the automatic migration.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.707.0 <span class="accordion-meta">July 7, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Ramp skill](../reference/skills/optional/finance/ramp.md) — the bundled Ramp finance skill.
- Custom sandbox images — documented on [Sandbox Providers](adapters/sandbox-providers.md).

**Updated pages**

- [Work Timeline](../guides/day-to-day/work-timeline.md) — the work-timeline view.
- [Secret Scopes](../administration/secret-scopes.md) — secret-scope content.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.626.0 <span class="accordion-meta">June 26, 2026</span></summary>
<div class="accordion-body">

**Updated pages**

- [Hermes Adapter](adapters/hermes.md) and [Hermes Gateway](adapters/hermes-gateway.md) — the two built-in Hermes adapters.
- [Work modes](../guides/day-to-day/work-modes.md) — the new "ask" work mode.
- [Routines](../guides/projects-workflow/routines.md) — routine date variables.
- [Plugin SDK](plugins/sdk.md) — the plugin target command; also task watchdogs and workspace file downloads.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.618.0 <span class="accordion-meta">June 18, 2026</span></summary>
<div class="accordion-body">

**New pages**

- Novita Agent Sandbox provider (driver `novita`) — added to [Sandbox Providers](adapters/sandbox-providers.md).
- The `paperclip-board` bundled skill — added to [Skills](../guides/org/skills.md).

**Updated pages**

- Adapters — [Codex](adapters/codex.md), [Gemini CLI](adapters/gemini-cli.md), [OpenCode](adapters/opencode.md), [Pi](adapters/pi.md), [OpenClaw Gateway](adapters/openclaw-gateway.md), plus Kubernetes on [Sandbox Providers](adapters/sandbox-providers.md).
- [Agents API](api/agents.md), [Plugin SDK](plugins/sdk.md), and [Environment Variables](deploy/environment-variables.md) (`TRUST_PROXY` / OTEL).
- Day-to-day guides — [Artifacts](../guides/day-to-day/artifacts.md), [Issues](../guides/day-to-day/issues.md), [Routines](../guides/projects-workflow/routines.md).

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.609.0 <span class="accordion-meta">June 9, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [`token` CLI](cli/token.md) — the `token agent` / `token board` API-key commands.
- [`connect` CLI](cli/connect.md) — the interactive `connect` setup wizard.
- [Teams Catalog API](api/teams-catalog.md) — the teams catalog REST API.

**Updated pages**

- Release-stamped 49 pages to `v2026.609.0` and registered the three new pages in the nav.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.529.0 <span class="accordion-meta">May 29, 2026</span></summary>
<div class="accordion-body">

**Updated pages**

- [Claude Code Adapter](adapters/claude-code.md) — UI-driven live model discovery (`/v1/models` lookup via `ANTHROPIC_API_KEY`, 60s cache, built-in fallback, Bedrock IDs, refresh control).
- [Workspaces](../guides/projects-workflow/workspaces.md) — reused-workspace environment consistency and finalize-gated dependent wakes.
- Inherited nightly drafts: [Resource Memberships API](api/resource-memberships.md), document annotations, bundled plugins in the plugin manager, the skills CLI + catalog, and first-admin claim.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.525.0 <span class="accordion-meta">May 25, 2026</span></summary>
<div class="accordion-body">

**New pages**

- Modal sandbox provider — added to [Sandbox Providers](adapters/sandbox-providers.md).
- [Workspace Diff Viewer plugin](plugins/workspace-diff.md) — split/unified and working-tree/against-ref toggles, base-ref input, sticky toolbar.

**Updated pages**

- [Plugin SDK](plugins/sdk.md) — SDK surface audit plus the managed-resources concept.
- [Routines](../guides/projects-workflow/routines.md) — the routine env runtime contract and secret-ref binding picker.
- Added a troubleshooting note for a 401 after creating a new secret.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.517.0 <span class="accordion-meta">May 17, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Grok Local Adapter](adapters/grok-local.md) — the `grok_local` adapter, wired into the Adapters overview and nav.

**Updated pages**

- [Issues](../guides/day-to-day/issues.md) and [Issues API](api/issues.md) — the locking workflow (lock/unlock, derived-document redirect) and Board-view scaling controls.
- [Sandbox Providers](adapters/sandbox-providers.md) — Cloudflare reliability tuning notes.

</div>
</details>

<details class="accordion">
<summary>Docs for v2026.513.0 <span class="accordion-meta">May 13, 2026</span></summary>
<div class="accordion-body">

**New pages**

- [Develop a plugin locally](../how-to/develop-a-plugin-locally.md) — a walkthrough of `paperclipai plugin init`, local-path install, the dev watcher, and reload.
- [Blocked Inbox](../guides/day-to-day/blocked-inbox.md) — the Blocked Inbox tab, chip variants, filters, sort, and triage.

**Updated pages**

- [Issues](../guides/day-to-day/issues.md) and [Issues API](api/issues.md) — recovery actions and walking through sub-issues.
- [Claude Code Adapter](adapters/claude-code.md) — resuming a session's workspace.
- [Plugin SDK](plugins/sdk.md) — worker entrypoint validation.
- [Plugins (administration)](../administration/plugins.md) — developing plugins locally.

</div>
</details>

---

_This changelog begins at v2026.513.0, the first release tracked in this repo. For the product's full feature and fix history, see the [Paperclip releases page](https://github.com/paperclipai/paperclip/releases)._
