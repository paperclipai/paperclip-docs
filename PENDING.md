# Pending — nightly sync

- **Window:** `9c1fd246..629281b1`, 4 commits, pinned at `629281b1` (2026-11-28T14:06:21+00:00), 48h quarantine. Base release `v2026.1117.0`.
- **Merge of `main`:** nothing to merge.
- **Review:** round 1 (3 reviewers, 128 verdicts): 4 OVERSTATED. Round 2 (4 reviewers, 130 verdicts): no findings. 128 of 128 statements confirmed by two reviewers; 2 findings settled from the code; 2 findings changed the page; 0 claims cut in review (4 sentences cut as audit or carried-question corrections, listed under "Cut in review").
- **Drift:** 0 (`source: snapshot`, no warnings).

## Applied this run (`9c1fd246..629281b1`)
- **Routine filter and routine agent avatars on the Responsibilities dashboard** (#23159): the filter button beside **Search your dashboard** opens **Filters** → **Routines** with **Has routines** / **No routines** and **Clear**; each responsibility line shows the avatars of the agents on its routines that aren't archived (up to four, then *+N*); the count line counts what's shown: `experimental/responsibilities.md`.
- **Corrections outside the window:** `experimental/responsibilities.md`: the **+** is on the bar of an area that isn't archived (`ui/src/components/responsibilities/DashboardOutlineV2.tsx:120`); "leaves out status words and numbers" dropped, since a proposals notice also carries a number. `api/routines.md`: new **Description Annotations** section for the seven `/api/routines/{id}/description/annotations…` routes (`server/src/routes/routines.ts:278-485`). `adapters/paperclip-runner.md`: Grok Build added to the agents that use the Runner by default (`server/src/services/agent-runner-selection.ts:73-80`). `first-connector.md`: the "connector's activity" bullet removed; the connection page's Activity tab now redirects to the company feed (`ui/src/pages/apps/AppDetail.tsx:535-537`). `experimental/connections-apps.md`: the sidebar item is **Plugins** (`ui/src/components/Sidebar.tsx:279`).
- **Audit corrections (audit of #217):** 19 findings: 15 corrected, 3 cut, 1 already settled, 0 not applied.
  - A1 `github.md`: a loopback instance without Cloud is shown *"Paperclip Cloud receives GitHub events and securely delivers them to this instance."* with **Connect Paperclip Cloud**.
  - A2, A3 `reauthorize-and-disconnect.md`, `verify-and-troubleshoot.md`: a failed key check shows **That key didn't work** with the error.
  - A4 `connectors.md`: the add button's label isn't named.
  - A5 `connectors.md`: accounts managed by Composio, Arcade, or Executor are excluded from the row description.
  - A6 `reauthorize-and-disconnect.md`: **Settings** and the **⋯** menu described for tool and AI account rows only.
  - A7 `reauthorize-and-disconnect.md`: the row shows the reason; *Sign in again to restore access.* no longer quoted as typical.
  - A8 `reauthorize-and-disconnect.md`: the card shows the recorded reason, the default sentence only when there is none.
  - A9 `reauthorize-and-disconnect.md` (cut): "no separate replace-key control".
  - A10 `review-requests.md`: a request tied to a task question shows a card with **Deny** and **Allow once**.
  - A11 `paperclip-runner.md` (cut): "you can also reach the same setup through **Paperclip Runner** → **ACP agents**".
  - A12 `paperclip-runner.md`: the exact-model refusal is on the new-agent setup screen.
  - A13 `paperclip-runner.md` (cut): the Linux x64 platform message.
  - A14, A16 `administration/settings.md`, `experimental/overview.md`: "tool connectors are unaffected" dropped.
  - A15 `experimental/connections-apps.md`: "the Slack agent tools are unaffected" dropped.
  - A17 `adapters/overview.md`: already settled; the sentence no longer lists Grok Build.
  - A18 `paperclip-runner.md`: "Select **Harness**. For **ACP agents**, select the **ACP agent** too." dropped from step 2.
  - A19 `api/connection-intents.md`: a later command clears the card only when it reaches the same GitHub repository.
- **Audit corrections (audit of #219):** 1 finding: 1 corrected. A1 `deploy/environment-variables.md`: the `DATABASE_APPLICATION_NAME` default names only the server's main pool.

## Applied in earlier runs (unreleased)
- `635ed5a3..9c1fd246` (#219): superseded GitHub reviews finish, GitHub request comments link the latest response, Speko outbound messages and transcripts; audit corrections for #210-#212.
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
- `connectors/reauthorize-and-disconnect.md`: "While the old key still works, the connection page has no separate replace-key control." (audit #217 A9) — traced to `ui/src/components/ai-connections/AiConnectionAccountControls.tsx:54-59`; AI and gateway connections show **Reconnect** whatever their health.
- `adapters/paperclip-runner.md`: "With the switch on, you can also reach the same setup through **Paperclip Runner** → **ACP agents** …" (audit #217 A11) — traced to `ui/src/components/AgentConfigForm.tsx:1286`; the Runner's own lists are hidden after picking **Paperclip Runner**.
- `adapters/paperclip-runner.md`: "On a machine that isn't Linux x64, it reports *"Google Antigravity needs a Linux x64 cloud environment."*" (audit #217 A13) — traced to `server/src/services/antigravity-connection-probe.ts:67-86`; reached only when the provider pack exists.
- `connectors/first-connector.md`: "The connector's activity shows the calls the agent made against this connection." — traced to `ui/src/pages/apps/AppDetail.tsx:535-537`; no connector activity view at the pin.

## Deferred
- **Sign-in action on the primary footer button** (#23112): `AdapterLoginChrome.tsx` and `OnboardingWizard.tsx` changed again after the pin. Check next run.
- **Cloud starter inference, trial-exhausted modal** (#22966): carried; `OnboardingWizard.tsx` and `Layout.tsx` changed again after the pin.
- **Google access ending and retention** from earlier windows (#22836, #22842, #22669): carried, not taken up this run.

## Not documented this run
- **Release-verify CI sharding** (#23156), **containerd image store for merge-group OCI archives** (#23157), **Cloud Readiness test timeouts** (#23160): CI and tests only.

## Answered this run
- **Where a connection's activity shows:** the connection page's Activity tab redirects to the company feed at `/activity?action=tool_` (`ui/src/pages/apps/AppDetail.tsx:535-537`); `first-connector.md` step 6 no longer points at a connector activity view.
- **Grok Build and the default runner:** new Grok Build agents get the Runner by default on supported machines like the others (`server/src/services/agent-runner-selection.ts:73-80`); added to `paperclip-runner.md`.
- **Routine description annotations:** now documented in `api/routines.md`.

## Open questions
- **Antigravity sessions saved by an earlier release.** `server/src/services/native-runtime/antigravity-release.ts` rejects them with *"Google Antigravity session state was saved by an earlier release"* (thrown as `NativeProviderStateIncompatibleError`, `antigravity-release.ts:89`); how that reaches the user still isn't traced, so `paperclip-runner.md` doesn't mention it. (2026-11-29)
- needs decision: **Assistant connections page location.** The feature graduated, but the page still lives at `experimental/assistant-connections.md`. Moving it needs a page move and a redirect: decide whether to move it out of Experimental. (2026-11-20)
- needs decision: **Docs section name "Connectors" vs the product's "Plugins".** The sidebar item, page title and breadcrumbs read **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`); the docs keep "Connectors" as the section name and describe the UI label. Decide whether to rename the docs section. (2026-11-29)

## Follow-ups
- rewrite: **the connector setup guides for the Plugins label.** About 110 pages still tell readers to open **Connectors** in the sidebar, including `connectors/github-copilot.md:10,26`, `connectors/google-setup.md:13` and `how-to/debug-stuck-heartbeat.md:115` (**Review AI account** opens `/apps`, `ui/src/components/ExecutionBlockerNotice.tsx:73`); the item reads **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`), and tiles start setup from **+** rather than a labelled card. (2026-11-29)
- `connectors/verify-and-troubleshoot.md:69`: "Select **Reconnect** and sign in again" doesn't fit a single-sign-in connection whose access ended; it goes back to draft and its row offers **Finish setup** (`server/src/services/tool-access/oauth/connection-refresh.ts:73`). (2026-11-29)
- Google pages still name the managed method **Connect with Paperclip**, a label no Google setup screen renders (the managed method is preselected; the switch is the *Use your own Google OAuth app* / *Use Paperclip instead* link, `ui/src/features/connections/ConnectionSetupFlow.tsx:3743-3764`): `connectors/gmail-setup.md:25,49`, `google-calendar.md:32`, `google-docs.md:30`, `google-slides.md:29`. Each sits next to older scope-history sentences that need their own check. (2026-11-30)
- `connectors/google-chat.md`, `google-people.md`, `google-workspace-search.md`: on an enrolled instance setup may open the *<name> sign-in is unavailable* screen first, with *Use your own <name> OAuth app* (`ui/src/features/connections/ConnectionSetupFlow.tsx:2437-2443`); check those pages' setup steps. (2026-11-30)
- rewrite: `connectors/verify-and-troubleshoot.md`: "You cancelled a sign-in partway" was cut in review after a finding in every round; which Cancel removes a first-sign-in draft depends on the setup screen (removed only from `ConnectionSetupFlow`'s waiting screens and only for a tracked draft, `ui/src/features/connections/ConnectionSetupFlow.tsx:848-871`; kept from Advanced setup, `ui/src/pages/tools/PasteConfigTab.tsx:289`, and from gateway setups, `ui/src/features/connections/remote-mcp/RemoteMcpProductionSetup.tsx:306`). Write it fresh from the code. (2026-11-30)

- rewrite: `adapters/paperclip-runner.md` → "Configure an agent" steps 1–2: picking **Paperclip Runner** in the agent form saves a Codex, OpenCode, or ACP Claude/Pi/Grok profile and hides the Runner's own **Harness** and **ACP agent** lists (`ui/src/components/AgentConfigForm.tsx:1286`); they render only for agents whose saved provider has no harness profile, such as Cursor or Kimi Code on ACP (`ui/src/adapters/codex-local/config-fields.tsx:240,354`). Write the steps fresh from the form. (2026-12-01)
- `connectors.md` "A plugin's page": with a connector's setup turned off, an account row whose setup isn't finished has no button, so "then one button" is slightly broad (`ui/src/pages/apps/Browse.tsx:1720-1733`). (2026-12-01)
- `administration/settings.md`, `experimental/connections-apps.md`, `experimental/overview.md`: turning **Chat connectors** off also refuses Speko voice connections with *"Voice connections are disabled"* (`server/src/services/voice/voice-inbound-service.ts:51`); not listed. (2026-12-01)
- `api/routines.md` Description Annotations: the optional `issueCommentId` field and the re-anchoring of open threads when the description changes (`routine.document_annotation_remapped`) aren't covered. (2026-12-01)

## Tooling
- gap: `check-drift` doesn't compare embedded `skill-source` blocks with the catalog. Worth adding a class.
