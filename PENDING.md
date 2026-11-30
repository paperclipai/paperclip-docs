# Pending — nightly sync

- **Window:** `635ed5a3..9c1fd246`, 12 commits, pinned at `9c1fd246` (2026-11-28T07:06:27+00:00), 48h quarantine. Base release `v2026.1117.0`.
- **Merge of `main`:** nothing to merge.
- **Review:** round 1 (4 reviewers, 186 verdicts): 5 OVERSTATED. Round 2 (5 reviewers, 197 verdicts): 3 WRONG, 3 OVERSTATED. Round 3 (2 reviewers, 18 verdicts): 2 OVERSTATED. 186 of 186 statements confirmed by two reviewers; 0 findings settled from the code; 13 findings changed the page; 1 section cut.
- **Drift:** 0 (`source: snapshot`, no warnings).

## Applied this run (`635ed5a3..9c1fd246`)
- **A superseded automatic GitHub review finishes** (#23064): a review is also superseded when the PR is merged or closed; the refusal tells the agent not to block the task or ask for a review, and to leave the task open only for a queued newer review, otherwise finish it: `connectors/understanding-github-review-bots.md`.
- **GitHub request comments link the latest response or wait for a continuation** (#23111, #23117): an unanswered request's comment links the agent's later response on the same PR or issue, and waits up to 30 minutes for an automatic continuation of a stopped run: `connectors/understanding-github-review-bots.md`.
- **Speko outbound messages, phone transcripts, optional setup test** (#23052): **Skip test & finish** on the setup test step, the agent's opening message on a callback, transcripts saved on the call's task as **Outbound phone call transcript** / **Phone conversation transcript**, and the phone-calling caveat dropped from the warning: `connectors/speko.md`.
- **Corrections outside the window:** `api/agents.md`: new **Clear an Agent's Error** section for `POST /api/agents/{agentId}/clear-error` (`server/src/routes/agents.ts:6093`). `plugins/sdk.md`: the restart relaunch also needs the new run not to ask to refresh the agent's tools (`server/src/services/native-runtime/native-session-executor.ts:12678`). `verify-and-troubleshoot.md`: the GitHub OAuth row also quotes *"GitHub access is required. Install Paperclip and grant at least one repository, then try again."* (`ui/src/features/connections/oauthFailureMessages.ts:75`). Google connector pages: the other mentions of **Connect with Paperclip** as a Google option now say Paperclip-managed sign-in; `connectors.md` no longer lists a managed method for Google Chat, People and Workspace Search (`server/src/services/paperclip-cloud-connector.ts:845`). `gmail-setup.md`: **Plugins** in the sidebar. `blocked-inbox.md`: a blocked card is a problem card, not a decision; no "why now" line; a comment doesn't wake the agent while a workspace repair is pending; the board hand-off doesn't apply in review runs or chat conversations; "It still goes to the same person" dropped (`server/src/services/attention.ts:1546`, `server/src/services/native-runtime/status-arbiter.ts:711-737`). `debug-stuck-heartbeat.md`: "The notice itself only explains the failure" dropped. `rotate-provider-api-key.md`: two more **Company Settings → Secrets** now **Settings → Secrets**.
- **Audit corrections (audit of #210):** 6 findings: 6 corrected, 0 cut, 0 already settled, 0 not applied.
  - A1 `blocked-inbox.md`: no **Unblock** / **Reassign** buttons on the attention item; both sentences removed.
  - A2 `rotate-provider-api-key.md`: **Settings → Secrets**.
  - A3 `api/responsibilities.md`: `200` only for an area that isn't archived.
  - A4 `api/responsibilities.md`: "can only report readings and status" now "can still report readings and status".
  - A5 `adapters/overview.md`: Grok Build no longer listed as exempt from `enableNativeRunner`.
  - A6 `api/responsibilities.md`: the "each viewer fetches their own data again" claim dropped; subscribers get `activity.logged` with `responsibility.dashboard_changed`.
- **Audit corrections (audit of #211):** 1 finding: 1 corrected. A1 `deploy/environment-variables.md`: `paperclip` is the default for pools created through Paperclip's database client without a name of their own.
- **Audit corrections (audit of #212):** 29 findings: 27 corrected, 2 cut, 0 already settled, 0 not applied.
  - A1, A2, A18, A27 `verify-and-troubleshoot.md`, `connectors.md`: the enrollment banner is on an unmounted page; on an instance that isn't enrolled, setup opens a **Connect with Paperclip** step; managed sign-in works only once enrolled.
  - A3, A4 `verify-and-troubleshoot.md` (cut): the two banner-message rows.
  - A5–A17 Gmail, Calendar, Docs, Drive, Slides and Google setup pages: **Connect with Paperclip** as a Google option replaced by Paperclip-managed sign-in; `gmail.md` no longer names the **Use your own Google OAuth app** link for states where it isn't shown.
  - A19, A22, A23, A25 `anthropic.md`, `openai.md`, `openrouter.md`, `xai.md`: paste the key again before **Connect**.
  - A20 `google-setup.md`: signing in to Google from a built-in connector needs this page (Sheets' robot account doesn't).
  - A21 `google-workspace.md`: **Cancel** at the top of the screen backs out; the removal claim dropped.
  - A24 `verify-and-troubleshoot.md`: corrected in round 1 and 2, then the section was cut in round 3 (see Cut in review).
  - A26 `api/tool-gateway.md`: `human_review_required` is for a board caller with no user ID.
  - A28 `debug-stuck-heartbeat.md`: the wait is at most 24 hours.
  - A29 `administration/settings.md`: the Slack button on Paperclip Cloud, without the claim about when Cloud sends it.

## Applied in earlier runs (unreleased)
- `85ad16b4..635ed5a3` (#217): Copilot and Antigravity Harness choices, Antigravity out of preview, Plugins marketplace and connection page tabs.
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
- `connectors/verify-and-troubleshoot.md`: the "You cancelled a sign-in partway" section ("If you select **Cancel** on the sign-in waiting screen … Paperclip removes the new connection …") — traced to `ui/src/features/connections/ConnectionSetupFlow.tsx:848-871`; each round found another setup screen whose Cancel keeps the draft (Advanced setup, gateway setups).
- `connectors/gmail.md`: "To change groups later, create a second connection with the group you want and remove the old one" — no code found for it (author).

## Deferred
- **Sign-in action on the primary footer button** (#23112): `AdapterLoginChrome.tsx` and `OnboardingWizard.tsx` changed again after the pin. Check next run.
- **Cloud starter inference, trial-exhausted modal** (#22966): carried; `OnboardingWizard.tsx` and `Layout.tsx` changed again after the pin.
- **Google access ending and retention** from earlier windows (#22836, #22842, #22669): carried, not taken up this run.

## Not documented this run
- **Mobile layout polish** (#23045, #23046, #23047, #23048): mobile contextual navigation, wrapping toolbars, scrollable tables, settings tabs on mobile. No page describes mobile layouts; labels are unchanged.
- **Personal secret used as a connection's sign-in** (#23139): deleting or disabling a user-scoped secret value or definition that a live connection signs in with is refused `409` `secret_used_by_connection` (`server/src/services/secrets.ts:3578`). No page documents the user-secret routes or deleting a personal value.
- **Voice transport left out of the tool health sweep, Speko skill text** (#23116): internal and agent instructions.
- **Full-disk read-only inventory Git reads under the sandbox storage guard** (#23095): internal.

## Answered this run
- **How a run page shows the macOS OpenCode SSH runtime errors:** the run page renders the server's message as written, followed by `(native_session_interrupted)` (`server/src/services/native-runtime/native-session-executor.ts:13608`, `ui/src/pages/AgentDetail.tsx:3363`). `paperclip-runner.md` is right. No page change.
- **Area dialogs still say "everyone in the company":** still so at `9c1fd246` (`ui/src/components/responsibilities/AreaDialogs.tsx:157-158,215-216`); `experimental/responsibilities.md` quotes and explains them correctly. No page change.

## Open questions
- **Antigravity sessions saved by an earlier release.** `server/src/services/native-runtime/antigravity-release.ts` rejects them with *"Google Antigravity session state was saved by an earlier release"*; how that reaches the user wasn't traced, so `paperclip-runner.md` doesn't mention it. (2026-11-29)
- **Where a connection's activity shows on the new connection page.** `first-connector.md` step 6 says "The connector's activity shows the calls the agent made"; the view wasn't traced after #23029. (2026-11-29)
- needs decision: **Assistant connections page location.** The feature graduated, but the page still lives at `experimental/assistant-connections.md`. Moving it needs a page move and a redirect: decide whether to move it out of Experimental. (2026-11-20)
- needs decision: **Docs section name "Connectors" vs the product's "Plugins".** The sidebar item, page title and breadcrumbs read **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`); the docs keep "Connectors" as the section name and describe the UI label. Decide whether to rename the docs section. (2026-11-29)

## Follow-ups
- `adapters/paperclip-runner.md:157`: "New Codex, Claude, OpenCode, and Pi agents also use the Runner by default" leaves out Grok Build (`server/src/services/agent-runner-selection.ts:288`). (2026-11-28)
- `api/routines.md` has no description-annotation section; the routine comment reaction routes (`PUT`/`DELETE /api/routines/{id}/description/annotations/{threadId}/comments/{commentId}/reactions/{reaction}`, `server/src/routes/routines.ts`) aren't documented. (2026-11-28)
- rewrite: **the connector setup guides for the Plugins label.** About 110 pages still tell readers to open **Connectors** in the sidebar, including `connectors/github-copilot.md:10,26`, `experimental/connections-apps.md:18`, `connectors/google-setup.md:13` and `how-to/debug-stuck-heartbeat.md:115` (**Review AI account** opens `/apps`, `ui/src/components/ExecutionBlockerNotice.tsx:73`); the item reads **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`), and tiles start setup from **+** rather than a labelled card. (2026-11-29)
- `connectors/verify-and-troubleshoot.md:69`: "Select **Reconnect** and sign in again" doesn't fit a single-sign-in connection whose access ended; it goes back to draft and its row offers **Finish setup** (`server/src/services/tool-access/oauth/connection-refresh.ts:73`). (2026-11-29)
- Google pages still name the managed method **Connect with Paperclip**, a label no Google setup screen renders (the managed method is preselected; the switch is the *Use your own Google OAuth app* / *Use Paperclip instead* link, `ui/src/features/connections/ConnectionSetupFlow.tsx:3743-3764`): `connectors/gmail-setup.md:25,49`, `google-calendar.md:32`, `google-docs.md:30`, `google-slides.md:29`. Each sits next to older scope-history sentences that need their own check. (2026-11-30)
- `connectors/google-chat.md`, `google-people.md`, `google-workspace-search.md`: on an enrolled instance setup may open the *<name> sign-in is unavailable* screen first, with *Use your own <name> OAuth app* (`ui/src/features/connections/ConnectionSetupFlow.tsx:2437-2443`); check those pages' setup steps. (2026-11-30)
- rewrite: `connectors/verify-and-troubleshoot.md`: "You cancelled a sign-in partway" was cut in review after a finding in every round; which Cancel removes a first-sign-in draft depends on the setup screen (removed only from `ConnectionSetupFlow`'s waiting screens and only for a tracked draft, `ui/src/features/connections/ConnectionSetupFlow.tsx:848-871`; kept from Advanced setup, `ui/src/pages/tools/PasteConfigTab.tsx:289`, and from gateway setups, `ui/src/features/connections/remote-mcp/RemoteMcpProductionSetup.tsx:306`). Write it fresh from the code. (2026-11-30)

## Tooling
- gap: `check-drift` doesn't compare embedded `skill-source` blocks with the catalog. Worth adding a class.
