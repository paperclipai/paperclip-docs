# Pending — nightly sync

- **Window:** `24e095c1..ca210758`, 30 commits, pinned at `ca210758` (2026-12-04T02:12:34-06:00), 48h quarantine. Base release `v2026.1202.0`.
- **Merge of `main`:** nothing to merge.
- **Review:** round 1 (1 reviewer, 12 verdicts): no findings. Round 2 (1 reviewer, 12 verdicts): 1 OVERSTATED, 1 COPIED, both changed on the page. Round 3 (2 reviewers, 4 verdicts): no findings. Round 4 (2 reviewers, 2 verdicts, the carried Google Chat fix): no findings. 13 of 13 statements confirmed by two reviewers; 0 findings settled from the code; 0 claims cut.
- **Drift:** 0 (`source: snapshot`).

## Applied this run (`24e095c1..ca210758`)
- **Title changes no longer pop up a task notification** (#23674): `guides/day-to-day/issues.md` → "Live task notifications" drops *changed the title* from the examples and from the fields that trigger a notification.
- **No toast after archiving a task** (#23697): the **Task archived** notice with **Undo** is gone from `guides/day-to-day/issues.md` → "Archive" and `experimental/coordinator-workspace.md`.
- **Task-level attachments** (#23688): `reference/api/issues.md` → "Upload Attachment" documents the optional `issueLevel` metadata field.
- **Corrections outside the window:** `experimental/coordinator-workspace.md`: **Archived** lists the tasks you currently have archived, not everything you ever archived (`server/src/services/issues.ts:3161-3191`, review round 2). `connectors/google-chat.md`: the **Read only** group requests `chat.spaces.readonly` and `chat.messages.readonly`, not the memberships and read-state scopes (`packages/shared/src/google-workspace-connectors.ts:104`, carried follow-up).

## Applied in earlier runs (unreleased)
- `bc98abda..24e095c1` (#225): headless board CLI and API, structured task fields, run startup stage, Coordinator workspace defaults, background GitHub authorization, shared dedicated GitHub accounts, analytics consent banner removed, plugin SDK, adapters, SDK environment variables.
- `629281b1..bc98abda` (#222): onboarding subscription sign-in card on **Connect a model**; Google connector reconnect wording; **Finish setup** for connections back in unfinished setup; Google Chat/People/Workspace Search unavailable-sign-in step.
- `9c1fd246..629281b1` (#220): Responsibilities routine filter and avatars, routine description annotations API, audit corrections for #217 and #219.
- `635ed5a3..9c1fd246` (#219): superseded GitHub reviews finish, GitHub request comments link the latest response, Speko outbound messages and transcripts; audit corrections for #210-#212.
- `85ad16b4..635ed5a3` (#217): Copilot and Antigravity Harness choices, Antigravity out of preview, Plugins marketplace and connection page tabs.
- `10cd186a..85ad16b4` (#216): agent Retry grant, Updated filter, Needs you filters, agent-to-agent chats, Runner blocker hand-off, review bots and AWS out of Experimental, GitHub sign-in failure requests, Slack user OAuth, Google access ends, secret name guardrails, artifact comment reactions, Daytona 20 GiB disk, Hermes gateway recovery.
- `28aa32e7..10cd186a` (#215): `agent clear-error`, blank `taskKey` rejected, one answer per question up to 64, document update returns the body, plugin SDK resume result, grouped usage-limit cards and Waiting/History views, per-account usage holds, routine `X-Hub-Signature-256`, Coordinator project pins, agent version restore keeps icon and appearance.
- `cb4129a9..28aa32e7` (#212): API key check reasons, sign-in end messages, harness-incompatible AI accounts, typed auth failures, onboarding without browser sign-in, Cloud-only Google sign-in, managed sign-in when Cloud is unreachable, cancelled first sign-in, live AWS setup progress, gateway session identity, readable connector actions, plan review card, Cloud sidebar Slack button, storage `503`.
- `7671e0cf..cb4129a9` (#211): Runner public URL, CA bundle and remote Codex variables, `DATABASE_APPLICATION_NAME` scope.
- `1b1861c2..7671e0cf` (#210): personal Areas & Responsibilities dashboards, activity `agentId` validation, no failure notice when an agent hands its blocker to a person, native OpenCode on Apple Silicon Macs over SSH.
- `fe0c4aa9..1b1861c2` (#209): Cloud harness choices, task notifications say what changed, plugin Runner credentials, Access Profiles summary route, managed sign-in rate limit.
- `70a43513..fe0c4aa9` (#205): guided AWS role setup, GitHub Copilot connector, agents working on responsibilities, personal task archiving, recovery-held Blocked tasks, GitHub merge checks with the run's identity, plugin SDK restart of released tasks.

## Deferred
- **Connect account dialog** (#23361, #23474, #23480, #23551, #23576, #23598, #23600, #23602, #23435, #23530, #23350): provider chooser, credential chips, agent profile access chips, Restart sign-in. `fd8ad7d5` (#23836, after the pin) removes the environment selector from AI connection setup, and #23846 reworks the connection setup flow again. Check `ui/src/components/ai-connections/*` and `AdapterLoginChrome.tsx` next run.
- **Onboarding and Cloud starter trial** (#23401, #23334, #23326, #23563, #23552, #23556, #23555, #23315, #23312, #23383, #23379, #23440, #23308, #23574, #23403, #23427, #23559, #23571; carried: #22966 trial-exhausted modal, the sign-in card after `bc98abda`): `OnboardingWizard.tsx`, `ai-connections` and the cloud-trial services keep changing after the pin (#23836, #23387, #23633, #23616). Check `your-first-company.md` → "Connecting a model in the wizard" next run.
- **Remote workspace failures and retired remote workspaces** (#23582, #23586, #23655): `dfb3f5ca` (#23912, after the pin) gives the unsaved prior workspace allocation conflict a stable code in `server/src/services/remote-workspaces.ts`, and #23770 reworks `heartbeat/workspace-preparation.ts` again. Check both next run.
- **Google access ending and retention** from earlier windows (#22836, #22842, #22669): carried, not taken up this run.
- **Tasks from manual routine runs in Recents** (#23675): #23706 (after the pin) moves sidebar Recents to the server, and #23404 changes how Recents sorts; `ui/src/lib/recent-tasks.ts` and `useRecentTasks.ts` are reworked. `experimental/coordinator-workspace.md:59` still says routine work in your name doesn't add a task; check next run.
- **Agent names linked in the chat sidebar** (#23650): #23882 (after the pin) reworks the same links in `AgentConversationSidebar.tsx` and `AgentConversationsSidebar.tsx`.

## Not documented this run
- **Reports to picker sorted alphabetically** (#23689): no page describes the picker's order.
- **Chat side drawer opens on the chat's task list** (#23702) and **task status caret fades unless hovered** (#23402): UI polish no page carries.
- **Low-trust GitHub checkout during workspace preparation** (#23656): a run-scoped credential path inside workspace preparation; no page describes how low-trust workspaces get their checkout credentials.
- **Runner and native-runtime internals**: startup timeouts queued again (#23636), stopped-run sessions kept (#23543), saved sessions resumed whatever the task status (#23533), command journal room (#23700), Antigravity MCP schema compaction (#23620, #23645), unused plugin task source recovery removed (#23590), prepared agent setup kept (#23669), environment skills imported at draft creation (#23672), native saved-skill reads attributed (#23611).
- **Cloud trial internals** (#23616 HMAC proxy tokens, #23633 no OpenRouter repair card on starter-trial auth failures): the Cloud starter trial is deferred (above).
- **Download filename encoding** (#23683, #22892): headers only; no page covers response filenames.
- **Telemetry** (#23613 chunk-load reports).
- **Tests and parent release notes** (#23719, #23685, #23678, #23673, #23580).

## Answered this run
- `api/routines.md` Description Annotations, the `issueCommentId` half: the create-thread and add-comment schemas accept it (`packages/shared/src/validators/document-annotation.ts:53,58`), but routine annotations always store `issueCommentId: null` (`server/src/services/document-annotations.ts:684`), so there is nothing for a routine caller to use. No page change; the remap half stays under Follow-ups.

## Open questions
- **Headless fields on the ordinary issue routes.** `POST /api/issues/{id}/comments` and `PATCH /api/issues/{id}` accept headless body fields (labels, blocks, schema, `after`, `internal`, `idempotencyKey`, `for`, `resultSchema`) and the `X-Paperclip-Actor-Profile` header through interceptors in `server/src/routes/headless-channels-schemas.ts`; their trigger conditions weren't traced, so `api/issues.md` doesn't describe them. (2026-12-05)
- **Upstream MCP / OAuth failure codes** (#23295): `packages/shared/src/upstream-failure-codes.ts` lists them and `ui/src/features/connections/oauthFailureMessages.ts` maps them to copy, but which routes return each code, and which setup screens render the copy, weren't traced (the setup flow is shared with the deferred Connect account work). (2026-12-05)
- **Refresh models for Claude Code on Cloud** (#23544): the button hides for static Claude catalogs; the visibility condition in `ui/src/components/AgentConfigForm.tsx` has several parts and no page describes the button yet. (2026-12-05)
- **`paperclipai/sdk` package export** (`cli/package.json` exports `./sdk`): not documented anywhere; decide where SDK usage belongs before writing it. (2026-12-05)
- needs decision: **Assistant connections page location.** The feature graduated, but the page still lives at `experimental/assistant-connections.md`. Moving it needs a page move and a redirect: decide whether to move it out of Experimental. (2026-11-20)
- needs decision: **Docs section name "Connectors" vs the product's "Plugins".** The sidebar item, page title and breadcrumbs read **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`); the docs keep "Connectors" as the section name and describe the UI label. Decide whether to rename the docs section. (2026-11-29)

## Follow-ups
- rewrite: **the connector setup guides for the Plugins label.** About 110 pages still tell readers to open **Connectors** in the sidebar, including `connectors/github-copilot.md:10,26`, `connectors/google-setup.md:13` and `how-to/debug-stuck-heartbeat.md:115` (**Review AI account** opens `/apps`, `ui/src/components/ExecutionBlockerNotice.tsx:73`); the item reads **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`), and tiles start setup from **+** rather than a labelled card. Step 1 of `google-calendar.md`, `google-docs.md`, `google-slides.md`, `google-sheets.md`, `google-chat.md`, `google-people.md` and `google-workspace-search.md`, and the custom-gateway paragraph of `getting-started/your-first-company.md` ("the same form you'd use from **Connectors**"), are among them. (2026-11-29)
- rewrite: `connectors/verify-and-troubleshoot.md`: "You cancelled a sign-in partway" was cut in review after a finding in every round; which Cancel removes a first-sign-in draft depends on the setup screen (removed only from `ConnectionSetupFlow`'s waiting screens and only for a tracked draft, `ui/src/features/connections/ConnectionSetupFlow.tsx:848-871`; kept from Advanced setup, `ui/src/pages/tools/PasteConfigTab.tsx:289`, and from gateway setups, `ui/src/features/connections/remote-mcp/RemoteMcpProductionSetup.tsx:306`). Write it fresh from the code. (2026-11-30)
- `api/routines.md` Description Annotations: the re-anchoring of open threads when the description changes (`routine.document_annotation_remapped`) isn't covered. (2026-12-01)
- rewrite: `api/headless-board.md` → "Who can call these routes": the **Board user** row was cut in review round 4. Board users other than instance admins and the local trusted board need company access and an active membership (`server/src/services/headless-common.ts:364-376`), but instance admins still need company access on `agents/connect` and `agent-identity-policy` (`server/src/services/headless-identity.ts:319,524`), and company-path routes answer `403` while single-task routes answer `404`. Write the row fresh from the code. (2026-12-05)
- `reference/plugins/sdk.md:267` (and the `ctx.approvals`, `ctx.execution`, `ctx.loginPty`, `ctx.duplexChannel` rows): "is not currently re-exported as a name" is true only for the package root; `@paperclipai/plugin-sdk/types` is a published subpath (`packages/plugins/sdk/package.json:25-28`). (2026-12-05)
- `adapters/paperclip-runner.md:158` step 2: the first sentence doesn't name Cursor Cloud, whose Runner agents also hide the Runner's own **Harness** list. (2026-12-05)
- `adapters/paperclip-runner.md:377` and `adapters/overview.md:84`: the Antigravity host lists omit macOS x64, which `packages/paperclip-runner/antigravity-distributions.json:32-41` now pins; check Runner launch support before adding. (2026-12-05)
- `cli/runtime.md`: `paperclipai runtime setup antigravity-cli` (`cli/src/commands/runtime.ts:95-133`) isn't described beyond its mention; how it is enabled wasn't traced. (2026-12-05)
- `hosted-beta.md:88`: says recordings hide documents; at the pin task descriptions and document bodies show in replays when the company holds no Google or Slack data and `replayWorkContentEnabled` is on (`ui/src/lib/analytics/privacy.ts:31-44`, `ui/src/lib/analytics/replay-work-content.tsx:231-232`). (2026-12-05)
- `hosted-beta.md:78` says **Connectors**; the sidebar reads **Plugins** (part of the Plugins-label rewrite above). (2026-12-05)

## Tooling
- gap: `scripts/verify-static-routes.mjs:321` asserts an exact sitemap URL count, so every new page fails `docs-test:static-routes` (`sitemap URL count should be 317 after the cleanup, found 319`). This run bumped it to 319 for `reference/cli/board.md` and `reference/api/headless-board.md`; derive the expected count from `site/content.json` instead.
- gap: `check-drift` doesn't compare embedded `skill-source` blocks with the catalog. Worth adding a class.
