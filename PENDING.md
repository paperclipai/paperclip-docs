# Pending — nightly sync

- **Window:** `0110436a..888ee99d`, 145 commits, pinned at `888ee99d` (2026-12-07T00:35:49-08:00), 48h quarantine. Base release `v2026.1207.0`.
- **Merge of `main`:** nothing to merge.
- **Review:** round 1 (1 reviewer, 30 verdicts): 1 WRONG, 1 OVERSTATED. Round 2 (1 reviewer, 26 verdicts): no findings. Round 3 (2 reviewers, 6 verdicts, the carried-question answer): no findings. 29 of 29 statements confirmed by two reviewers; 2 findings changed the page; 0 settled from the code; 1 claim cut.
- **Drift:** 0 (`source: snapshot`).

## Applied this run (`0110436a..888ee99d`)
- **Terminate asks first** (#23646): `guides/org/agents.md` → the **Terminate <name>?** dialog, **Terminate agent** / **Cancel**.
- **Routines list Edit opens the editor** (#23911): `guides/projects-workflow/routines.md`.
- **Collapse a question or request card** (#23583): `experimental/task-chat.md`.
- **AWS role setup offers Use an access key** (#23970): `connectors/aws.md` troubleshooting table.
- **`instructions-file:put --base-revision-id` / `--base-hash`** (#23196): `reference/cli/agent.md` (table row and warning).
- **Fast responses hideable by the operator** (#23848, `company.connections.fastResponses`): `administration/settings.md` → `PAPERCLIP_HIDDEN_SETTINGS` keys.
- **External adapters time out at startup** (#20131): `reference/adapters/external-adapters.md` → Runtime Lifecycle (10 seconds, then skipped with a warning).
- **Corrections outside the window:** `reference/api/issues.md` no longer lists a default upload allowlist or `PAPERCLIP_ALLOWED_ATTACHMENT_TYPES` for task attachments, which accept any content type at the pin; `reference/api/routines.md` → "When the description changes" (open annotation threads are re-anchored, `routine.document_annotation_remapped`), from a carried follow-up.

## Applied in earlier runs (unreleased)
- `ca210758..0110436a` (#227): Recents on the server, optional company flag, LinkedIn/SpreadJam/Okara connectors, composer and budget notices.
- `24e095c1..ca210758` (#226): no title-change or archive toasts, task-level attachments.
- `bc98abda..24e095c1` (#225): headless board CLI and API, structured task fields, run startup stage, Coordinator workspace defaults, background GitHub authorization, shared dedicated GitHub accounts, analytics consent banner removed, plugin SDK, adapters, SDK environment variables.

## Cut in review
- `reference/api/issues.md`: "The default allowed upload types are images, … Override the allowlist with the `PAPERCLIP_ALLOWED_ATTACHMENT_TYPES` environment variable …" (whole paragraph, with this run's OpenDocument addition) — traced to `server/src/routes/issues.ts:21654-21661`: the task attachment upload route checks no content type, so the list and the variable don't apply to it.

## Deferred
- **Connect account dialog** (#23361, #23474, #23480, #23551, #23576, #23598, #23600, #23602, #23435, #23530, #23350, #23836, #23846, #23790; this window: #23664 plugin model connect page, #23900 fresh connection after a removed one, #18702 resume tasks after AI account repair): `ConnectionSetupFlow.tsx`, `AgentProviderConnection.tsx` and `connection-intents.ts` change again after the pin. Check `ui/src/components/ai-connections/*`, `ConnectionSetupFlow.tsx`, `AppDetail.tsx` next run.
- **Onboarding and Cloud starter trial** (#23401, #23334, #23326, #23563, #23552, #23556, #23555, #23315, #23312, #23383, #23379, #23440, #23308, #23574, #23403, #23427, #23559, #23571, #22966): onboarding and connection setup still change after the pin. Check `your-first-company.md` → "Connecting a model in the wizard" next run.
- **Remote workspace failures and retired remote workspaces** (#23582, #23586, #23655, #23764, #23779, #23770; this window: #23912, #23982): `remote-workspaces.ts` and `remote-workspace-transport.ts` change again after the pin.
- **GitHub bot settings** (#23757, #23760): carried, not taken up this run. Check `ui/src/pages/apps/chat/ChatExecutionDefaults.tsx` and `GitHubVerifyStatus.tsx`.
- **Google access ending and retention** (#22836, #22842, #22669): carried, not taken up this run.
- **Agent names in the chat sidebar** (#23650, this window #23882): carried, not taken up this run.
- **Slack workspace confirmation card** (#23913, #23898, #23904, #23880): `slack-conversation-state.ts` changes again after the pin; check `ui/src/pages/apps/chat/slack/ManagedSlackSetup.tsx` next run.
- **Artifacts V1 row icons** (#23985): `ui/src/components/artifacts/v1/*` changes again after the pin.

## Not documented this run
- **Task attachments accept OpenDocument files** (#23089): the task upload route checks no type at the pin; the allowlist applies to asset uploads, which no page lists (see Follow-ups).
- **Native Windows subscription sign-in refused** (#23486): the server returns a failure message; which screen renders it wasn't traced.
- **Operator-facing API detail**: `stalled-review-decision` marked board-only in OpenAPI (#23192), monitor rejected with a status that forbids it (#20124), `422` instead of `502` for invalid 1Password tokens and missing OAuth clients (#23950, #23964), public OAuth client registration with an empty secret (#23405), project-less plugin tool execution (#23169), malformed comment id is not found (#23957), two-assignee update rejected early (#23277): no page documents these routes at this level.
- **CLI internals**: backups keep stdin (#23676), health reply errors name the probed URL (#23193).
- **UI fixes with no page detail**: project page follows a rename (#23441), comment notification title (#23978), remembered coordinator task layout (#22895), decision card layout and Markdown summaries (#23918, #23887), mobile drawer and questionnaire scrolling (#23525, #23986), translation guard (#24038), document conflict preview (#22776), stale approvals in filtered lists (#23921), interruption presentation (#23531), chat progress messages kept apart (#20818).
- **Adapter and Runner internals**: Claude setup-token parsing (#23657), ACP retry notices and billing env (#22794, #22422), Codex prerelease versions (#18508), Gemini session retry (#23125), Cursor cancelled runs (#22506), OpenCode final reply and first-prompt resume (#22934, #23899, #23895), Hermes gateway drain and diff gutters (#22311, #18947), Pi custom providers in the environment check (#23162), acpx session keys (#22115), Grok credential home (#23422), assigned tools on demand (#22998), skills by granted name (#21445), model refresh scope (#23482), sandbox mounts and proxy (#23018, #22501), process registry (#23136), scratch dir names (#23439), Codex comment-only settings (#18559).
- **Heartbeat, recovery, workspace and chat internals**: #23982, #23969, #23916, #23366, #23351, #23612, #23034, #22876, #22541, #22548, #22425, #21982, #21509, #21409, #20859, #20745, #20425, #20123, #19969, #19788, #19437, #19193, #18907, #23924, #23917, #23851, #23073, #23068, #23099, #23115, #23100, #23076, #23519, #23236, #23205, #22595, #21723, #23128, #23419, #23412, #23926, #24020, #24076, #22409, #23883, #23920.
- **Performance, telemetry, server startup and ops**: #24018, #24009, #24008, #24007, #23946, #23948, #23943, #23941, #23942, #23906, #23907, #23897, #23893, #23890, #23889, #23854, #23850, #23849, #23839, #23875, #23751, #23936, #23929, #23925, #22823, #22493, #22117.
- **Parent docs, tests and lockfiles**: #23892, #23885, #22613, #20093, #18732, #23932, #23195, #23857.

## Open questions
- **LinkedIn token near expiry** (#23388): what `server/src/services/tool-access/oauth/grant-refresh.ts` does for a LinkedIn connection with no refresh token wasn't traced; `connectors/linkedin.md` only describes the rejected-token message. (2026-12-07)
- **SpreadJam optional project ID** (#23859): where the setup screen shows the optional project ID field (`ConnectionSetupFlow.tsx` advanced settings) wasn't traced; `connectors/spreadjam.md` says only "during setup". (2026-12-07)
- **Headless fields on the ordinary issue routes.** `POST /api/issues/{id}/comments` and `PATCH /api/issues/{id}` accept headless body fields (labels, blocks, schema, `after`, `internal`, `idempotencyKey`, `for`, `resultSchema`) and the `X-Paperclip-Actor-Profile` header through interceptors in `server/src/routes/headless-channels-schemas.ts`; their trigger conditions weren't traced, so `api/issues.md` doesn't describe them. Taken up 2026-12-09: the two interceptors run to about 750 lines (`headless-channels-schemas.ts:535-1298`); too large to trace beside a window, so it needs its own surface. (2026-12-05)
- **Upstream MCP / OAuth failure codes** (#23295): `packages/shared/src/upstream-failure-codes.ts` lists them and `ui/src/features/connections/oauthFailureMessages.ts` maps them to copy, but which routes return each code, and which setup screens render the copy, weren't traced (the setup flow is shared with the deferred Connect account work). Taken up 2026-12-09: still waits on that deferral, `ConnectionSetupFlow.tsx` changes again after the pin. (2026-12-05)
- **Refresh models for Claude Code on Cloud** (#23544): the button hides for static Claude catalogs; the visibility condition in `ui/src/components/AgentConfigForm.tsx` has several parts and no page describes the button yet. Taken up 2026-12-09: `AgentConfigForm.tsx` changes again after the pin; wait for it to settle. (2026-12-05)
- **`paperclipai/sdk` package export** (`cli/package.json` exports `./sdk`): not documented anywhere; decide where SDK usage belongs before writing it. (2026-12-05)
- needs decision: **Assistant connections page location.** The feature graduated, but the page still lives at `experimental/assistant-connections.md`. Moving it needs a page move and a redirect: decide whether to move it out of Experimental. (2026-11-20)
- needs decision: **Docs section name "Connectors" vs the product's "Plugins".** The sidebar item, page title and breadcrumbs read **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`); the docs keep "Connectors" as the section name and describe the UI label. Decide whether to rename the docs section. (2026-11-29)

## Follow-ups
- rewrite: `connectors/verify-and-troubleshoot.md`: "You cancelled a sign-in partway" was cut in review after a finding in every round; which Cancel removes a first-sign-in draft depends on the setup screen (removed only from `ConnectionSetupFlow`'s waiting screens and only for a tracked draft, `ui/src/features/connections/ConnectionSetupFlow.tsx:848-871`; kept from Advanced setup, `ui/src/pages/tools/PasteConfigTab.tsx:289`, and from gateway setups, `ui/src/features/connections/remote-mcp/RemoteMcpProductionSetup.tsx:306`). Write it fresh from the code. Taken up 2026-12-09: `ConnectionSetupFlow.tsx` changes again after the pin, so the rewrite waits with the Connect account deferral. (2026-11-30)
- rewrite: `api/headless-board.md` → "Who can call these routes": the **Board user** row was cut in review round 4. Board users other than instance admins and the local trusted board need company access and an active membership (`server/src/services/headless-common.ts:364-376`), but instance admins still need company access on `agents/connect` and `agent-identity-policy` (`server/src/services/headless-identity.ts:319,524`), and company-path routes answer `403` while single-task routes answer `404`. Write the row fresh from the code. (2026-12-05)
- `reference/plugins/sdk.md:267` (and the `ctx.approvals`, `ctx.execution`, `ctx.loginPty`, `ctx.duplexChannel` rows): "is not currently re-exported as a name" is true only for the package root; `@paperclipai/plugin-sdk/types` is a published subpath (`packages/plugins/sdk/package.json:25-28`). (2026-12-05)
- `adapters/paperclip-runner.md:158` step 2: the first sentence doesn't name Cursor Cloud, whose Runner agents also hide the Runner's own **Harness** list. (2026-12-05)
- `adapters/paperclip-runner.md:377` and `adapters/overview.md:84`: the Antigravity host lists omit macOS x64, which `packages/paperclip-runner/antigravity-distributions.json:32-41` now pins; check Runner launch support before adding. (2026-12-05)
- `cli/runtime.md`: `paperclipai runtime setup antigravity-cli` (`cli/src/commands/runtime.ts:95-133`) isn't described beyond its mention; how it is enabled wasn't traced. (2026-12-05)
- `hosted-beta.md:88`: says recordings hide documents; at the pin task descriptions and document bodies show in replays when the company holds no Google or Slack data and `replayWorkContentEnabled` is on (`ui/src/lib/analytics/privacy.ts:31-44`, `ui/src/lib/analytics/replay-work-content.tsx:231-232`). (2026-12-05)
- `hosted-beta.md:78` says **Connectors**; the sidebar reads **Plugins** (part of the Plugins-label rewrite above). (2026-12-05)
- `reference/cli/agent.md:333` step 1 of `agent local-cli`: says `--key-name` defaults to a timestamped `local-cli` key; the default is `local-cli`, and a timestamped name is used only when the value is empty (`cli/src/commands/client/agent.ts:857,875`). (2026-12-07)
- `reference/adapters/opencode.md:58`: the example's `"secretId": "anthropic-key"` is not a UUID, which `envBindingSecretRefSchema` requires (`packages/shared/src/validators/secret.ts:55`). (2026-12-07)
- `reference/cli/company.md:21`: the list of commands taking a positional `<companyId>` omits `export:api`, `import:preview` and `import:apply`; `delete` takes a positional selector (`cli/src/commands/client/company.ts:2069`). (2026-12-07)
- `connectors.md`: the release cut the GitHub row from the Developer tools table, and the Chat channels table (around line 279) still lists GitHub Code Review Bot while line 79 places both GitHub entries under Developer tools. Rewrite both tables from `packages/shared/src/app-definitions/*.json` categories. (2026-12-08)
- `deploy/environment-variables.md`: the release cut the `PAPERCLIP_CONTEXT` row from the SDK client table; at nightly's pin the SDK reads it (`packages/shared/src/sdk/env.ts:191-200`). Write the row fresh from the code. (2026-12-08)
- `reference/adapters/paperclip-runner.md` swarm paragraph: leaves out that the swarm needs the Antigravity CLI runtime (`paperclipai runtime setup antigravity-cli`) and works only on local computers with a Google sign-in. (2026-12-08)
- `reference/api/issues.md:1361` (Upload rules): "The content type must be in the allowed-uploads set." is false at the pin; the task attachment upload route stores any content type (`server/src/routes/issues.ts:21654-21661`, no `isAllowedContentType` call). (2026-12-09)
- `PAPERCLIP_ALLOWED_ATTACHMENT_TYPES` and the default upload allowlist (`server/src/attachment-types.ts:18-53,157-163`) apply to company asset uploads (`server/src/routes/assets.ts:153`) and inbound channel attachments, and no page says so; the list now includes OpenDocument types (#23089) and the variable replaces the defaults. (2026-12-09)

## Tooling
- gap: `scripts/verify-static-routes.mjs:321` asserts an exact sitemap URL count, so every new page fails `docs-test:static-routes` (`sitemap URL count should be 317 after the cleanup, found 319`). The 2026-12-07 run bumped it to 322 for `connectors/linkedin.md`, `connectors/okara.md` and `connectors/spreadjam.md` (`found 322`); derive the expected count from `site/content.json` instead.
- gap: `check-drift` doesn't compare embedded `skill-source` blocks with the catalog. Worth adding a class.
