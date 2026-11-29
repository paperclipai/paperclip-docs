# Pending — nightly sync

- **Window:** `85ad16b4..635ed5a3`, 10 commits, pinned at `635ed5a3` (2026-11-27T07:08:10+00:00), 48h quarantine. Base release `v2026.1117.0`.
- **Merge of `main`:** nothing to merge.
- **Review:** round 1 (3 reviewers, 139 lines): 5 WRONG, 4 OVERSTATED fixed. Round 2 (3 reviewers, regrouped, 141 lines): 3 WRONG, 10 OVERSTATED, 1 COPIED fixed. Round 3 (2 reviewers, 8 pages, 98 lines): 1 WRONG, 3 OVERSTATED fixed. Round 4 (1 reviewer, 4 pages, 35 lines): 2 WRONG, 3 OVERSTATED fixed. Closing check (5 statements): 2 OK, 3 OVERSTATED, corrected from the code or cut. 3 claims cut.
- **Drift:** 0 (`source: snapshot`, no warnings).

## Applied this run (`85ad16b4..635ed5a3`)
- **GitHub Copilot and Google Antigravity as their own Harness choices** (#23042): the agent form lists both directly and hides the Runner's own Harness / ACP agent fields for them: `connectors/github-copilot.md`, `org/agent-adapters.md`, `adapters/paperclip-runner.md`, `adapters/overview.md`, `experimental/overview.md`.
- **Google Antigravity is a qualified Runner provider** (deferred from earlier windows: #22939 and the Antigravity commits #22591–#23012): the "preview" section of `adapters/paperclip-runner.md` rewritten (no operator authorization, sign-in, model, Test, targets), the Kimi section's comparison, and `cli/runtime.md` (runtime `1.5.2`, macOS ARM64 / Linux x64 / Linux ARM64, `antigravity-cli`).
- **Connectors became the Plugins marketplace; the connection page moved to the Plugins design** (#23029; deferred from earlier windows: #22869, #23005, setup screens #22793, #22795, #22877, #22715, #22790): sidebar **Plugins**, marketplace shelves and categories, plugin pages, account rows with **Settings** / **Reconnect** / **Finish setup**, the **Reviews** page, and **Permissions** / **Review** tabs on a connection's page: `connectors.md`, `first-connector.md`, `review-requests.md`, `action-permissions.md`, `reauthorize-and-disconnect.md`, and the **Plugins** label on `verify-and-troubleshoot.md`, `github.md`, `slack.md`, `access-model.md`, `administration/plugins.md`, `plugins/sdk.md`.
- **Corrections outside the window:** `reauthorize-and-disconnect.md`: no **Pause connection**, **Replace the stored credential** or generic revoke control on the connection page; pausing goes through `PATCH /api/tool-connections/{connectionId}`, a new key goes into the **This app needs reconnecting** card, **Revoke identity** is offered in the UI for model-provider accounts (`ui/src/pages/apps/app-detail/AdvancedPanel.tsx:225`, `server/src/routes/tool-access.ts:2483`). A pasted key is saved and then checked, not checked first (`server/src/services/tool-access.ts:4046`). `first-connector.md`: the catalog opens on **All** with **Search plugins** (`ui/src/pages/apps/CatalogSourceFilters.tsx:3`). `connectors.md`: tiles start setup from **+** (`ui/src/pages/apps/PluginMarketplace.tsx:96`). `review-requests.md`: no **Needs attention** flag for pending requests. `adapters/paperclip-runner.md`: Copilot no longer gets the Runner's second Harness list (`ui/src/components/AgentConfigForm.tsx:1286`); Copilot tokens are connected under **Plugins**.
- **Audit corrections (audit of #216):** 19 findings: 16 corrected, 3 cut, 0 already settled, 0 not applied.
  - A1, A2 `administration/company.md`: the **Edit member** dialog has **Organization role** and **Membership status** only, saved with **Save member**; grants are set with `member role-and-grants` or the `role-and-grants` route.
  - A3 `administration/roles-and-permissions.md`: explicit-only keys are granted on the CLI, not in the member editor.
  - A4 `verify-and-troubleshoot.md`: the reconnect text quoted from the mounted screens, not the unrouted `Connections.tsx`.
  - A5 `github.md`: the review-bot App is created directly on an HTTPS instance; a loopback address is sent to Paperclip Cloud, other plain-HTTP addresses are refused.
  - A6 `verify-and-troubleshoot.md`: a single-sign-in connection whose access ended goes back to unfinished setup, not paused.
  - A7 `experimental/connections-apps.md`: "Three experimental flags" now "Several", pointing to the Google Workspace connector flag.
  - A8 `adapters/hermes-gateway.md`: a gateway-shutdown run ends as failed with `hermes_gateway_run_failed`.
  - A9 `adapters/paperclip-runner.md`: whether the reporting agent is the assignee is checked when the run finishes, not when it reports.
  - A10 `api/connection-intents.md`: only a `git` error naming another host doesn't count.
  - A11 `api/tool-gateway.md`: an uninstalled plugin connection is denied before policies and grants are read.
  - A12–A14 `administration/settings.md`, `experimental/connections-apps.md`, `experimental/overview.md`: with Chat connectors off, Slack tools on a bound task and Slack search are refused and board comments are mirrored only when they wake the agent.
  - A15 `org/agent-adapters.md`: Claude Code on a Mac reached over SSH stays on Legacy.
  - A16 `adapters/sandbox-providers.md`: only validation fails with the snapshot/default text; at creation a snapshot drops the resource fields, and with neither image nor snapshot creation fails with the default-only text.
  - A17, A18 `connectors/slack.md` (cut): the Bot-versus-User scope cause for *"The provider rejected the requested permissions."*; the message is now tied only to Slack rejecting the requested scopes.
  - A19 `connectors/slack.md` (cut): the internal-or-marketplace app requirement.

## Applied in earlier runs (unreleased)
- `10cd186a..85ad16b4` (#216): agent Retry grant, Updated filter, Needs you filters, agent-to-agent chats, Runner blocker hand-off, review bots and AWS out of Experimental, GitHub sign-in failure requests, Slack user OAuth, Google access ends, secret name guardrails, artifact comment reactions, Daytona 20 GiB disk, Hermes gateway recovery.
- `28aa32e7..10cd186a` (#215): `agent clear-error`, blank `taskKey` rejected, one answer per question up to 64, document update returns the body, plugin SDK resume result, grouped usage-limit cards and Waiting/History views, per-account usage holds, routine `X-Hub-Signature-256`, Coordinator project pins, agent version restore keeps icon and appearance.
- `cb4129a9..28aa32e7` (#212): API key check reasons, sign-in end messages, harness-incompatible AI accounts, typed auth failures, onboarding without browser sign-in, Cloud-only Google sign-in, managed sign-in when Cloud is unreachable, cancelled first sign-in, live AWS setup progress, gateway session identity, readable connector actions, plan review card, Cloud sidebar Slack button, storage `503`.
- `7671e0cf..cb4129a9` (#211): Runner public URL, CA bundle and remote Codex variables, `DATABASE_APPLICATION_NAME` scope.
- `1b1861c2..7671e0cf` (#210): personal Areas & Responsibilities dashboards, activity `agentId` validation, no failure notice when an agent hands its blocker to a person, native OpenCode on Apple Silicon Macs over SSH.
- `fe0c4aa9..1b1861c2` (#209): Cloud harness choices, task notifications say what changed, plugin Runner credentials, Access Profiles summary route, managed sign-in rate limit.
- `70a43513..fe0c4aa9` (#205): guided AWS role setup, GitHub Copilot connector, agents working on responsibilities, personal task archiving, recovery-held Blocked tasks, GitHub merge checks with the run's identity, plugin SDK restart of released tasks.
- `ca34aca7..70a43513` (#204): Areas & Responsibilities dashboard, onboarding starts in chat, redesigned routine page, sidebar Recents and pins, AWS connector, Google managed sign-in scopes, plugin connectors, assistant connections graduate, merged PR deliverables, usage-limit countdown, Fable 5.2 / GPT-6.2, Cloud analytics.
- `27866014..ca34aca7` (#202): link status loading, DB session names, chat webhook allowlist, person-tier task trees, Coordinator Inbox badge, subtask fold arrow.
- `68f641ba..27866014` (#201): sidebar subtasks, issue summaries API, saved files permanently lost, GitHub review task completion, made-up-host links, first-turn messages, dedicated DB connections kept, instance settings cache, cloud owners' `isInstanceAdmin`, OpenCode control tokens.
- `ff971149..68f641ba` (#189): DB connection cap, prepared-statement recovery, server metrics, work-signal debug logging, `retriedBy`, plugin SDK launch digests, Runner loop guard, Tailscale connector, MCP machine sign-in and app questions, queued and waiting work, Retry and continuations, automatic-work pause.
- `f3000544..ff971149` (#188): Secrets redesign, MCP Apps and Circleback, connected-app skills, gateway token actions, protected environment variables, agents don't share local trust, assigned-work report, Claude Code on ACP version check, systemd variables, debug guide section 25.
- `bc453342..f3000544` (#187): inbox routing and decision owners, chat time zone, Sentry user auth token, Slack at-mention, sign-in computer picked automatically, agent page and org chart refresh, authenticated webhook triggers for agents, unpriced usage, plugin SDK `onWorkspacePrepare`, debug guide section 24, project environment reconcile.
- `37808f2a..bc453342` (#184): gateway token reveal, project environments, pull request previews, task chat, plugin SDK, warm sandboxes, debug guide, privacy, Cases, fewer subtasks.
- `3963d385..37808f2a` (#181, #182): agent interaction permissions, agent grants, roster filters, sign-in computers, Retry says why, failure causes, model rejections, workspace storage waits, Codex/OpenCode legacy runner and plugin environments.
- `2aac7d29..3963d385` (#180): confirm a held resource's server stopped, stalled children and blockers wake the parent, lost-wake backstop, CEO hiring denial, board-only budgets and denials, environment delete, GitHub default owner, skills `update-diff`.

## Cut in review
- `connectors/slack.md`: "Slack MCP also needs that app to be an internal or marketplace-published app" — traced to `packages/shared/src/app-definitions/slack.json:66`, no code states or checks it (audit A19).
- `connectors/reauthorize-and-disconnect.md`: "Each field carries the key's name from the app's setup or from the stored credential, or there is a single box reading **Paste your new key**" — traced to `ui/src/pages/apps/app-detail/AdvancedPanel.tsx:302`, labels differ (**App key**, **MCP server URL**); cut in the closing check.
- `connectors/verify-and-troubleshoot.md`: *"That key didn't check out"* "means the value was rejected by the provider, not mistyped into the wrong field" — traced to `ui/src/pages/apps/app-detail/AdvancedPanel.tsx:338`, the fallback text can't tell the two apart; cut in the closing check.

## Deferred
- **Cloud starter inference, trial-exhausted modal** (#22966): carried from the last run, not taken up this run. `OnboardingWizard.tsx` and `Layout.tsx` changed again after the earlier pin.
- **Google access ending and retention** from earlier windows (#22836, #22842, #22669): carried, not taken up this run.

## Not documented this run
- **Recovery sweep windows** (#23051, #23059, #23063): a task blocked by a setup failure before provider work (chat tasks included) stays eligible for automatic continuation for 7 days instead of 24 hours (`server/src/services/recovery/stranded-hold-continuation.ts`). No page describes the sweep's eligibility windows, and the notices the reader sees are unchanged.
- **Runner and native-runtime internals:** #23050 (OpenCode launch inputs for a replaced session), #23049 (external chat waits kept across finalization retries), #22615 (skill package transfer deadlines).
- **CI:** #23043, #23044.

## Open questions
- **How a run page shows the macOS OpenCode SSH runtime errors** (`runner_remote_artifact_unavailable`, `runner_remote_artifact_platform_mismatch`, `server/src/services/native-runtime/remote-opencode-runtime.ts`). `paperclip-runner.md` quotes the server text; the rendered copy wasn't traced. (2026-11-24)
- **Area dialogs still say "everyone in the company".** The Rename and Archive area dialogs (`ui/src/components/responsibilities/AreaDialogs.tsx:158`, `:216`) kept their company-wide copy though areas are per person since #22513; still so at `635ed5a3`. `experimental/responsibilities.md` quotes them and explains; revisit when the parent changes the copy. (2026-11-24)
- **Antigravity sessions saved by an earlier release.** `server/src/services/native-runtime/antigravity-release.ts` rejects them with *"Google Antigravity session state was saved by an earlier release"*; how that reaches the user wasn't traced, so `paperclip-runner.md` doesn't mention it. (2026-11-29)
- **Where a connection's activity shows on the new connection page.** `first-connector.md` step 6 says "The connector's activity shows the calls the agent made"; the view wasn't traced after #23029. (2026-11-29)
- needs decision: **Assistant connections page location.** The feature graduated, but the page still lives at `experimental/assistant-connections.md`. Moving it needs a page move and a redirect: decide whether to move it out of Experimental. (2026-11-20)
- needs decision: **Docs section name "Connectors" vs the product's "Plugins".** The sidebar item, page title and breadcrumbs read **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`); the docs keep "Connectors" as the section name and describe the UI label. Decide whether to rename the docs section. (2026-11-29)

## Follow-ups
- `api/agents.md` doesn't list `POST /api/agents/{agentId}/clear-error` (#19382 added `paperclipai agent clear-error`, now on `cli/agent.md`; route at `server/src/routes/agents.ts:6093`). (2026-11-27)
- `plugins/sdk.md`: the restart-recovery paragraph next to `resumeIdentityVersion` (recorded build, unchanged process configuration, saved warm checkpoint, session not moving) wasn't re-checked after #22442 changed the relaunch path (`server/src/services/native-runtime/plugin-runner-task.ts:242`). (2026-11-27)
- `connectors/verify-and-troubleshoot.md:106`: on the Connectors redirect path the GitHub OAuth message is *"GitHub access is required. Install Paperclip and grant at least one repository, then try again."*; the table quotes only the connection-request wording (`ui/src/features/connections/oauthFailureMessages.ts:75`). (2026-11-28)
- `adapters/paperclip-runner.md:157`: "New Codex, Claude, OpenCode, and Pi agents also use the Runner by default" leaves out Grok Build (`server/src/services/agent-runner-selection.ts:288`). (2026-11-28)
- `api/routines.md` has no description-annotation section; the routine comment reaction routes (`PUT`/`DELETE /api/routines/{id}/description/annotations/{threadId}/comments/{commentId}/reactions/{reaction}`, `server/src/routes/routines.ts`) aren't documented. (2026-11-28)
- rewrite: **the connector setup guides for the Plugins label.** About 110 pages still tell readers to open **Connectors** in the sidebar, including `connectors/github-copilot.md:10,26` and `experimental/connections-apps.md:18`; the item reads **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`), and tiles start setup from **+** rather than a labelled card. (2026-11-29)
- `connectors/verify-and-troubleshoot.md:69`: "Select **Reconnect** and sign in again" doesn't fit a single-sign-in connection whose access ended; it goes back to draft and its row offers **Finish setup** (`server/src/services/tool-access/oauth/connection-refresh.ts:73`). (2026-11-29)
- `adapters/overview.md:84`: Grok Build is listed among providers exempt from `enableNativeRunner`, but only creation is exempt; a Runner Grok agent's runs are refused with `paperclip_runner_rollout_disabled` while the switch is off (`server/src/services/native-runtime/runtime-mode.ts:134`). (2026-11-29)

## Tooling
- gap: `check-drift` doesn't compare embedded `skill-source` blocks with the catalog. Worth adding a class.
