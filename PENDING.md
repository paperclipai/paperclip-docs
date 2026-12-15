# Pending — nightly sync

- **Window:** `888ee99d..e77fbbee`, 46 commits, pinned at `e77fbbee` (2026-12-08T03:23:47-06:00), 48h quarantine. Base release `v2026.1207.0`.
- **Merge of `main`:** nothing to merge.
- **Review:** round 1 (1 reviewer, 11 verdicts): 1 OVERSTATED. Round 2 (2 reviewers, 12 verdicts): no findings. 11 of 11 statements confirmed by two reviewers; 1 finding changed the page; 0 settled from the code; 0 claims cut.
- **Drift:** 0 (`source: snapshot`).

## Applied this run (`888ee99d..e77fbbee`)
- **Deleting a secret detaches it** (#24142): `reference/api/secrets.md` → Delete Secret (environment variables that use it are removed from agent, project, routine and environment settings, an agent adapter setting holding it is cleared; `403` when you may not change those settings; `409` `secret_used_by_connection` for a connection's sign-in); `reference/cli/secrets.md` tip no longer says deleting breaks the agent's runs.
- **Tasks held while the bundled Claude Code is too old** (#24111): `reference/adapters/claude-code.md` → the ACP version check (no **Retry**, `409` `claude_cli_version_incompatible` on retry, a comment doesn't wake the agent, until the settings stop pointing at the bundled copy).
- **Change status from the breadcrumb** (#23972): `guides/day-to-day/issues.md` → The Issue Detail Sidebar.

## Applied in earlier runs (unreleased)
- `0110436a..888ee99d` (#231): terminate confirmation, routine Edit, collapsible composer cards, AWS access-key option, `instructions-file:put` bases, fast-responses setting key, external adapter startup timeout.
- `ca210758..0110436a` (#227): Recents on the server, optional company flag, LinkedIn/SpreadJam/Okara connectors, composer and budget notices.
- `24e095c1..ca210758` (#226): no title-change or archive toasts, task-level attachments.
- `bc98abda..24e095c1` (#225): headless board CLI and API, structured task fields, run startup stage, Coordinator workspace defaults, background GitHub authorization, shared dedicated GitHub accounts, analytics consent banner removed, plugin SDK, adapters, SDK environment variables.

## Deferred
- **Connect account dialog** (#23361, #23474, #23480, #23551, #23576, #23598, #23600, #23602, #23435, #23530, #23350, #23836, #23846, #23790; this window: #23664 plugin model connect page, #23900 fresh connection after a removed one, #18702 resume tasks after AI account repair): `ConnectionSetupFlow.tsx`, `AgentProviderConnection.tsx` and `connection-intents.ts` change again after the pin. Check `ui/src/components/ai-connections/*`, `ConnectionSetupFlow.tsx`, `AppDetail.tsx` next run.
- **Onboarding and Cloud starter trial** (#23401, #23334, #23326, #23563, #23552, #23556, #23555, #23315, #23312, #23383, #23379, #23440, #23308, #23574, #23403, #23427, #23559, #23571, #22966): onboarding and connection setup still change after the pin. Check `your-first-company.md` → "Connecting a model in the wizard" next run.
- **Remote workspace failures and retired remote workspaces** (#23582, #23586, #23655, #23764, #23779, #23770; this window: #23912, #23982): `remote-workspaces.ts` and `remote-workspace-transport.ts` change again after the pin.
- **GitHub bot settings** (#23757, #23760): carried, not taken up this run. Check `ui/src/pages/apps/chat/ChatExecutionDefaults.tsx` and `GitHubVerifyStatus.tsx`.
- **Google access ending and retention** (#22836, #22842, #22669): carried, not taken up this run.
- **Agent names in the chat sidebar** (#23650, this window #23882): carried, not taken up this run.
- **Slack workspace confirmation card** (#23913, #23898, #23904, #23880): `slack-conversation-state.ts` changes again after the pin; check `ui/src/pages/apps/chat/slack/ManagedSlackSetup.tsx` next run.
- **Artifacts V1 row icons** (#23985): `ui/src/components/artifacts/v1/*` changes again after the pin.
- **Saved plan as an artifact row** (#24156): `ArtifactRow.tsx` and the task-chat thread change again after the pin (Artifacts page layouts); no page describes the saved-plan card's look yet.

## Not documented this run
- **Stop during workspace boot** (#23752), **operator Stop kept during recovery** (#24149): the pages already say **Stop** shows as soon as the task has a run; these make it work in more states.
- **Task titles checked for secrets on write** (#24123): credential-shaped text and the task's run secret values are redacted when a title is written, so alerts keep the title; no page describes title write rules.
- **Operator-facing API detail**: `plugin_workspace_lifecycle_changed` code on the plugin workspace conflict (#24146); no page lists that error.
- **UI fixes with no page detail**: AI connection list session recheck (#24148), replies kept in place as runs finish (#24139), onboarding fast typing (#24115), live chat refresh scope (#23809), chat question answered before its card was sent (#24042).
- **Runner, native runtime, recovery and workspace internals**: #23861, #24166, #24162, #24151, #24125, #24145, #24143, #24144, #24132, #24138, #24137, #24134, #24136, #24135, #24133, #24131, #24126, #23974, #23666, #23807, #24101.
- **Performance**: #23976, #23975, #24074, #23847.
- **Parent docs, tests and CI**: #24165, #24152, #24129, #24140, #24130, #24073, #23860, #23841.

## Open questions
- **LinkedIn token near expiry** (#23388): what `server/src/services/tool-access/oauth/grant-refresh.ts` does for a LinkedIn connection with no refresh token wasn't traced; `connectors/linkedin.md` only describes the rejected-token message. (2026-12-07)
- **SpreadJam optional project ID** (#23859): where the setup screen shows the optional project ID field (`ConnectionSetupFlow.tsx` advanced settings) wasn't traced; `connectors/spreadjam.md` says only "during setup". (2026-12-07)
- **Headless fields on the ordinary issue routes.** `POST /api/issues/{id}/comments` and `PATCH /api/issues/{id}` accept headless body fields (labels, blocks, schema, `after`, `internal`, `idempotencyKey`, `for`, `resultSchema`) and the `X-Paperclip-Actor-Profile` header through interceptors in `server/src/routes/headless-channels-schemas.ts`; their trigger conditions weren't traced, so `api/issues.md` doesn't describe them. Taken up 2026-12-09: the two interceptors run to about 750 lines (`headless-channels-schemas.ts:535-1298`); too large to trace beside a window, so it needs its own surface. Taken up again 2026-12-10, same answer. (2026-12-05)
- **Upstream MCP / OAuth failure codes** (#23295): `packages/shared/src/upstream-failure-codes.ts` lists them and `ui/src/features/connections/oauthFailureMessages.ts` maps them to copy, but which routes return each code, and which setup screens render the copy, weren't traced (the setup flow is shared with the deferred Connect account work). Taken up 2026-12-09 and 2026-12-10: still waits on that deferral. (2026-12-05)
- **Refresh models for Claude Code on Cloud** (#23544): the button hides for static Claude catalogs; the visibility condition in `ui/src/components/AgentConfigForm.tsx` has several parts and no page describes the button yet. Taken up 2026-12-10: no longer changes after the pin; the button shows when `onRefreshModels` is set (`ui/src/components/AgentConfigForm.tsx:2315-2319`); trace `accountBoundCatalog` and `allowAdapterRefresh` next. (2026-12-05)
- needs decision: **`paperclipai/sdk` package export** (`cli/package.json` exports `./sdk`): not documented anywhere; decide where SDK usage belongs before writing it. (2026-12-05)
- needs decision: **Assistant connections page location.** The feature graduated, but the page still lives at `experimental/assistant-connections.md`. Moving it needs a page move and a redirect: decide whether to move it out of Experimental. (2026-11-20)
- needs decision: **Docs section name "Connectors" vs the product's "Plugins".** The sidebar item, page title and breadcrumbs read **Plugins** at the pin (`ui/src/components/Sidebar.tsx:279`); the docs keep "Connectors" as the section name and describe the UI label. Decide whether to rename the docs section. (2026-11-29)

## Follow-ups
- rewrite: `connectors/verify-and-troubleshoot.md`: "You cancelled a sign-in partway" was cut in review after a finding in every round; which Cancel removes a first-sign-in draft depends on the setup screen (removed only from `ConnectionSetupFlow`'s waiting screens and only for a tracked draft, `ui/src/features/connections/ConnectionSetupFlow.tsx:848-871`; kept from Advanced setup, `ui/src/pages/tools/PasteConfigTab.tsx:289`, and from gateway setups, `ui/src/features/connections/remote-mcp/RemoteMcpProductionSetup.tsx:306`). Write it fresh from the code. Taken up 2026-12-09 and 2026-12-10: the rewrite waits with the Connect account deferral. (2026-11-30)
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
