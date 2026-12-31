/**
 * routes.mjs — CAPTURE_TARGETS definition and route-resolution helper.
 *
 * Each entry in CAPTURE_TARGETS describes one logical screenshot (theme-agnostic).
 * The `name` field is the relative path under SHOTS_DIR/<theme>/ (no theme prefix,
 * no .png extension).  `route` is a URL template whose tokens are substituted by
 * resolveRoute().  `dependsOn` lists parent-repo paths (relative to the parent repo
 * root) whose changes invalidate the screenshot.  `themes` defaults to both light
 * and dark.  `wait` is an optional additional settle time in ms (default 1200).
 *
 * Token reference for `route` templates:
 *   {prefix}       → seed-ids.companyPrefix (Larkspoon's "LAR"),
 *                    falling back to COMPANY_PREFIX when no seed file is present
 *   {salPrefix}, {sal…} → Saltmarsh Studio, the day-one company ("SAL")
 *   {agentId}      → seed-ids.agentId       (Otto)
 *   {managerAgentId} → seed-ids.managerAgentId (Wren, the CEO)
 *   {projectId}    → seed-ids.projectId
 *   {goalId}       → seed-ids.goalId
 *   {routineId}    → seed-ids.routineId
 *   {issueId}      → seed-ids.issueId
 *   {workspaceId}  → seed-ids.workspaceId          (project primary workspace)
 *   {executionWorkspaceId} → seed-ids.executionWorkspaceId (LAR-32's worktree)
 * The full map is seed/route-ids.mjs. Step selectors may use any id the same way ("{handoffRunId}").
 */

import { COMPANY_PREFIX } from "./config.mjs";

// ── Helpers ──────────────────────────────────────────────────────────────────

/** The list of all seed-id token names (anything that may be null). */
const ID_TOKENS = [
  "agentId",
  "managerAgentId",
  "projectId",
  "goalId",
  "routineId",
  "issueId",
  "workspaceId",
  "executionWorkspaceId", // a real execution workspace (DB-seeded) for detail-page shots
  // Further tokens, written by seed/route-ids.mjs.
  // Saltmarsh Studio, the day-one company (seed/saltmarsh), photographed per phase.
  "salPrefix", // its issue prefix (SAL)
  "salCeoAgentId", // its only agent, "CEO"
  "salChatId", // the onboarding chat with the CEO
  "salStrategyApprovalId", // the CEO's first strategy approval
  "salFirstRunId", // the CEO's first finished run
  "salTask1Id", // SAL-1
  "claudeAgentId", // Ada (Claude Code) — for the Claude Code config form
  "codexAgentId", // Kai (Codex) — for the Codex config form
  "checkboxIssueId", // issue carrying the pending checkbox confirmation card
  "pluginId", // an installed plugin (LLM Wiki) for the plugin detail shots
  "budgetHalfAgentId", // agent seeded to ~50% budget utilisation
  "budgetWarnAgentId", // agent seeded to ~80% (warning)
  "budgetMaxAgentId", // agent seeded to 100% and paused
  "skillId", // a company skill id
  "externalObjectIssueId", // issue whose description references GitHub PR/issue URLs
  "hireApprovalId", // a pending hire_agent approval
  "strategyApprovalId", // a pending approve_ceo_strategy approval
  "boardApprovalId", // a pending request_board_approval
  "approvedApprovalId", // an already-approved approval
  "runnerAgentId", // process agent with a completed run (transcript)
  "runnerRunId", // that run's id
  "longRunnerAgentId", // process agent left running during capture
  "darkModeDecisionId", // an open agent-proposed decision with three options
  "rolloutDecisionId", // an open decision that collects input fields first
  "decisionQueueKey", // a named decision queue's key (route segment, not a uuid)
  "statusCardId", // a status card with a compiled query and a written summary
  "reliabilityStatusCardId", // a second card, so the board is not a single tile
];

/**
 * Substitutes route tokens from config and seed ids.
 * Returns null if a required id token is present in the template but its value
 * is null/undefined in `ids`.
 *
 * @param {{ route: string }} target
 * @param {Record<string, string|null>} ids  — the parsed .seed-ids.json object
 * @returns {string|null}
 */
export function resolveRoute(target, ids) {
  let route = target.route;

  // The company issuePrefix is auto-derived server-side (first 3 uppercase
  // alpha chars of the name, e.g. "Larkspoon" → "LAR") and cannot be set
  // via REST, so the real value is discovered at seed time and written to
  // .seed-ids.json as `companyPrefix`. Prefer it; fall back to the configured
  // default only when no seed file is present (e.g. dry inspection).
  const prefix = ids?.companyPrefix || COMPANY_PREFIX;
  route = route.replaceAll("{prefix}", prefix);

  // Dynamic id tokens — return null if the template needs one but it is missing.
  for (const key of ID_TOKENS) {
    const placeholder = `{${key}}`;
    if (route.includes(placeholder)) {
      const value = ids?.[key];
      if (!value) return null;
      route = route.replaceAll(placeholder, value);
    }
  }

  return route;
}

// ── Capture targets ──────────────────────────────────────────────────────────
// Sourced from SCREENSHOTS_TODO.md route tables and cross-walked against the
// existing registry.json entries.  Every entry that has a knowable URL appears
// here; entries that require interactive clicks (tab switching, dialog opening)
// are noted with a comment but are still included with their base route so
// Playwright can at least land on the right page.

/** Ends the work timeline's window at the story's "now" (see the work-timeline targets). */
const TIMELINE_NOW = { url: "/api/companies/[^/]+/timeline", set: { "window.to": "{clock}" } };

export const CAPTURE_TARGETS = [
  // Real GitHub setup UI with browser-only demo API responses; never contacts GitHub.
  ...[
    { name: "connect", stage: "connect", heading: "Continue to GitHub", steps: [
      // Fill only: "Continue to GitHub" submits the manifest form to github.com.
      { fill: { label: "App name" }, value: "larkspoon-review" },
      // leave the field, so it is shot without a focus ring
      { press: "Tab" },
    ],
      // The setup card: account, app name and the Continue button.
      clip: { css: 'xpath=//h1[normalize-space()="Connect GitHub"]/ancestor::div[.//button[normalize-space()="Continue to GitHub"]][1]', pad: 16 } },
    // The connected bot's Settings tab: "When to run" (automatic events) through
    // "Review results" (passing score), without the instructions above them.
    { name: "bot-settings-triggers", stage: "behavior", heading: "When to run", path: "github-review-docs-demo/settings",
      viewport: { width: 1440, height: 1400 },
      clipContent: {
        css: 'xpath=//section[contains(@aria-labelledby,"github-triggers-heading")]/..',
        exclude: 'section[aria-labelledby$="github-instructions-heading"], section[aria-labelledby$="github-results-heading"] ~ *, details:not([open]) > :not(summary)',
        padding: 24, padOutside: true,
      } },
  ].map(({ name, stage, heading, steps, path, viewport, clipContent, clip }) => ({
    name: `github-review/${name}`,
    route: `/{prefix}/apps/chat/${path ?? "connect?provider=github&resume=github-review-docs-demo"}`,
    githubReviewStage: stage,
    requiredText: heading,
    readyText: heading,
    steps,
    ...(viewport && { viewport }),
    ...(clipContent && { clipContent }),
    ...(clip && { clip }),
    dependsOn: [
      "ui/src/pages/apps/chat/GitHubChatSetup.tsx",
      "ui/src/pages/apps/chat/GitHubBotManagement.tsx",
      "ui/src/pages/apps/chat/GitHubBotConfiguration.tsx",
      "packages/shared/src/types/github-app-setup.ts",
    ],
  })),
  // ── Company settings ───────────────────────────────────────────────────────
  {
    name: "company/settings",
    route: "/{prefix}/company/settings",
    dependsOn: ["ui/src/pages/CompanySettings.tsx"],
    themes: ["light", "dark"],
    readyText: "Organization name",
    // The General and Appearance blocks: name, description, logo.
    clip: {
      css: 'xpath=//main//div[normalize-space()="General" and contains(@class,"uppercase")]/..',
      to: { css: 'xpath=//main//div[normalize-space()="Appearance" and contains(@class,"uppercase")]/..' },
      pad: 16,
    },
  },
  {
    name: "company/access",
    // The docs embed this as the Members list; /company/settings/access is now
    // the "Advanced permissions unavailable" placeholder.
    route: "/{prefix}/company/settings/members",
    dependsOn: ["ui/src/pages/CompanyAccess.tsx"],
    themes: ["light", "dark"],
    readyText: "Theo Marsh",
    // The members table; a narrower window keeps it under 1000 px.
    viewport: { width: 1180, height: 900 },
    clip: { css: "main table", pad: 16 },
  },
  {
    name: "company/invites",
    // /company/settings/invites redirects to the Members page's Invites tab.
    route: "/{prefix}/company/settings/members?tab=invites",
    dependsOn: ["ui/src/pages/CompanyInvites.tsx", "ui/src/components/access/InvitesSection.tsx"],
    themes: ["light", "dark"],
    readyText: "Review invite status",
    viewport: { width: 1180, height: 900 },
    // The Invite history card with the pending invite.
    steps: [{ scrollToTop: { css: 'xpath=//main//section[.//h2[normalize-space()="Invite history"]]' } }, { scrollBy: -16 }],
    clip: { css: 'xpath=//main//section[.//h2[normalize-space()="Invite history"]]', pad: 16 },
  },
  {
    name: "company/join-requests",
    route: "/{prefix}/inbox/requests",
    dependsOn: ["ui/src/pages/Inbox.tsx"],
    themes: ["light", "dark"],
    readyText: "Source IP",
    viewport: { width: 1180, height: 900 },
    // The pending request card (an agent join; human joins need a second signed-in user).
    clip: { css: 'xpath=//main//button[normalize-space()="Approve"]/ancestor::div[contains(.,"Source IP")][1]', pad: 16 },
  },
  {
    name: "company/export",
    route: "/{prefix}/company/export",
    dependsOn: ["ui/src/pages/CompanyExport.tsx"],
    themes: ["light", "dark"],
    readyText: "Package files",
    // Top of the page: export header, warnings, "What to include" counts and the README preview.
    viewport: { width: 1180, height: 900 },
    clip: { css: "main", maxHeight: 652 }, // ends under the file list, above the README preview heading
  },
  {
    name: "company/import",
    route: "/{prefix}/company/import",
    dependsOn: ["ui/src/pages/CompanyImport.tsx"],
    themes: ["light", "dark"],
    readyText: "Import source",
    viewport: { width: 1180, height: 900 },
    clip: { css: 'xpath=//main//*[normalize-space()="Import source"]/ancestor::div[.//button[normalize-space()="Preview import"]][1]', pad: 16 },
  },

  // ── Instance settings ──────────────────────────────────────────────────────
  {
    name: "settings/profile",
    route: "/{prefix}/company/settings/instance/profile",
    dependsOn: ["ui/src/pages/ProfileSettings.tsx"],
    themes: ["light", "dark"],
    readyText: "Display name",
    // Profile card, display name and email, down to Save profile.
    clip: { css: "main", maxHeight: 540 },
  },
  {
    name: "settings/instance-general",
    // /company/settings/instance/general redirects to the organization's
    // General page: organization fields at the top, the instance-wide sections
    // further down (the caption describes the top of the page).
    route: "/{prefix}/company/settings",
    dependsOn: ["ui/src/pages/InstanceGeneralSettings.tsx", "ui/src/pages/CompanySettings.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    readyText: "Backup retention",
    // The instance-wide sections further down the page, so this differs from company/settings.
    viewport: { width: 1440, height: 1800 },
    steps: [{ scrollToTop: { css: 'xpath=//main//section[.//h2[normalize-space()="Deployment and auth"]]' } }, { scrollBy: -16 }],
    clip: {
      css: 'xpath=//main//section[.//h2[normalize-space()="Deployment and auth"]]',
      to: { css: 'xpath=//main//section[.//h2[normalize-space()="Backup retention"]]' },
      pad: 16,
    },
  },
  {
    name: "settings/instance-access",
    route: "/{prefix}/company/settings/instance/access",
    dependsOn: ["ui/src/pages/InstanceAccess.tsx"],
    themes: ["light", "dark"],
    readyText: "Theo Marsh",
    clip: { css: "main", maxHeight: 606 }, // ends below Theo's card
  },
  {
    name: "settings/experimental",
    route: "/{prefix}/company/settings/instance/experimental",
    dependsOn: ["ui/src/pages/InstanceExperimentalSettings.tsx"],
    themes: ["light", "dark"],
    readyText: "Classic workspace",
    // The Classic workspace card (off: Coordinator is the default), the warning and the first flag's card.
    clip: { css: "main", maxHeight: 572 },
  },

  // ── Plugins ────────────────────────────────────────────────────────────────
  {
    name: "plugins/list",
    route: "/{prefix}/company/settings/instance/plugins",
    dependsOn: ["ui/src/pages/PluginManager.tsx"],
    themes: ["light", "dark"],
    readyText: "Installed system plugins",
    // Half frame from the "Installed system plugins" heading (LLM Wiki, File Browser).
    // The section sits at the end of the page, so it cannot scroll to the top: crop to the section itself.
    steps: [{ scrollTo: { css: 'xpath=//main//h2[normalize-space()="Installed system plugins"]' } }],
    viewport: { width: 1440, height: 1100 },
    clip: { css: 'xpath=//main//h2[normalize-space()="Installed system plugins"]/../..', pad: 16 },
  },
  // install dialog — same base route; manual click for the dialog open is out
  // of scope for the automated batch, but the base page is captured.
  {
    name: "plugins/install",
    route: "/{prefix}/company/settings/instance/plugins",
    dependsOn: ["ui/src/pages/PluginManager.tsx"],
    themes: ["light", "dark"],
    wait: 1500, // extra settle to allow plugin list to render
    // The "Install system plugin" dialog.
    // Tab moves focus off the autofocused package field, so no focus ring is drawn.
    steps: [{ click: { role: "button", name: "Install system plugin" } }, { waitFor: { role: "dialog" } }, { waitMs: 500 }, { press: "Tab" }, { waitMs: 200 }],
    clip: { css: '[role="dialog"]', pad: 0 },
  },
  // Plugin detail lives at /company/settings/instance/plugins/:pluginId with
  // Configuration (default) and Status tabs. {pluginId} is LLM Wiki (seed/larkspoon/04-surfaces).
  {
    name: "plugins/detail",
    route: "/{prefix}/company/settings/instance/plugins/{pluginId}",
    dependsOn: ["ui/src/pages/PluginSettings.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    // The page header — name, status + version badges, Configuration / Status
    // tabs — so it reads differently from plugins/settings (the full tab).
    clip: { css: "main", maxHeight: 330 },
  },
  {
    name: "plugins/settings",
    route: "/{prefix}/company/settings/instance/plugins/{pluginId}",
    dependsOn: ["ui/src/pages/PluginSettings.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    steps: [{ click: { role: "tab", name: "Configuration" } }, { waitMs: 800 }],
    // The plugin's Settings: the Local folders card.
    clip: { css: 'xpath=//main//*[normalize-space()="Local folders"]/following-sibling::*[1]', up: 1, pad: 16 }, // the "Local folders" heading and its whole card
    viewport: { width: 1440, height: 1300 }, // the card runs past a 900 px window
  },
  {
    name: "plugins/jobs-log",
    route: "/{prefix}/company/settings/instance/plugins/{pluginId}",
    dependsOn: ["ui/src/pages/PluginSettings.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    steps: [{ click: { role: "tab", name: "Status" } }, { waitMs: 1200 }],
    // The worker's uptime and the "Last checked" time change on every request; pin them so both themes agree.
    pinJson: { url: "/api/plugins/[^/]+/dashboard", set: { "worker.uptime": 2 * 3600_000 + 14 * 60_000, "checkedAt": "{clock}" } },
    // The Runtime Dashboard card: worker process, recent job runs, webhook deliveries.
    clip: { css: 'xpath=//main//*[@data-slot="card"][.//*[normalize-space()="Runtime Dashboard"]]', pad: 16 },
  },

  // ── Agents ─────────────────────────────────────────────────────────────────
  {
    name: "agents/list",
    route: "/{prefix}/agents/all",
    dependsOn: ["ui/src/pages/Agents.tsx"],
    themes: ["light", "dark"],
  },
  {
    name: "agents/new",
    // /agents/new is not a route; the dialog opens from the Agents page.
    route: "/{prefix}/agents/all",
    readyText: "New Agent",
    dependsOn: ["ui/src/pages/Agents.tsx"],
    themes: ["light", "dark"],
    steps: [{ click: { role: "button", name: "New Agent" } }, { waitFor: { role: "dialog" } }, { waitMs: 800 },
      { press: "Tab" }, { waitMs: 200 }],
    // The dialog's own edges: padding would show the page and overlay behind it.
    clip: { css: '[role="dialog"]' },
  },
  {
    name: "agents/dashboard",
    // Ada (claude_local): the agent's Overview.
    route: "/{prefix}/agents/{claudeAgentId}",
    readyText: "Recent tasks",
    dependsOn: ["ui/src/pages/AgentDetail.tsx"],
    themes: ["light", "dark"],
    clip: { css: "main", maxHeight: 721 }, // ends below the LAR-7 row
  },
  {
    name: "agents/instructions",
    // Ada's Identity page: her AGENTS.md (seed/larkspoon/04-surfaces, adaInstructions).
    route: "/{prefix}/agents/{claudeAgentId}/identity",
    readyText: "Backend Engineer at Larkspoon",
    clip: { css: "main", maxHeight: 714 }, // ends below "Nora's approval.", the end of the first rule
    dependsOn: ["ui/src/pages/AgentDetail.tsx"],
    themes: ["light", "dark"],
  },
  {
    name: "agents/skills",
    route: "/{prefix}/agents/{claudeAgentId}/skills",
    readyText: "Code Review",
    // Skills heading and the card of skills enabled on Ada (Code Review), ending above the library list.
    steps: [{ waitMs: 3000 }],
    clip: { css: "main", maxHeight: 374 },
    dependsOn: ["ui/src/pages/AgentDetail.tsx"],
    themes: ["light", "dark"],
  },
  {
    name: "agents/configuration",
    // /configuration redirects to /runtime; the redirect let a skeleton through.
    route: "/{prefix}/agents/{claudeAgentId}/runtime",
    // The Identity card is no longer on this page; crop to the Harness and Model cards.
    readyText: "Permission mode",
    clip: { css: ".agent-settings-form", maxHeight: 550, pad: 16 }, // down to the whole "Test your agent" card
    wait: 2000,
    dependsOn: ["ui/src/pages/AgentDetail.tsx"],
    themes: ["light", "dark"],
  },
  {
    name: "agents/runs",
    // /agents/:id/runs redirects to Audit → Runs filtered to the agent.
    route: "/{prefix}/agents/{claudeAgentId}/runs",
    readyText: "newest first",
    dependsOn: ["ui/src/pages/AgentDetail.tsx"],
    themes: ["light", "dark"],
    clip: { css: "main", maxHeight: 700 },
  },
  {
    name: "agents/budget",
    // Felix's own Budgets view (paused at his hard stop).
    route: "/{prefix}/agents/{budgetMaxAgentId}/budgets",
    dependsOn: ["ui/src/pages/AgentDetail.tsx"],
    themes: ["light", "dark"],
    readyText: "Observed",
    viewport: { width: 1440, height: 1300 },
    // Felix's budget policy card (observed vs budget, Paused); the incident card sits above it.
    clip: { css: 'xpath=(//main//*[@data-slot="card"][.//*[@data-slot="card-description"]])[last()]', pad: 16 },
  },

  // ── Costs ──────────────────────────────────────────────────────────────────
  // Costs tabs are React-state (not URL) — all land on /{prefix}/costs but the
  // tab names are used to distinguish the screenshots.  Automated capture
  // will only get the default Overview tab; remaining tabs need manual interaction.
  {
    name: "costs/overview",
    route: "/{prefix}/activity/costs",
    dependsOn: ["ui/src/pages/Costs.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    readyText: "By agent",
    // the window ends below Pip's row, the fourth agent
    viewport: { width: 1440, height: 912 },
  },
  // Costs moved under Audit: /costs redirects to /activity/costs, whose
  // Overview / Providers / Billers / Finance sub-views are buttons; Budgets is
  // its own Audit tab at /activity/budgets.
  {
    name: "costs/budgets",
    route: "/{prefix}/activity/budgets",
    dependsOn: ["ui/src/pages/Costs.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    readyText: "Raise budget & resume",
    // Below the control-plane tiles: the two incident cards with their budget fields and actions
    // ("Raise budget & resume", "Raise budget"), then the first row of budget policy cards.
    // costs/agent-budget-bar is the summary at the top of the same page.
    viewport: { width: 1440, height: 2200 },
    clip: {
      // the section heading; the first match is the "Active incidents" tile label above it
      css: 'xpath=(//main//*[normalize-space(text())="Active incidents"])[last()]',
      to: [
        { css: 'xpath=(//main//*[@data-slot="card"][.//button[normalize-space()="Raise budget"]])[1]' },
        { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Larkspoon"]][.//*[@data-slot="card-description"]])[last()]' },
      ],
      pad: 16,
      padTop: 10, // below the hairline of the card above
    },
  },
  // Each sub-view is cropped from its own content down (no metric tiles): provider or biller chips
  // and the first two cards, or the Finance ledger and its event list.
  ...[["Providers", "All providers"], ["Billers", "All billers"], ["Finance", "Finance ledger"]].map(([view, anchor]) => ({
    name: `costs/${view.toLowerCase()}`,
    route: "/{prefix}/activity/costs",
    dependsOn: ["ui/src/pages/Costs.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    readyText: "By agent",
    steps: [
      { click: { css: `xpath=//main//button[normalize-space()="${view}"]` } }, { waitMs: 1200 },
      { scrollToTop: { text: anchor } }, { scrollBy: view === "Finance" ? -48 : -24 },
    ],
    // Finance: from above the ledger card's top border to below the first row of biller cards.
    // Providers: ends below the third Anthropic model's bar, above the next divider.
    clip: { css: "main", maxHeight: view === "Finance" ? 722 : view === "Billers" ? 510 : 596 },
    // Billers: a narrower window and a crop below the first row of cards (the chips above list all five billers).
    ...(view === "Billers" ? { viewport: { width: 1180, height: 900 } } : {}),
  })),

  // ── Issues & inbox ─────────────────────────────────────────────────────────
  {
    name: "issues/list",
    route: "/{prefix}/issues",
    readyText: "Fix duplicate grocery items when two people edit the same list",
    dependsOn: ["ui/src/pages/IssueDetail.tsx"],
    themes: ["light", "dark"],
    // the window ends on a row boundary (below "Newsletter draft: week 3")
    viewport: { width: 1440, height: 876 },
  },
  {
    name: "issues/inbox",
    // Coordinator Tasks → Mine (the old /inbox/mine opens the same view).
    route: "/{prefix}/issues?view=mine",
    readyText: "Family Plans landing page",
    dependsOn: ["ui/src/pages/Inbox.tsx"],
    themes: ["light", "dark"],
    // A taller window that ends below the $600 ad-spend approval under "Earlier".
    viewport: { width: 1440, height: 968 },
  },
  {
    name: "issues/detail-chat",
    route: "/{prefix}/issues/{issueId}",
    dependsOn: ["ui/src/pages/IssueDetail.tsx"],
    themes: ["light", "dark"],
    // The issue page opens at the top, where the description and sub-tasks
    // table live; the chat thread this shot is *about* sits below the fold and
    // was almost entirely cropped out. Scrolling to the Chat tab itself is a
    // no-op (it is already just inside a 900px viewport), so scroll to the last
    // message in the thread — that lands the conversation on screen.
    // Nora's 08:50 question, Ada's 08:53 reply and the live run below them.
    readyText: "Working for",
    // fitEnd grows the window until the whole live run sits above the composer (no jump-to-latest button).
    alignTop: { text: "How confident are you about", fitEnd: true },
  },
  // Activity tab — same route, manual tab click needed; captured as a separate target.
  {
    // The Activity tab only exists in the Classic Task Interface (Experimental →
    // Legacy); the flag is flipped for this capture only (capture.mjs).
    name: "issues/detail-activity",
    route: "/{prefix}/issues/{issueId}",
    dependsOn: ["ui/src/pages/IssueDetail.tsx"],
    themes: ["light", "dark"],
    experimental: { enableClassicTaskInterface: true },
    // The page documents Classic: Classic shell, captured last and reset (capture.mjs applyClassicShell).
    classic: true,
    phase: "classic",
    wait: 2500,
    // The Activity feed sits under the description; bring the tab strip to the top of the half frame.
    steps: [{ waitFor: { role: "tab", name: "Activity" } }, { click: { role: "tab", name: "Activity" } }, { waitMs: 1200 },
      { scrollToTop: { role: "tablist" } }, { waitMs: 600 }],
    // ends below the third work-product row, above the next run card
    viewport: { width: 1340, height: 900 }, clip: { css: "main", maxHeight: 630 },
  },
  {
    // coordinator-workspace.md "Use the Classic workspace instead": the same company in the Classic shell,
    // top-left of the window so the Classic sidebar is the subject.
    name: "coordinator/classic-comparison",
    route: "/{prefix}/dashboard",
    dependsOn: ["ui/src/components/Sidebar.tsx", "ui/src/pages/Dashboard.tsx"],
    classic: true,
    phase: "classic",
    wait: 2500,
    viewport: { width: 1100, height: 900 },
  },
  // Checkbox confirmation cards render in the issue thread. Track the owning
  // issue route so the capture pipeline can refresh the documented card.
  {
    name: "interactions/checkbox-confirmation-card",
    // LAR-36 (launch plan) carries Wren's pending checkbox card.
    route: "/{prefix}/issues/{checkboxIssueId}",
    wait: 2500,
    readyText: "Tick the human-only steps that are done",
    // The pending card docks above the composer (the thread keeps a one-line row).
    viewport: { width: 1440, height: 1400 },
    clip: { css: 'xpath=//main//button[normalize-space()="Confirm selection"]/ancestor::div[count(.//*[normalize-space(text())="Tick the human-only steps that are done."]) >= 2][1]', maxHeight: 280, pad: 12 },
    dependsOn: [
      "ui/src/pages/IssueDetail.tsx",
      "ui/src/components/IssueThreadInteractionCard.tsx",
    ],
    themes: ["light", "dark"],
  },

  // ── Projects ───────────────────────────────────────────────────────────────
  {
    name: "projects/list",
    route: "/{prefix}/projects",
    dependsOn: ["ui/src/pages/Projects.tsx"],
    themes: ["light", "dark"],
    readyText: "Grocery Partners",
    clip: { css: "main", maxHeight: 420 },
  },
  {
    name: "projects/issues",
    route: "/{prefix}/projects/{projectId}/issues",
    readyText: "Fix duplicate grocery items when two people edit the same list",
    clip: { css: "main", maxHeight: 684 }, // ends on the divider below LAR-7
    dependsOn: ["ui/src/pages/ProjectDetail.tsx"],
    themes: ["light", "dark"],
  },
  {
    name: "projects/workspaces",
    route: "/{prefix}/projects/{projectId}/workspaces",
    wait: 2000,
    // The URL alone sometimes lands on the Tasks tab, so select the tab as well.
    steps: [{ click: { role: "tab", name: "Workspaces" } }, { waitFor: { text: "LAR-32 list dedupe" } }, { waitMs: 600 }],
    requiredText: "LAR-32 list dedupe",
    // The tab content under the tab bar: LAR-32's execution workspace (service running), main, LAR-22's.
    viewport: { width: 1440, height: 1800 },
    clip: { css: 'xpath=//main//*[@role="tablist"]/ancestor::*[@data-slot="tabs"][1]/following-sibling::div[1]', pad: 16 },
    dependsOn: ["ui/src/pages/ProjectDetail.tsx"],
    themes: ["light", "dark"],
  },
  {
    name: "projects/configuration",
    route: "/{prefix}/projects/{projectId}/configuration",
    dependsOn: ["ui/src/pages/ProjectDetail.tsx"],
    themes: ["light", "dark"],
    readyText: "Source repos",
    viewport: { width: 1440, height: 1400 },
    clip: { css: 'xpath=//main//*[@role="tablist"]/ancestor::*[@data-slot="tabs"][1]/following-sibling::div[1]', maxHeight: 482, pad: 16 } /* ends below the repo URL box */,
  },
  {
    name: "projects/budget",
    // Launch Campaign carries the project budget ($100 lifetime).
    route: "/{prefix}/projects/launch-campaign/budget",
    dependsOn: ["ui/src/pages/ProjectDetail.tsx"],
    themes: ["light", "dark"],
    readyText: "Lifetime budget",
    clip: { css: 'xpath=//main//*[@role="tablist"]/ancestor::*[@data-slot="tabs"][1]/following-sibling::div[1]', pad: 16 },
  },

  // ── Goals ──────────────────────────────────────────────────────────────────
  {
    name: "goals/list",
    route: "/{prefix}/goals",
    dependsOn: ["ui/src/pages/Goals.tsx"],
    themes: ["light", "dark"],
    readyText: "Close the books within 3 working days",
    clip: { css: "main", maxHeight: 420 },
  },
  {
    name: "goals/detail",
    // "Launch Family Plans" (team goal): its agent sub-goal and the linked Family Plans project.
    // The company goal links no projects directly.
    route: "/{prefix}/goals",
    readyText: "Launch Family Plans",
    steps: [{ click: { css: 'xpath=//main//*[normalize-space(text())="Launch Family Plans"]' } }, { waitFor: { text: "Sub-Goals" } }, { waitMs: 1200 }],
    dependsOn: ["ui/src/pages/GoalDetail.tsx"],
    themes: ["light", "dark"],
    viewport: { width: 1180, height: 900 }, // narrower, so the page is not mostly empty width
    clip: { css: "main", maxHeight: 316 },
  },

  // ── Routines ───────────────────────────────────────────────────────────────
  {
    name: "routines/list",
    route: "/{prefix}/routines",
    dependsOn: ["ui/src/pages/Routines.tsx"],
    themes: ["light", "dark"],
  },
  {
    name: "routines/detail",
    // "Weekly plan" (schedule + api triggers); opened from the list.
    route: "/{prefix}/routines",
    readyText: "Weekly plan",
    steps: [{ click: { css: 'xpath=//main//*[normalize-space(text())="Weekly plan"]' } }, { waitFor: { text: "History" } }, { waitMs: 1500 }],
    clip: { css: "main", maxHeight: 516 }, // ends below the Project field
    dependsOn: ["ui/src/pages/RoutineDetail.tsx"],
    themes: ["light", "dark"],
  },

  // ── Execution workspaces ───────────────────────────────────────────────────
  // These point at {executionWorkspaceId} (a real execution workspace seeded via
  // direct DB insert), NOT {workspaceId} (the project's primary workspace). The
  // detail page can only resolve an execution-workspace id.
  {
    name: "workspaces/configuration",
    route: "/{prefix}/execution-workspaces/{executionWorkspaceId}/configuration",
    dependsOn: ["ui/src/pages/ExecutionWorkspaceDetail.tsx"],
    themes: ["light", "dark"],
    readyText: "Branch name",
    clip: { css: "main", maxHeight: 616 }, // ends below the Repo URL field
  },
  {
    name: "workspaces/services",
    route: "/{prefix}/execution-workspaces/{executionWorkspaceId}/services",
    dependsOn: ["ui/src/pages/ExecutionWorkspaceDetail.tsx"],
    themes: ["light", "dark"],
    readyText: "Long-running commands",
    clip: { css: "main", maxHeight: 520 },
  },
  {
    name: "workspaces/runtime-logs",
    route: "/{prefix}/execution-workspaces/{executionWorkspaceId}/runtime-logs",
    dependsOn: ["ui/src/pages/ExecutionWorkspaceDetail.tsx"],
    themes: ["light", "dark"],
    clip: { css: "main", maxHeight: 726 }, // ends below the pnpm install card
  },
  {
    name: "workspaces/issues",
    route: "/{prefix}/execution-workspaces/{executionWorkspaceId}/issues",
    dependsOn: ["ui/src/pages/ExecutionWorkspaceDetail.tsx"],
    themes: ["light", "dark"],
    clip: { css: "main", maxHeight: 420 },
  },

  // ── Adapters ───────────────────────────────────────────────────────────────
  {
    name: "adapters/list",
    route: "/{prefix}/company/settings/instance/adapters",
    dependsOn: ["ui/src/pages/AdapterManager.tsx"],
    themes: ["light", "dark"],
    viewport: { width: 1180, height: 900 },
    clip: { css: "main", maxHeight: 589 }, // ends on the border under the first built-in row
  },
  {
    // Per-agent adapter settings: the Adapter + Configuration cards on a
    // claude_local agent's Harness / Runtime page.
    name: "adapters/detail",
    route: "/{prefix}/agents/{claudeAgentId}/runtime",
    dependsOn: ["ui/src/components/AgentConfigForm.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    readyText: "Thinking effort",
    // The Harness card: harness, auth note, model and thinking effort.
    clip: { css: 'xpath=//main//*[normalize-space(text())="Thinking effort"]/ancestor::div[.//*[normalize-space(text())="Harness"]][1]', pad: 8 },
  },

  // ── Org chart ──────────────────────────────────────────────────────────────
  {
    // /org lands on the Agents list; the tree is the "Org chart view" toggle.
    name: "org/chart",
    route: "/{prefix}/agents/all",
    dependsOn: ["ui/src/pages/OrgChart.tsx"],
    themes: ["light", "dark"],
    // Otto's branch only: his manager card plus his three compact report cards.
    // The view opens fitted to the canvas width; at 1720 wide one "Zoom in" step
    // lands at ~100% with the whole branch still on screen.
    readyText: "Otto",
    viewport: { width: 1720, height: 1400 },
    steps: [
      { click: { role: "button", name: "Org chart view" } }, { waitMs: 1500 },
      { click: { role: "button", name: "Zoom in" } }, { waitMs: 800 },
    ],
    clip: {
      css: 'xpath=//main//*[@data-org-card][.//*[normalize-space()="Otto"]]',
      to: [
        { css: 'xpath=//main//*[@data-org-card][.//*[normalize-space()="Ada"]]' },
        { css: 'xpath=//main//*[@data-org-card][.//*[normalize-space()="Rosa"]]' },
      ],
      // Wide on the left so Ada's connector, which runs round the left of her card, stays in frame; narrow at
      // the top and right, where other branches' lines run 10-14 px outside this branch.
      pad: 24, padTop: 8, maxWidth: 692,
    },
  },

  // ── Skills ─────────────────────────────────────────────────────────────────
  {
    name: "skills/add-skill-dialog",
    route: "/{prefix}/skills",
    dependsOn: ["ui/src/pages/CompanySkills.tsx"],
    themes: ["light", "dark"],
    // Toolbar (search, Sort, Source, scan, New folder, New) plus the first row of cards.
    readyText: "Installed skills",
    clip: { css: "main", maxHeight: 446 }, // ends above the second row of cards
  },
  {
    // A skill's detail page opens on its Files tab (SKILL.md selected).
    name: "skills/file-inventory",
    route: "/{prefix}/skills/{skillId}",
    dependsOn: ["ui/src/pages/CompanySkills.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    readyText: "SKILL.md",
    clip: { css: "main", maxHeight: 700 }, // ends below the Settings link
  },

  // ════════════════════════════════════════════════════════════════════════
  //  Extended coverage (added to refresh the rest of the documented shots).
  //  `steps` run after the page settles; `clip` captures a single element.
  //  Every step is best-effort — see capture.mjs runSteps().
  // ════════════════════════════════════════════════════════════════════════

  // ── Dashboard ───────────────────────────────────────────────────────────────
  // readyText: the first dashboard load paints "No tasks yet" and "No recent agent
  // runs" while its queries are in flight.
  { name: "dashboard/dashboard-overview", route: "/{prefix}/dashboard", dependsOn: ["ui/src/pages/Dashboard.tsx"], readyText: "Recent Activity", wait: 2500 },
  {
    name: "dashboard/agent-status-panel",
    route: "/{prefix}/dashboard",
    readyText: "Recent Activity",
    wait: 2500,
    dependsOn: ["ui/src/pages/Dashboard.tsx"],
    clip: { css: 'xpath=(//*[contains(text(),"Active agents") or contains(text(),"Agents Enabled")]/ancestor::div[contains(@class,"rounded")])[1]' },
  },
  {
    name: "dashboard/activity-feed",
    route: "/{prefix}/dashboard",
    readyText: "Recent Activity",
    wait: 2500,
    dependsOn: ["ui/src/pages/Dashboard.tsx"],
    // The heading's Card is a sibling now, not an ancestor — the old
    // ancestor-div[rounded] xpath matched nothing and fell back to full page.
    // Tall viewport so the whole list is laid out (the crop is limited to the viewport).
    viewport: { width: 1440, height: 2600 },
    clip: { css: 'xpath=//h3[contains(.,"Recent Activity")]/parent::div', pad: 16 },
  },
  {
    name: "dashboard/task-breakdown-panel",
    route: "/{prefix}/dashboard",
    readyText: "Recent Activity",
    wait: 2500,
    dependsOn: ["ui/src/pages/Dashboard.tsx"],
    // Tall viewport so the whole list is laid out (the crop is limited to the viewport).
    viewport: { width: 1440, height: 2600 },
    clip: { css: 'xpath=//h3[contains(.,"Recent Tasks")]/parent::div', pad: 16 },
  },

  // ── Tasks / inbox ─────────────────────────────────────────────────────────
  {
    // "Tasks in various statuses": All tasks filtered to the Family Plans project (each row shows its status;
    // the Coordinator list has no group-by). The filter is browser view state, set through the toolbar.
    name: "tasks/inbox-view",
    readyText: "Fix duplicate grocery items when two people edit the same list",
    route: "/{prefix}/issues?view=all",
    dependsOn: ["ui/src/pages/Issues.tsx", "ui/src/components/IssuesList.tsx", "ui/src/components/IssueFilterPanel.tsx"],
    wait: 2000,
    steps: [
      { click: { css: 'main button[title="Filter"], main button:has-text("Filter")' } },
      { waitMs: 600 },
      { click: { css: '[role="checkbox"][aria-label="Family Plans"]' } },
      { waitMs: 600 },
      { press: "Escape" },
      { waitMs: 400 },
      { waitMs: 1200 },
    ],
    viewport: { width: 1340, height: 760 },
    clip: { css: "main", maxHeight: 682 }, // ends on a row divider
  },
  // The guide says "click Tasks in the sidebar": the Tasks list.
  // Saltmarsh, right after the strategy was approved: the CEO's first five tasks (seed/saltmarsh, phase 3).
  { name: "tasks/inbox-newly-created-tasks", phase: "saltmarsh-tasks", readyText: "Pick a publishing platform and set up the newsletter", route: "/{salPrefix}/issues", dependsOn: ["ui/src/pages/Issues.tsx"], viewport: { width: 1340, height: 900 }, clip: { css: "main", maxHeight: 700 } },
  {
    name: "issues/inbox-blocked",
    // Tasks → Blocked: LAR-35 and LAR-36 grouped under their blocker LAR-32 (in progress, live).
    route: "/{prefix}/issues?view=blocked",
    // The list is short; crop to what <main> draws rather than a mostly empty half frame.
    clipContent: { css: "main", padding: 16 },
    dependsOn: ["ui/src/pages/Inbox.tsx", "ui/src/components/BlockedInboxView.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    readyText: "Regression pass: shared lists on Android",
  },
  { name: "tasks/task-detail-with-comments", phase: "saltmarsh-working", readyText: "Going with Ghost", route: "/{salPrefix}/issues/{salTask1Id}", dependsOn: ["ui/src/pages/IssueDetail.tsx"], wait: 2000,
    alignTop: { text: "Propose a hiring plan: writer and editor", fitEnd: true } }, // the Task created card whole under the header

  // ── Issues ──────────────────────────────────────────────────────────────────
  // issues/my-issues is the same Mine view as issues/inbox: one image serves both embeds.
  {
    // LAR-25's Properties side panel: reviewer Sam, approver You (Nora) with
    // "Approval pending with You", labels, parent LAR-23, workspace branch.
    name: "issues/detail-sidebar", readyText: "Reads well and the art is great",
    route: "/{prefix}/issues/{prefix}-25",
    dependsOn: ["ui/src/pages/IssueDetail.tsx", "ui/src/components/IssueProperties.tsx"],
    wait: 2000,
    viewport: { width: 1440, height: 1100 },
    steps: [
      { click: { role: "button", name: "Show properties" }, optional: true },
      { waitMs: 1000 },
      // An empty side panel opens on its tab picker; pick Properties.
      { click: { css: '[cmdk-item]:has-text("Properties"), [role="option"]:has-text("Properties")' }, optional: true },
      { waitFor: { text: "Approval pending with You" } },
      { waitMs: 800 },
    ],
    clipContent: { css: 'section[aria-label="Side panel"] [role="tabpanel"]', padding: 16 },
  },

  // ── Activity ────────────────────────────────────────────────────────────────
  {
    name: "activity/activity-log-full",
    route: "/{prefix}/activity",
    // Activity.tsx was deleted in v2026.817.0; /activity now renders the merged
    // audit + activity page (and /audit redirects here with ?mode=agents).
    dependsOn: ["ui/src/pages/audit/CompanyActivity.tsx", "ui/src/pages/audit/AuditFeed.tsx"],
    // Half frame: <main> only (no sidebar), ending on a row border.
    viewport: { width: 1340, height: 760 },
    clip: { css: "main", maxHeight: 652 },
  },
  {
    name: "activity/activity-filters",
    route: "/{prefix}/activity",
    dependsOn: ["ui/src/pages/audit/CompanyActivity.tsx", "ui/src/pages/audit/AuditFeed.tsx"],
    // The Action filter open (the page's text describes it): its trigger and the list of action kinds.
    steps: [{ click: { css: 'xpath=//main//button[@role="combobox"][normalize-space()="All actions"]' } }, { waitFor: { role: "listbox" } }, { waitMs: 500 }],
    viewport: { width: 1340, height: 900 },
    // Just the Action field and its menu: wider, the menu would cover the feed rows in mid-word.
    clip: { css: '[role="listbox"]', to: { css: 'xpath=//main//*[@role="toolbar"]//*[normalize-space(text())="Action"]/..' }, pad: 0 },
  },
  {
    name: "activity/activity-filtered-by-agent",
    route: "/{prefix}/activity",
    dependsOn: ["ui/src/pages/audit/CompanyActivity.tsx", "ui/src/pages/audit/AuditFeed.tsx"],
    // The agent filter is a select whose trigger reads "All agents".
    steps: [
      { click: { css: 'xpath=//main//button[@role="combobox"][normalize-space()="All agents"]' } },
      { waitMs: 400 },
      { click: { role: "option", name: "Ada" } },
      { waitMs: 1200 },
    ],
    viewport: { width: 1340, height: 760 },
    clip: { css: "main", maxHeight: 652 }, // ends on a row border
  },

  // ── Org ─────────────────────────────────────────────────────────────────────
  // org/org-chart-view is the same view as org/org-chart-small-team: one image serves both embeds.
  // Agents page in Org chart view, fit to screen: Wren, five managers, six ICs.
  { name: "org/org-chart-small-team", route: "/{prefix}/agents/all", readyText: "Wren", dependsOn: ["ui/src/pages/OrgChart.tsx", "ui/src/pages/Agents.tsx"], steps: [{ click: { role: "button", name: "Org chart view" } }, { waitMs: 1500 }, { click: { role: "button", name: "Fit chart to screen" } }, { waitMs: 1000 }] },
  { name: "org/skills-list", route: "/{prefix}/skills", dependsOn: ["ui/src/pages/CompanySkills.tsx"], viewport: { width: 1340, height: 760 }, clip: { css: "main", maxHeight: 640 } },
  // Note: the workspaces list lives under workspaces/list (same /{prefix}/workspaces
  // route). The former org/execution-workspaces-list duplicate was removed.
  // org/reassign is retired: no docs page embeds it.

  // ── Routines ──────────────────────────────────────────────────────────────
  {
    // "Sentry alert triage" (webhook, Rosa): its History list, LAR-33 and LAR-17, plus the note that two
    // further runs were folded into a task still in progress (coalesced). The routine page has no tabs
    // at this version, and routines are only addressable by id, so open it from the list.
    name: "routines/run-history",
    route: "/{prefix}/routines",
    readyText: "Sentry alert triage",
    dependsOn: ["ui/src/pages/RoutineDetail.tsx"],
    wait: 2000,
    steps: [
      { click: { css: 'main :text("Sentry alert triage")' } },
      { waitFor: { text: "LAR-17" } },
      { waitMs: 800 },
    ],
    clip: { css: 'xpath=//main//h2[normalize-space()="History"]/ancestor::section[1]', pad: 16 },
  },
  {
    // "Weekly plan": the schedule editor that opens from the Repeats row.
    name: "routines/cron-picker",
    route: "/{prefix}/routines",
    readyText: "Weekly plan",
    dependsOn: ["ui/src/pages/RoutineDetail.tsx"],
    themes: ["light", "dark"],
    wait: 2000,
    steps: [
      { click: { css: 'main :text-is("Weekly plan")' } },
      { waitFor: { css: 'button[aria-label^="Change schedule"]' } },
      { click: { css: 'button[aria-label^="Change schedule"]' } },
      { waitFor: { text: "Save schedule" } },
      { waitMs: 900 },
    ],
    // No padding: the schedule row sits right above the popover and would be cut through.
    clip: { css: '[data-slot="popover-content"]:has-text("Save schedule")' },
  },

  // ── Skills ──────────────────────────────────────────────────────────────────
  {
    name: "skills/assign-to-agent",
    route: "/{prefix}/skills/{skillId}",
    dependsOn: ["ui/src/pages/CompanySkills.tsx"],
    // Renamed from "Attach to agents" to "Add to agent".
    // Clicking the picker's plain "3 selected" text takes focus off the filter field (no focus ring) and keeps the picker open.
    steps: [{ click: { role: "button", name: "Add to agent" } }, { waitMs: 800 }, { click: { text: "3 selected" } }, { waitMs: 400 }],
    // <main> with the agent picker open (a crop to the picker itself fails: its box is not found at shot time).
    viewport: { width: 1340, height: 960 },
    clip: { css: "main" },
  },

  // ── Workspaces ──────────────────────────────────────────────────────────────
  { name: "workspaces/list", route: "/{prefix}/workspaces", dependsOn: ["ui/src/pages/Workspaces.tsx"], viewport: { width: 1340, height: 760 }, clip: { css: "main", maxHeight: 614 } }, // ends below the Launch Campaign card

  // ── Settings ────────────────────────────────────────────────────────────────
  { name: "settings/instance-adapters", route: "/{prefix}/company/settings/instance/adapters", dependsOn: ["ui/src/pages/AdapterManager.tsx"],
    // The built-in adapters list only: from its heading (below the empty External Adapters box) to the row border
    // under the sixth adapter (the list runs to 16+ rows).
    viewport: { width: 1180, height: 1200 },
    clip: { css: 'xpath=//main//*[normalize-space(text())="Built-in Adapters"]',
      to: { css: 'xpath=(//main//*[normalize-space(text())="Built-in Adapters"])/following::*[contains(@class,"rounded")][1]' }, pad: 16, maxHeight: 456 } },

  // ── Costs ─────────────────────────────────────────────────────────────────
  {
    // The five metric tiles (API spend, Subscriptions, Budget, Recorded charges, Finance events), so the
    // shot differs from costs/overview, which is the whole page.
    name: "costs/costs-dashboard-overview",
    route: "/{prefix}/activity/costs",
    dependsOn: ["ui/src/pages/Costs.tsx"],
    wait: 2000,
    readyText: "$220.00",
    clip: { css: `xpath=(//main//div[.//*[contains(translate(normalize-space(text()),"apisend","APISEND"),"API SPEND")]][.//*[contains(translate(normalize-space(text()),"financevts","FINANCEVTS"),"FINANCE EVENTS")]])[last()]`, pad: 16 },
  },
  // Budget policy cards live on Audit → Budgets. Each shot clips one card by
  // its title; incident cards share the title, so take the last match (the
  // policy cards render after the incidents).
  // costs/agent-budget-field is the same card as costs/agent-budget-50pct: one image serves both embeds.
  {
    name: "costs/company-budget-field",
    route: "/{prefix}/activity/budgets",
    dependsOn: ["ui/src/pages/Costs.tsx", "ui/src/components/BudgetPolicyCard.tsx"],
    wait: 2000,
    // Larkspoon's spend budget card ("Monthly UTC budget"), not its attempted-run cap card ("… attempted-run cap"),
    // which sits after it under Organization Budgets since v2026.1221.0.
    scrollTo: { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Larkspoon"]][.//*[@data-slot="card-description" and not(contains(., "attempted-run"))]])[last()]' },
    // padTop 6: the section description sits just above the card
    clip: { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Larkspoon"]][.//*[@data-slot="card-description" and not(contains(., "attempted-run"))]])[last()]', pad: 16, padTop: 6 },
  },
  {
    // "By agent" card on Audit → Costs: Otto's row expanded into per-model lines (Opus and Sonnet).
    name: "costs/per-run-cost-detail",
    route: "/{prefix}/activity/costs",
    dependsOn: ["ui/src/pages/Costs.tsx"],
    wait: 2000,
    steps: [
      { click: { css: 'xpath=//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="By agent"]]//div[contains(@class,"cursor-pointer")][.//*[normalize-space()="Otto"]]' } },
      { waitMs: 800 },
      { scrollTo: { css: 'xpath=//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="By agent"]]//div[contains(@class,"cursor-pointer")][.//*[normalize-space()="Otto"]]/..' } },
      { waitMs: 400 },
    ],
    // Just Otto's expanded row; the whole card is 13 agents tall. A 1240 px window keeps the row narrow, and an
    // 8 px margin stays inside the gap to the neighbouring rows.
    viewport: { width: 1240, height: 900 },
    clip: { css: 'xpath=//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="By agent"]]//div[contains(@class,"cursor-pointer")][.//*[normalize-space()="Otto"]]/..', pad: 6 },
  },
  // Budget-utilisation states.
  // costs/agent-budget-bar's caption is the Budgets tab overview itself.
  // The overview: the control-plane counters and the heads of the two incident cards (Felix's hard stop, Pip's
  // warning), ending below Pip's spend line, above the New budget fields and actions that costs/budgets shows.
  { name: "costs/agent-budget-bar", route: "/{prefix}/activity/budgets", dependsOn: ["ui/src/pages/Costs.tsx"], wait: 2000, readyText: "work continues",
    clip: { css: 'xpath=(//main//*[@data-slot="card"][.//*[normalize-space(text())="Budget control plane"]])[last()]',
      to: { css: 'xpath=(//main//*[contains(normalize-space(.),"work continues")])[last()]' }, pad: 16 } },
  // Real agents in each state: Ada 52.4% (healthy), Pip 82.4% (warning), Felix 100.3% (paused).
  { name: "costs/agent-budget-50pct", route: "/{prefix}/activity/budgets", dependsOn: ["ui/src/components/BudgetPolicyCard.tsx"], wait: 2000, scrollTo: { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Ada"]][.//*[@data-slot="card-description"]])[last()]' }, clip: { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Ada"]][.//*[@data-slot="card-description"]])[last()]', pad: 16, padTop: 6 } },
  { name: "costs/agent-budget-80pct-warning", route: "/{prefix}/activity/budgets", dependsOn: ["ui/src/components/BudgetPolicyCard.tsx"], wait: 2000, scrollTo: { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Pip"]][.//*[@data-slot="card-description"]])[last()]' }, clip: { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Pip"]][.//*[@data-slot="card-description"]])[last()]', pad: 16, padTop: 6 } },
  { name: "costs/agent-budget-100pct-paused", route: "/{prefix}/activity/budgets", dependsOn: ["ui/src/components/BudgetPolicyCard.tsx"], wait: 2000, scrollTo: { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Felix"]][.//*[@data-slot="card-description"]])[last()]' }, clip: { css: 'xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Felix"]][.//*[@data-slot="card-description"]])[last()]', pad: 16, padTop: 6 } },

  // ── Agents — new-agent form + config interactions ───────────────────────────
  {
    name: "agents/new-agent-name-role",
    route: "/{prefix}/agents/new",
    dependsOn: ["ui/src/components/new-agent/AgentBasicsDialog.tsx"],
    steps: [{ fill: { placeholder: "e.g. Darnold" }, value: "Quinn" }, { press: "Tab" }, { waitMs: 400 }],
    // The dialog sits over an empty page; crop to its own edges (padding shows the overlay, grey only in light).
    shell: false,
    clip: { css: '[data-slot="dialog-content"]' },
  },
  // agents/new-agent-reports-to-field and agents/budget-and-heartbeat-fields are retired: no docs page embeds them.
  {
    name: "agents/adapter-type-dropdown",
    route: "/{prefix}/agents/new",
    dependsOn: ["ui/src/components/new-agent/AgentBasicsDialog.tsx"],
    // v2026.1012.0: /agents/new opens a two-step dialog (1. Name → 2. Adapter);
    // the adapter "dropdown" is now a grid of adapter tiles on step 2.
    steps: [
      { fill: { placeholder: "e.g. Darnold" }, value: "Quinn" },
      { click: { role: "button", name: "Choose adapter" } },
      { waitFor: { text: "Choose an adapter" } },
      { waitMs: 600 },
    ],
    // "Choose adapter" saves a name-only draft agent; capture.mjs retires drafts named Quinn after the shot.
    // A tall viewport lets the dialog show the whole adapter grid.
    shell: false,
    viewport: { width: 1440, height: 1300 },
    clip: { css: '[data-slot="dialog-content"]' },
  },
  {
    // The new-agent flow only reaches its Configure step after a live provider
    // connection succeeds (impossible in the isolated instance), so the filled
    // Claude Code form is shot on a seeded claude_local agent's Harness /
    // Runtime page, scrolled so the Adapter section (type, model, effort) and
    // the Configuration block are both in frame.
    name: "agents/claude-local-config-filled",
    route: "/{prefix}/agents/{claudeAgentId}/runtime",
    dependsOn: ["ui/src/components/AgentConfigForm.tsx", "ui/src/adapters/claude-local/config-fields.tsx"],
    wait: 2000,
    steps: [{ scrollTo: { text: "Thinking effort" } }, { waitMs: 500 }],
    // Both columns of the runtime panel: harness, auth, model, thinking effort, permission mode, environment.
    // Unlike agents/configuration it runs on to the filled Environment variables card and ends under it.
    viewport: { width: 1440, height: 1400 },
    clip: { css: 'xpath=(//main//div[.//*[normalize-space(text())="Harness"]][.//*[normalize-space(text())="Environment override"]])[last()]', pad: 16, maxHeight: 814 },
  },
  {
    name: "agents/codex-local-config",
    route: "/{prefix}/agents/{codexAgentId}/runtime",
    dependsOn: ["ui/src/components/AgentConfigForm.tsx", "ui/src/adapters/codex-local/config-fields.tsx"],
    wait: 2000,
    steps: [{ scrollTo: { text: "Thinking effort" } }, { waitMs: 500 }],
    // The Harness card: harness, auth, model, thinking effort (a legacy Codex agent leaves the other card empty).
    clip: { css: 'xpath=//main//*[normalize-space(text())="Thinking effort"]/ancestor::div[.//*[normalize-space(text())="Harness"]][1]', pad: 8 },
  },
  // agents/http-adapter-config is retired (HTTP is an internal, coming-soon adapter);
  // agents/heartbeat-toggle-enabled and -disabled are retired: no docs page embeds them.
  // Wren (CEO): heartbeat and chat runs, half frame.
  { name: "agents/agent-detail-run-history", route: "/{prefix}/activity/runs?agentId={managerAgentId}", dependsOn: ["ui/src/pages/AgentDetail.tsx"], wait: 2000, viewport: { width: 1340, height: 760 }, clip: { css: "main", maxHeight: 636 } }, // ends on a row border
  // Saltmarsh's CEO just after the wizard hired it, before its first run (seed/saltmarsh, phase 2a).
  { name: "agents/agent-detail-idle", phase: "saltmarsh-ceo", route: "/{salPrefix}/agents/{salCeoAgentId}", dependsOn: ["ui/src/pages/AgentDetail.tsx"], wait: 2000,
    // Half frame ending below the whole suggested-task card (three rows).
    viewport: { width: 1340, height: 900 }, steps: [{ waitMs: 1500 }], clip: { css: "main", maxHeight: 748 } },
  {
    name: "agents/test-environment-fail",
    // The "Test your agent" card on Rosa's (Cursor) Harness / Runtime page. The
    // isolated instance answers every agent CLI with a stub that exits 127, so the
    // real check fails with the product's generic "Couldn't connect" result.
    route: "/{prefix}/agents/rosa/runtime",
    dependsOn: ["ui/src/components/RuntimeTestCard.tsx", "ui/src/components/AgentConfigForm.tsx"],
    wait: 2000,
    steps: [
      { click: { role: "button", name: "Run test" } },
      { waitMs: 6000 },
      { waitFor: { text: "Couldn't connect" } },
      // Test details opens on its own after a failed test.
      { scrollTo: { css: '[aria-label="Runtime test"]' } },
      { waitMs: 600 },
    ],
    // The card from its title down to the failed "Cursor version probe failed." line; the 10 px pad is less than
    // the 12 px gap to the cards above. maxHeight ends the frame 6 px below that line, above the probe's detail
    // (the stub CLI's "docs screenshots: the real agent CLI is disabled", shown since v2026.1221.0) and its hint.
    clip: { css: '[aria-label="Runtime test"]', pad: 10, maxHeight: 272 },
  },
  // Saltmarsh before the CEO exists (seed/saltmarsh, phase 1).
  { name: "agents/agents-list-empty", phase: "saltmarsh-empty", route: "/{salPrefix}/agents/all", dependsOn: ["ui/src/pages/Agents.tsx"], viewport: { width: 1340, height: 900 }, clip: { css: "main", maxHeight: 440 } },

  // ── Onboarding ──────────────────────────────────────────────────────────────
  {
    name: "onboarding/sidebar-new-company-button",
    route: "/{prefix}/dashboard",
    dependsOn: ["ui/src/components/SidebarCompanyMenu.tsx"],
    // The switcher is labelled "Open <Company> organization switcher" (was
    // "company switcher" before the company → organization rename).
    steps: [{ click: { role: "button", name: /(organization|company) switcher/i } }, { waitMs: 700 }],
    clip: { css: '[data-slot="dropdown-menu-content"]', pad: 16, maxWidth: 264 }, // ends on the menu's right border
  },
  {
    // Captured pre-seed: the company-less instance redirects to /onboarding,
    // so the wizard's empty step 1 is reachable directly (see run.mjs phase 3.5).
    name: "onboarding/new-company-modal-empty",
    phase: "pre-seed",
    route: "/onboarding",
    // the company-less wizard renders outside the app layout (no <main>)
    shell: false,
    dependsOn: ["ui/src/components/OnboardingWizard.tsx"],
    // Tab moves focus off the name field (no focus ring); crop to the wizard's content column (it has its own padding).
    steps: [{ waitFor: { text: "You can always change this later" } }, { press: "Tab" }, { waitMs: 300 }],
    clip: { css: '[data-testid="onboarding-wizard"] div.mx-auto.my-auto' },
  },
  {
    // Where the wizard lands: the chat with Saltmarsh's new CEO, its welcome message and the
    // "What would you like to do first?" card (seed/saltmarsh, phase 2a).
    name: "chat/onboarding-welcome",
    phase: "saltmarsh-ceo",
    route: "/{salPrefix}/chats/{salCeoAgentId}",
    readyText: "What would you like to do first?",
    dependsOn: ["ui/src/pages/AgentChat.tsx", "ui/src/components/task-chat/TaskChatInteractionCard.tsx"],
    wait: 2500,
  },

  // ── Approvals (seeded through the API in seed/larkspoon/03-features) ────────
  // Pending, newest first: AP2 hire Juno, AP1 CEO strategy, AP4 Felix's budget override, AP3 $600 ad spend.
  { name: "approvals/approvals-list", route: "/{prefix}/approvals/pending", readyText: "Partnerships Lead", dependsOn: ["ui/src/pages/Approvals.tsx", "ui/src/components/ApprovalCard.tsx"] },
  // The Pending / All tabs above the first pending card (Juno's hire); <main> only, cut below that card.
  { name: "approvals/queue-filters", route: "/{prefix}/approvals/pending", readyText: "Partnerships Lead", dependsOn: ["ui/src/pages/Approvals.tsx"], viewport: { width: 1340, height: 522 }, clip: { css: "main" } },
  // Saltmarsh's first strategy, pending (seed/saltmarsh, phase 2).
  { name: "approvals/approvals-queue-strategy", phase: "saltmarsh-strategy", readyText: "First month: weekly rhythm, newsletter, podcast pilot", route: "/{salPrefix}/approvals/pending", dependsOn: ["ui/src/pages/Approvals.tsx", "ui/src/components/ApprovalPayload.tsx"], viewport: { width: 1340, height: 900 }, clip: { css: "main", maxHeight: 545 } },
  { name: "approvals/approve-reject-buttons", phase: "saltmarsh-strategy", readyText: "First month: weekly rhythm", route: "/{salPrefix}/approvals/{salStrategyApprovalId}", dependsOn: ["ui/src/pages/ApprovalDetail.tsx"],
    clip: { role: "button", name: "Approve", to: { css: 'xpath=//main//button[normalize-space()="Request revision"]' }, pad: 12 } },
  // AP2 (Wren asks to hire Juno, Partnerships Lead): the request card with Approve / Reject / Request revision.
  {
    name: "approvals/approve-reject-revision-buttons", route: "/{prefix}/approvals/{hireApprovalId}", readyText: "Partnerships Lead",
    dependsOn: ["ui/src/pages/ApprovalDetail.tsx"],
    clip: { css: 'xpath=(//main//div[.//button[normalize-space()="Request revision"]][.//*[normalize-space()="Requested by"]])[last()]', pad: 16 },
  },
  // The whole AP2 detail (request card and empty comments), cropped to what <main> draws.
  {
    name: "approvals/hire-approval-detail", route: "/{prefix}/approvals/{hireApprovalId}", readyText: "Partnerships Lead",
    dependsOn: ["ui/src/components/ApprovalPayload.tsx", "ui/src/pages/ApprovalDetail.tsx"],
    // The block holding the request card and the comments card, with room around their borders.
    clip: { css: 'xpath=(//main//div[.//button[normalize-space()="Post comment"]][.//*[normalize-space()="Requested by"]])[last()]', pad: 16 },
  },
  { name: "approvals/strategy-approval-detail", phase: "saltmarsh-strategy", readyText: "First month: weekly rhythm", route: "/{salPrefix}/approvals/{salStrategyApprovalId}", dependsOn: ["ui/src/components/ApprovalPayload.tsx", "ui/src/pages/ApprovalDetail.tsx"], viewport: { width: 1340, height: 900 }, clip: { css: "main", maxWidth: 816, maxHeight: 668 } },
  // AP5: Lena's hire, approved twelve days ago with a decision note, linked LAR-15, as the page normally reads
  // (the "Approval confirmed" banner only shows straight after the click).
  {
    name: "approvals/approved-approval", route: "/{prefix}/approvals/{approvedApprovalId}", readyText: "Content & Social Writer",
    dependsOn: ["ui/src/pages/ApprovalDetail.tsx"],
    // The request card and the comments card, with room around their borders.
    clip: { css: 'xpath=(//main//div[.//button[normalize-space()="Post comment"]][.//*[contains(normalize-space(),"Content & Social Writer")]])[last()]', pad: 16 },
  },

  // ── Real process-adapter runs (no LLM — the process adapter runs a shell cmd) ─
  {
    name: "agents/run-transcript-view",
    // Saltmarsh CEO's first heartbeat (seed/saltmarsh, phase 2).
    phase: "saltmarsh-strategy",
    route: "/{salPrefix}/agents/{salCeoAgentId}/runs/{salFirstRunId}",
    viewport: { width: 1340, height: 900 }, clip: { css: "main", maxHeight: 710 }, // ends below a paragraph
    dependsOn: ["ui/src/components/transcript/RunTranscriptView.tsx", "ui/src/pages/AgentDetail.tsx"],
    wait: 2000,
    // Top of the page in both themes: agent header, run summary and the first transcript events.
    steps: [{ waitFor: { text: /^Transcript \(/ } }, { waitMs: 1500 }, { scrollBy: -5000 }, { waitMs: 600 }],
  },
  // Saltmarsh's CEO: its first heartbeat finished, the second still running (seed/saltmarsh, phase 3).
  { name: "agents/run-history-in-progress", phase: "saltmarsh-strategy", route: "/{salPrefix}/activity/runs?agentId={salCeoAgentId}", dependsOn: ["ui/src/pages/AgentDetail.tsx"], wait: 2000, viewport: { width: 1340, height: 900 }, clip: { css: "main", maxHeight: 540 } },
  // agents/agent-status-running is retired: the live state is covered by agents/list,
  // agents/dashboard and dashboard/dashboard-overview.
  // agents/test-environment-success is dropped: offline, every agent CLI is a stub, so no
  // adapter's test can pass ("Connection successful" is unreachable in the isolated instance).

  // ── Approval revision (the detail page's note/comment box) ──────────────────
  {
    name: "approvals/revision-request-input",
    phase: "saltmarsh-strategy",
    route: "/{salPrefix}/approvals/{salStrategyApprovalId}",
    dependsOn: ["ui/src/pages/ApprovalDetail.tsx"],
    steps: [
      { fill: { css: "textarea" }, value: "Start the podcast pilot in month two. Newsletter first." },
      { waitMs: 400 },
    ],
    // The strategy card and, under it, the note in the comments box (Request revision itself takes no text).
    clip: { css: "textarea", up: 2, pad: 16 },
  },

  // ── Adapter "health" — the adapter rows (type · package · N models) ─────────
  {
    name: "adapters/health",
    route: "/{prefix}/company/settings/instance/adapters",
    dependsOn: ["ui/src/pages/AdapterManager.tsx"],
    wait: 1500,
    // A narrower window keeps the list near the docs column width.
    viewport: { width: 1060, height: 2400 },
    // Just the Built-in Adapters list (adapters/list is the whole page).
    clip: { css: 'xpath=(//*[normalize-space()="Built-in Adapters"]/ancestor::section[1])', pad: 16 },
  },

  // ── CLI auth & board claim ─────────────────────────────────────────────────
  // These require dynamic IDs generated at demo time and are not in seed-ids.json
  // (ephemeral CLI interactions) — capture is skipped when the IDs are absent.
  //
  // ── Left manual on purpose ──────────────────────────────────────────────────
  //   dashboard/dashboard-overview-annotated — hand-annotated; the doc page is
  //     re-pointed to the freshly captured dashboard/dashboard-overview instead.

  // ── v2026.707.0: Work Timeline ──────────────────────────────────────────────
  // Audit → Timeline. "overview" frames the seeded work periods; "handoff"
  // hovers a run that another agent handed over, so the hand-off connector draws.
  {
    name: "work-timeline/work-timeline-overview",
    // /timeline redirects to Audit → Timeline. The page asks for seven days (D-6 00:00 to D0 23:59:59) and the
    // server ends the window at its own "now". TIMELINE_NOW ends it at the story's "now" instead, so the chart
    // and the Run time total (live runs count up to the window's end) are the same at any capture time.
    // Zoom in, then scroll to the end: the chart shows the last day of work up to "now".
    route: "/{prefix}/activity/timeline",
    readyText: "Work Timeline",
    wait: 2000,
    pinJson: TIMELINE_NOW,
    steps: [
      ...Array.from({ length: 7 }, () => ({ click: { role: "button", name: "Zoom in" } })),
      { waitMs: 800 },
      { scrollXTo: { testid: "work-timeline-scroll", fraction: 1, at: 1 } },
      { waitMs: 800 },
    ],
    clip: { css: "main", maxHeight: 748 }, // stops above the overview strip (it overflows its card on the right)
    dependsOn: ["ui/src/pages/Timeline.tsx", "ui/src/api/workTimeline.ts", "server/src/services/work-timeline.ts"],
  },
  {
    name: "work-timeline/work-timeline-handoff",
    route: "/{prefix}/activity/timeline",
    readyText: "Work Timeline",
    wait: 2000,
    pinJson: TIMELINE_NOW, // the window is then 153.67 h long (D-6 00:00 to D0 09:40)
    // Otto hands LAR-35 to Rosa (D-1 09:30). Hover Rosa's LAR-35 run (D-1 09:56, 129.9 h into the window):
    // the timeline draws the hand-off connector from Otto's last run before it (D-4 15:53, 63.9 h). Zoom in only
    // as far as keeps both runs on screen, centred between them.
    steps: [
      ...Array.from({ length: 3 }, () => ({ click: { role: "button", name: "Zoom in" } })),
      { waitMs: 800 },
      { scrollXTo: { testid: "work-timeline-scroll", fraction: 101 / 153.67, at: 0.5 } }, // the first day's label scrolled out whole
      { waitMs: 800 },
      { hover: { css: '[data-run-id="{handoffRunId}"]' } },
      { waitFor: { css: '[data-testid="timeline-connector"]' } },
      { waitMs: 600 },
    ],
    clip: { css: "main", maxHeight: 714 }, // ends under Iris's row; stops above the overview strip (it overflows its card on the right)
    dependsOn: ["ui/src/pages/Timeline.tsx", "server/src/services/work-timeline.ts"],
  },

  // ── v2026.707.0: User-specific secrets / secret scopes ──────────────────────
  // Route "company/settings/secrets" (Secrets.tsx) with user-secret tabs/dialogs
  // under ui/src/pages/secrets/. The definition/value/dispatch-check shots need a
  // tab click and seeded user-secret state. Larkspoon's user-scoped secret (Figma token) lists with an
  // "Each user" badge next to the organization secrets.
  {
    name: "secrets/user-secret-definition",
    route: "/{prefix}/company/settings/secrets",
    dependsOn: ["ui/src/pages/Secrets.tsx", "ui/src/pages/secrets/UserSecretDefinitionsTab.tsx"],
    wait: 2000,
    readyText: "Figma token",
    // The secrets table: Figma token is the one "Each user" secret among the organization secrets.
    clip: { css: 'xpath=(//main//div[.//*[normalize-space(text())="Provided by"]][.//*[normalize-space(text())="Used by"]][.//*[contains(text(),"Managed by Paperclip")]])[last()]' },
  },
  {
    name: "secrets/per-user-value-entry",
    route: "/{prefix}/company/settings/secrets",
    dependsOn: ["ui/src/pages/Secrets.tsx", "ui/src/pages/secrets/SetMyUserSecretDialog.tsx", "ui/src/pages/secrets/MyUserSecretsTab.tsx"],
    wait: 2000,
    steps: [
      { click: { role: "tab", name: "My secrets" } },
      { waitMs: 800 },
      { click: { role: "button", name: "Set value" } },
      { waitMs: 900 },
      { press: "Tab" }, { waitMs: 200 }, // off the autofocused value field: no focus ring
    ],
    clip: { css: '[data-slot="dialog-content"]', pad: 0 },
  },
  {
    // Pip needs the per-user FIGMA_TOKEN, which Nora has not set, so a new task for Pip
    // shows the "Set your user secrets" check in the new-task dialog.
    name: "secrets/dispatch-check",
    route: "/{prefix}/agents/pip",
    dependsOn: ["ui/src/pages/secrets/MissingUserSecretsBanner.tsx", "ui/src/components/NewIssueDialog.tsx"],
    wait: 2000,
    steps: [{ click: { css: 'main button:has-text("New task")' } }, { waitFor: { text: "Set your user secrets" } }, { waitMs: 600 }],
    // Light draws a 1px border round the composer that dark does not; cap at the dark height so both match.
    // Starts at the composer's top border, below the Project bar and the page behind the dialog's corner.
    clip: { css: '[data-slot="dialog-content"]', pad: 0, padTop: -44, maxHeight: 253 },
  },

  // ── Experimental feature surfaces (docs/experimental/*) ─────────────────────
  // The seed enables the gating flags, so these routes render
  // their real content rather than the disabled stubs.
  {
    name: "experimental/environments",
    route: "/{prefix}/company/settings/instance/environments",
    dependsOn: ["ui/src/pages/CompanyEnvironments.tsx"],
    // Two rows on an otherwise empty page: crop to what <main> draws, in a narrower window (less empty middle).
    viewport: { width: 1000, height: 900 },
    clipContent: { css: "main", padding: 16 },
  },
  {
    // cloud-sync.md: at this version the old Cloud upstream address redirects to the Export page (App.tsx).
    name: "experimental/cloud-upstream",
    route: "/{prefix}/company/settings/cloud-upstream",
    dependsOn: ["ui/src/App.tsx", "ui/src/pages/CompanyExport.tsx"],
    themes: ["light", "dark"],
    readyText: "Package files",
    clip: { css: "main", maxHeight: 700 },
  },
  {
    name: "experimental/file-viewer-browse",
    // Opens LAR-32's worktree README in the file viewer's side-panel tab. The viewer only mounts with
    // the instance flag on (IssueDetail: enableExperimentalFileViewer).
    route: "/{prefix}/issues/{issueId}?file=README.md&workspace=execution&workspaceId={executionWorkspaceId}",
    experimental: { enableExperimentalFileViewer: true },
    // The side panel starts closed; open it and wait for the README to render in its file tab.
    steps: [{ click: { role: "button", name: "Show properties" } }, { waitFor: { text: "iOS, Android and web clients" } }],
    dependsOn: ["ui/src/components/task-side-panel/TaskWorkspaceFilePanel.tsx", "ui/src/components/WorkspaceFileBrowser.tsx"],
    wait: 3000,
    requiredText: "Larkspoon app",
  },
  {
    name: "experimental/external-objects",
    route: "/{prefix}/issues/{externalObjectIssueId}",
    dependsOn: ["ui/src/components/ExternalObjectPill.tsx", "ui/src/components/IssueRelatedWorkPanel.tsx"],
    experimental: { enableExternalObjects: true },
    // The PR is a cached row with no refresh due; never let a click reach GitHub.
    block: "/api/issues/[^/]+/external-objects/refresh",
    wait: 2000,
    // Ada's message with the larkspoon/app#418 pill; a 1240 px window keeps the crop narrow.
    viewport: { width: 1240, height: 900 },
    steps: [{ waitFor: { text: "Draft PR is up" } }, { waitMs: 600 }],
    alignTop: { text: "Draft PR is up" },
    clip: { css: 'xpath=//main//*[@data-thread-anchor][.//*[contains(normalize-space(.),"Draft PR is up")]][last()]', pad: 16 },
  },
  {
    name: "experimental/server-info",
    route: "/{prefix}/dashboard",
    dependsOn: ["ui/src/components/SidebarServerInfo.tsx", "ui/src/components/SidebarAccountMenu.tsx"],
    // The Server section only renders with its flag on (SidebarServerInfo: enableServerInfoDebugView).
    experimental: { enableServerInfoDebugView: true },
    steps: [{ click: { role: "button", name: "Open account menu" } }, { waitMs: 800 }],
    clip: { css: 'xpath=(//*[@role="menu" or @role="dialog" or contains(@data-slot,"content")][.//*[normalize-space(text())="Documentation"]])[last()]', pad: 16, maxWidth: 264 }, // ends on the menu's right border
  },

  // ── Decisions (docs/guides/day-to-day/decisions.md) ─────────────────────────
  // New in v2026.817.0. The whole surface is gated on `enableDecisions`, which
  // the seed turns on; Larkspoon's decisions D1–D13 come from seed/larkspoon/03-features.
  //
  // These pages resolve their gate from an async experimental-settings fetch,
  // and the sidebar/feed paint in two passes — a 1200 ms settle reliably caught
  // the pre-flag render. Hence the longer `wait` on every target here.
  // At this version /decisions is the Coordinator Inbox card feed. Its default "Assigned to you" filter
  // hides agent decisions with no owner yet (D1-D3), so the feed shots switch it to "All assignees".
  {
    name: "decisions/queue-overview",
    route: "/{prefix}/decisions",
    dependsOn: ["ui/src/pages/WhatNeedsMe.tsx", "ui/src/components/AttentionQueueRow.tsx"],
    wait: 4000,
    readyText: "Refund $6.99 to 2 families via Stripe?",
    steps: [
      { click: { css: 'button[aria-label^="Filter decisions by assignee"]' } },
      { waitMs: 500 },
      { click: { role: "menuitem", name: "All assignees" } },
      { waitFor: { text: "Give the 14 affected families a free month ($97.86)?" } },
      { waitMs: 1200 },
    ],
    // A taller window that ends below the fourth card, so the queue shows more than Hal's two cards.
    viewport: { width: 1440, height: 1348 },
  },
  {
    // D1, Wren's decision from LAR-36, as one Inbox card.
    name: "decisions/decision-card",
    route: "/{prefix}/decisions",
    dependsOn: [
      "ui/src/components/DecisionCard.tsx",
      "ui/src/components/DecisionResolver.tsx",
      "ui/src/components/AttentionQueueRow.tsx",
    ],
    wait: 4000,
    readyText: "Refund $6.99 to 2 families via Stripe?",
    steps: [
      { click: { css: 'button[aria-label^="Filter decisions by assignee"]' } },
      { waitMs: 500 },
      { click: { role: "menuitem", name: "All assignees" } },
      { waitFor: { text: "If the sync fix isn't verified by 18:00 today" } },
      { scrollTo: { text: "If the sync fix isn't verified by 18:00 today" } },
      { waitMs: 1000 },
    ],
    clip: { css: 'xpath=//article[@data-attention-card][.//h2[contains(., "verified by 18:00 today")]]', pad: 12 },
  },
  {
    // The triage strip (decide-by chips, queues, snooze) opens under a row on the queue page.
    name: "decisions/triage-chips",
    route: "/{prefix}/decisions/queues/{decisionQueueKey}",
    dependsOn: ["ui/src/components/DecisionTriageStrip.tsx", "ui/src/components/DecisionDateChips.tsx"],
    wait: 4000,
    readyText: "verified by 18:00 today",
    viewport: { width: 1440, height: 1100 },
    steps: [
      { click: { css: '[data-attention-row]:has-text("verified by 18:00 today") button:has-text("See more")' } },
      { waitFor: { text: "When to decide" } },
      { scrollTo: { text: "When to decide" } },
      { waitMs: 1000 },
    ],
    // ancestor::div[2] is the strip's own bordered panel (expiry, chips, queues, snooze).
    clip: { css: 'xpath=//*[contains(text(),"When to decide")]/ancestor::div[2]', pad: 16 },
  },
  {
    // The queue page toolbar with its Filter menu open.
    name: "decisions/toolbar-filters",
    route: "/{prefix}/decisions/queues/{decisionQueueKey}",
    dependsOn: ["ui/src/components/DecisionsToolbar.tsx", "ui/src/components/DecisionDateChips.tsx"],
    wait: 4000,
    readyText: "verified by 18:00 today",
    steps: [{ click: { css: 'main button[aria-label="Filter"]' } }, { waitMs: 900 }],
    // Cut below the first decision card; a 1100 px window keeps the content column full.
    viewport: { width: 1100, height: 600 },
    clip: { css: "main" },
  },
  {
    name: "decisions/named-queue",
    route: "/{prefix}/decisions/queues/{decisionQueueKey}",
    dependsOn: ["ui/src/pages/DecisionQueuePage.tsx", "ui/src/components/DecisionQueueRail.tsx"],
    wait: 4000,
    readyText: "verified by 18:00 today",
    // Tall enough for both cards; the crop ends below the second card's border (a content crop measures only
    // text and icons, so it stopped above the card's bottom padding). A 1240 px window keeps it narrow.
    viewport: { width: 1240, height: 1100 },
    clip: { css: "main", maxHeight: 790 },
  },
  {
    // Inbox → History: the decision history list (decided, answered, approved, rejected).
    name: "decisions/history-curtains",
    route: "/{prefix}/decisions",
    dependsOn: ["ui/src/components/DecisionHistoryPanel.tsx", "ui/src/pages/WhatNeedsMe.tsx"],
    wait: 4000,
    readyText: "Refund $6.99 to 2 families via Stripe?",
    steps: [
      { click: { css: 'main :text-is("History")' } },
      { waitFor: { text: "Decision history" } },
      { waitMs: 1500 },
    ],
    // Cut below the fourth history card; the narrower window drops the empty right-hand band.
    viewport: { width: 1180, height: 748 },
    clip: { css: "main" },
  },
  {
    name: "decisions/empty-state",
    // Saltmarsh before it has an agent has no attention items at all — the only place
    // "You're all caught up" is reachable without emptying the demo board.
    route: "/{salPrefix}/decisions",
    // Saltmarsh before anything needs the board (seed/saltmarsh, phase 1). In Coordinator /decisions is the
    // Inbox; its zero state reads "You're caught up." Half frame. The page is empty by design, so the
    // blank-image check is relaxed (readyText still proves the zero state rendered).
    phase: "saltmarsh-empty",
    minContent: 0.004,
    viewport: { width: 1340, height: 900 }, clip: { css: "main", maxHeight: 600 },
    readyText: "You're caught up",
    dependsOn: ["ui/src/components/coordinator/CoordinatorNeedsYou.tsx"],
    wait: 4000,
  },

  // ── Status cards (docs/experimental/status-cards.md) ────────────────────────
  // Gated on `enableStatusCards` + a `ready` built-in Summarizer; both are set
  // up by the seed. Cards carry a real compiled query and a written summary, so
  // the tiles render Fresh rather than an endless "Setting up".
  {
    name: "status-cards/board",
    route: "/{prefix}/status",
    dependsOn: ["ui/src/pages/StatusCards/index.tsx", "ui/src/pages/StatusCards/StatusCardTile.tsx"],
    wait: 4000,
    readyText: "Family Plans launch",
    viewport: { width: 1340, height: 760 },
    clip: { css: "main" },
  },
  {
    name: "status-cards/new-card-dialog",
    route: "/{prefix}/status",
    dependsOn: ["ui/src/pages/StatusCards/CreateStatusCardDialog.tsx"],
    wait: 4000,
    steps: [{ click: { role: "button", name: "New card" } }, { waitMs: 1200 }, { press: "Tab" }, { waitMs: 200 }], // Tab: no focus ring on the prompt
    clip: { css: '[data-slot="dialog-content"]', pad: 0 },
  },
  {
    name: "status-cards/detail-summary",
    route: "/{prefix}/status/{statusCardId}",
    dependsOn: ["ui/src/pages/StatusCards/StatusCardDetailDrawer.tsx"],
    wait: 4000,
    // The drawer is full height; a short viewport frames its header, tabs and summary text.
    // (clipContent measures leaf elements, so it would end at the LAR-32 link inside the text.)
    viewport: { width: 1440, height: 300 },
    clip: { css: '[data-slot="sheet-content"]' },
  },
  {
    name: "status-cards/detail-settings",
    route: "/{prefix}/status/{statusCardId}",
    dependsOn: ["ui/src/pages/StatusCards/StatusCardSettingsForm.tsx"],
    wait: 4000,
    // Pick an automatic mode so the Advanced change-trigger section exists,
    // then open it (manual mode hides it entirely).
    steps: [
      { click: { role: "tab", name: "Settings" } },
      { waitMs: 1000 },
      { click: { text: "On a schedule, only if something changed" } },
      { waitMs: 500 },
      { click: { role: "button", name: "Advanced" } },
      { waitMs: 800 },
    ],
    viewport: { width: 1440, height: 1500 },
    // The card's detail drawer, cropped to what it draws.
    clipContent: { css: '[data-slot="sheet-content"]', padding: 16 },
  },
  {
    name: "status-cards/detail-watched-issues",
    route: "/{prefix}/status/{statusCardId}",
    dependsOn: ["ui/src/pages/StatusCards/StatusCardDetailDrawer.tsx"],
    wait: 4000,
    steps: [{ click: { role: "tab", name: "Watched issues" } }, { waitMs: 1500 }],
    // The card's detail drawer, cropped to what it draws.
    // padding counts from the text: 24 keeps the last row's border off the bottom edge.
    clipContent: { css: '[data-slot="sheet-content"]', padding: 24 },
  },
  {
    name: "status-cards/detail-history",
    route: "/{prefix}/status/{statusCardId}",
    dependsOn: ["ui/src/pages/StatusCards/StatusCardDetailDrawer.tsx"],
    wait: 4000,
    steps: [{ click: { role: "tab", name: "History" } }, { waitMs: 1500 }],
    viewport: { width: 1440, height: 1200 },
    // The card's detail drawer, cropped to what it draws.
    clipContent: { css: '[data-slot="sheet-content"]', padding: 16 },
  },

  // ── Agent secret proposals (docs/administration/secret-scopes.md) ───────────
  // The Proposals tab is local component state, not a URL param, so it can only
  // be reached with a click.
  {
    name: "secrets/proposals-tab",
    route: "/{prefix}/company/settings/secrets",
    dependsOn: ["ui/src/pages/secrets/ProposalsTab.tsx"],
    wait: 3000,
    steps: [{ click: { role: "tab", name: "Proposals" } }, { waitMs: 1500 }],
    // Tall enough for both pending proposals (Iris, Felix); crop to what <main> draws.
    viewport: { width: 1240, height: 1400 }, // keeps the crop near 1000 px so the fingerprints stay legible
    clipContent: { css: "main", padding: 16 },
  },

  // ── New shots (Larkspoon showcase, N2-N30) ──────────────────────────────────
  {
    name: "chat/conversation-proposal",
    route: "/{prefix}/chats/mira",
    dependsOn: ["ui/src/pages/Chats.tsx"],
    readyText: "Nothing is created until you accept",
    // opening the chat would mark Mira's two replies read and clear the Chat badge
    block: "/api/issues/[^/]+/read",
    alignTop: { text: "Five screens, in onboarding order", fitEnd: true },
    // fitEnd grows the window 8 px more in light than in dark; one height for both, the composer whole in each
    clip: { css: "body", maxHeight: 928 },
  },
  {
    // The open question replaces the composer ("takeover"); crop to that card.
    name: "task-chat/question-card",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    route: "/{prefix}/issues/LAR-24",
    dependsOn: ["ui/src/components/task-chat/QuestionForm.tsx"],
    readyText: "Recommended",
    clip: { css: '[data-testid="task-chat-composer-takeover"]', pad: 8 },
  },
  {
    name: "issues/monitor-banner",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    route: "/{prefix}/issues/LAR-29",
    dependsOn: ["ui/src/components/IssueMonitorBanner.tsx"],
    readyText: "Waiting on monitor",
    clip: { css: '[data-testid="issue-detail-header"]', pad: 16 },
  },
  {
    name: "issues/run-failure",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    route: "/{prefix}/issues/LAR-28",
    dependsOn: ["ui/src/components/ProviderFailureNotice.tsx", "ui/src/components/ExecutionBlockerNotice.tsx"],
    readyText: "Sign-in required", // the authentication label since v2026.1221.0 (was "Authentication failed")
    clip: { css: 'main [data-task-chat-shell] > [role="note"]', pad: 16 },
  },
  {
    // The banner spans the content column; a narrower window keeps the crop under 1000 px.
    name: "dashboard/budget-banner",
    route: "/{prefix}/dashboard",
    dependsOn: ["ui/src/pages/Dashboard.tsx"],
    readyText: "active budget incident",
    viewport: { width: 1200, height: 900 },
    clip: { css: 'xpath=(//main//p[contains(.,"active budget incident")]/ancestor::div[contains(@class,"rounded-xl")][1])', pad: 16 },
  },
  {
    name: "costs/incident-card",
    route: "/{prefix}/activity/budgets",
    dependsOn: ["ui/src/components/BudgetIncidentCard.tsx"],
    readyText: "Raise budget & resume",
    // the incident cards sit below the summary tiles; a taller window shows Felix's card whole
    viewport: { width: 1440, height: 1200 },
    clip: { css: 'xpath=(//*[@data-slot="card"][.//button[normalize-space()="Raise budget & resume"]])[1]', pad: 8 },
  },
  {
    // v2026.1214.0 has no approve button on the task itself. The approval stage shows in the task's
    // properties: Reviewers (done), Approvers, and "Approval pending with You". Crop to that section.
    name: "task-chat/stage-approval-card",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    route: "/{prefix}/issues/LAR-25",
    dependsOn: ["ui/src/components/IssueProperties.tsx"],
    readyText: "Over to Nora",
    steps: [{ click: { role: "button", name: "Show properties" } }, { click: { text: "Properties", exact: true } },
      { waitFor: { text: "Approval pending" } }, { waitMs: 800 }],
    clip: { css: 'xpath=//*[@data-property-section][.//*[@data-property-row][contains(.,"Approvers")]]', pad: 16, maxHeight: 218 },
  },
  {
    // Orientation shot: the Tasks view groups each task's artifacts into one stack.
    name: "artifacts/stacks",
    route: "/{prefix}/artifacts",
    dependsOn: ["ui/src/pages/Artifacts.tsx"],
    readyText: "Ad creatives",
  },
  {
    // Clicking an HTML attachment opens it in the side panel's sandboxed preview; maximize the panel and keep
    // the window narrow enough that the crop stays under 1000 px. Crop down to the "What it costs" section.
    name: "artifacts/html-preview",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    route: "/{prefix}/issues/LAR-25",
    dependsOn: ["ui/src/components/HtmlArtifactPreview.tsx"],
    readyText: "Over to Nora",
    viewport: { width: 1240, height: 900 },
    steps: [{ click: { text: "landing-copy.html", exact: true } },
      { click: { role: "button", name: "Maximize side panel" } },
      { waitFor: { css: 'iframe[title$="rendered HTML"]' } }, { waitMs: 2500 }],
    clip: { css: "[data-side-panel-content-viewport]", maxHeight: 640 },
  },
  {
    // With the flag on, Coordinator's Dashboard entry opens the Responsibilities dashboard. The pinned chat
    // composer sits under the list; a taller window keeps every row above it.
    name: "responsibilities/dashboard",
    route: "/{prefix}/responsibilities",
    dependsOn: ["ui/src/pages/Responsibilities.tsx", "ui/src/components/responsibilities/DashboardOutlineV2.tsx"],
    readyText: "areas and",
    experimental: { enableResponsibilities: true },
    viewport: { width: 1440, height: 1010 },
  },
  {
    // A responsibility's own page (no id token for it, so open it from the dashboard). Half frame.
    name: "responsibilities/detail",
    route: "/{prefix}/responsibilities",
    dependsOn: ["ui/src/pages/ResponsibilityDetail.tsx"],
    readyText: "Trial-to-paid conversion reaches 14%",
    experimental: { enableResponsibilities: true },
    steps: [{ click: { text: "Trial-to-paid conversion reaches 14%" } }, { waitFor: { text: "The bar", exact: true } }, { waitMs: 1500 }],
    viewport: { width: 1440, height: 1100 },
    // from the header to the bottom of the Projects card (Launch Campaign), below Routines and Skills
    clip: { css: 'xpath=(//main//*[normalize-space(text())="Projects"])[last()]/ancestor::*[contains(@class,"rounded")][1]',
      to: [{ css: 'xpath=//main//*[normalize-space(text())="Growth"]' }, { css: 'xpath=//main//*[normalize-space(text())="Trial-to-paid conversion reaches 14%"]' }], pad: 24 },
  },
  {
    // Sidebar with the More flyout open; the crop ends just right of the flyout.
    name: "coordinator/sidebar",
    route: "/{prefix}/dashboard",
    dependsOn: ["ui/src/components/CoordinatorSidebar.tsx"],
    readyText: "$220.00",
    steps: [{ click: { role: "button", name: "More workspace pages" } }, { waitFor: { text: "Audit", exact: true } }, { waitMs: 600 }],
    clip: { css: "body", maxWidth: 447 }, // ends on the flyout's right border
  },
  {
    name: "coordinator/tasks-view-menu",
    route: "/{prefix}/issues",
    dependsOn: ["ui/src/pages/CoordinatorTasks.tsx"],
    readyText: "Fix duplicate grocery items",
    steps: [{ click: { role: "button", name: "Change view" } }, { waitFor: { role: "menu" } }, { waitMs: 600 }],
    clip: { css: '[role="menu"]', pad: 16, padTop: 64, maxWidth: 276, maxHeight: 731 }, // ends on the menu's border: no task titles
  },
  {
    name: "apps/catalog",
    route: "/{prefix}/apps",
    dependsOn: ["ui/src/pages/apps/Browse.tsx"],
    readyText: "Most used",
    // the catalog grid fills <main>; a 1340 px window makes <main> exactly the 1100 px half frame
    viewport: { width: 1340, height: 900 },
    clip: { css: "main", maxWidth: 1100, maxHeight: 644 }, // ends below the Most used grid
  },
  {
    // The composer's + menu holds the work modes (Plan, Ask) next to attachments; crop composer and menu.
    name: "task-chat/composer-modes",
    route: "/{prefix}/issues/LAR-39",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    dependsOn: ["ui/src/components/task-chat/TaskChatComposer.tsx"],
    readyText: "Partner shortlist",
    steps: [{ click: { testid: "task-chat-composer-add" } }, { waitFor: { text: "Ask mode", exact: true } }, { waitMs: 600 }],
    // Light draws a 1px border round the composer that dark does not; cap at the dark height so both match.
    clip: { testid: "task-chat-composer-stack", pad: 16, padTop: 96, maxHeight: 236 },
  },
  {
    // The results list has a fixed height; scroll it so the Projects group starts at the top and the
    // matching tasks show below it.
    name: "command-palette/results",
    route: "/{prefix}/dashboard",
    dependsOn: ["ui/src/components/CommandPalette.tsx"],
    readyText: "$220.00",
    steps: [{ press: "Meta+k" }, { waitFor: { role: "dialog" } }, { press: "f" }, { press: "a" }, { press: "m" },
      { waitFor: { text: "Family Plans landing page" } }, { waitMs: 1200 },
      { scrollToTop: { css: '[role="dialog"] :text-is("Projects")' } }, { waitMs: 400 }],
    // The dialog's own edges: padding would show the dashboard behind the overlay.
    clip: { css: '[role="dialog"]' },
  },
  {
    // Top of the Weekly plan routine: status with next run, both triggers (schedule and API), and its history.
    // A 1240 px window keeps the two-column grid under 1000 px; no id token for the routine, so open it from the list.
    name: "routines/list-triggers",
    route: "/{prefix}/routines",
    dependsOn: ["ui/src/pages/RoutineDetail.tsx"],
    readyText: "Weekly plan",
    viewport: { width: 1240, height: 900 },
    steps: [{ click: { text: "Weekly plan", exact: true } }, { waitFor: { text: "Started by an API call" } }, { waitMs: 800 }],
    clip: { css: 'xpath=(//section[.//*[normalize-space()="Repeats"]]/ancestor::div[contains(@class,"grid")][1])', pad: 0, maxHeight: 268 },
  },
  {
    // An agent's Audit → Activity page, half frame.
    name: "agents/detail-audit",
    route: "/{prefix}/agents/felix/activity",
    dependsOn: ["ui/src/pages/AgentDetail.tsx"],
    readyText: "Felix",
    clip: { css: "main", maxWidth: 1100, maxHeight: 713 }, // ends on the border under the seventh row
  },
  {
    // The review loop on LAR-25: Sam's two review notes, Lena's fix, Sam's hand-over to the approver.
    // A 1240 px window keeps the thread crop under 1000 px.
    name: "execution-policy/changes-requested",
    route: "/{prefix}/issues/LAR-25",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    dependsOn: ["ui/src/components/task-chat/TaskChatThreadView.tsx", "ui/src/components/task-chat/TaskChatRunnerTimeline.tsx"],
    readyText: "Over to Nora",
    viewport: { width: 1240, height: 900 },
    // Lena's run reply arrives after the comments; wait for it so both themes show the same thread.
    // Its preamble ("Fixing Sam's two review notes.") is folded behind the "Bash" work disclosure.
    steps: [{ waitFor: { text: "Price now reads from plan config" }, reload: true }, { waitMs: 800 }],
    // Start at Pip's hero image; the stage's Approval required card below the thread lets the scroller reach Sam.
    alignTop: { text: "Swapped the hero for the kitchen-table illustration", fitEnd: true },
    clip: { testid: "task-chat-scroller", maxHeight: 756 }, // ends between Sam's last line and its "1d ago"
  },
  {
    name: "issues/blocked-chain",
    route: "/{prefix}/issues/LAR-36",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    dependsOn: ["ui/src/components/IssueProperties.tsx"],
    readyText: "Tick the human-only steps",
    steps: [{ click: { role: "button", name: "Show properties" } }, { click: { text: "Properties", exact: true } },
      { waitFor: { text: "Blocked by", exact: true } }, { waitMs: 800 }],
    clip: { css: 'xpath=//*[@data-property-section][.//*[@data-property-row][contains(.,"Blocked by")]]', pad: 16, maxHeight: 210 },
  },
  {
    // LAR-4's thread lists each sub-task as a "Subtask created" card with its live status.
    name: "issues/subtask-tree",
    route: "/{prefix}/issues/LAR-4",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    dependsOn: ["ui/src/components/task-chat/TaskChatThreadView.tsx"],
    readyText: "Regression pass",
    viewport: { width: 1240, height: 900 },
    alignTop: { text: "Subtask created", exact: true },
    clip: { testid: "task-chat-scroller", maxHeight: 628 },
  },
  {
    // One status card, the Summarizer's "Money" summary, picked out by its title.
    name: "status-cards/money-card",
    route: "/{prefix}/status",
    dependsOn: ["ui/src/pages/StatusCards"],
    readyText: "MRR $6,480",
    clip: { css: 'xpath=//*[@data-testid="status-card-tile"][.//*[normalize-space()="Money"]]', pad: 16 },
  },
  {
    // Inés's comment on the refunds line of the pricing memo (seeded in seed/larkspoon/05-new-shots.mjs), in the
    // Classic task page's Documents card: the memo's key, revision and comment count, its title, the highlighted line
    // and the open thread beside it. Classic, because its Documents card names comment authors; the side-panel viewer
    // passes no user profiles and shows the first 8 characters of the user id instead (TaskDocumentPanel.tsx).
    name: "artifacts/document-comments",
    route: "/{prefix}/issues/LAR-24",
    block: "/api/issues/[^/]+/read", // keep the seeded unread state
    dependsOn: ["ui/src/components/DocumentAnnotationPanel.tsx"],
    experimental: { enableClassicTaskInterface: true },
    classic: true,
    phase: "classic",
    readyText: "Pricing memo",
    steps: [{ click: { testid: "document-annotation-count-pricing-memo" } }, { waitFor: { testid: "document-annotation-panel" } }, { waitMs: 1200 },
      { click: { css: '[data-testid="document-annotation-panel"] [aria-labelledby^="thread-quote-"]' } }, { waitFor: { text: "Inés Ferreira" } }, { waitMs: 1200 }],
    viewport: { width: 1240, height: 1500 },
    clip: { css: 'xpath=//*[@data-testid="document-annotation-count-pricing-memo"]/ancestor::*[contains(@class,"rounded") and contains(@class,"border")][1]', pad: 16, padTop: 10 }, // the Documents buttons sit 14 px above
  },
  {
    name: "connectors/boundless-connectors-setup",
    route: "/{prefix}/apps/boundless",
    dependsOn: ["packages/shared/src/app-definitions/boundless.json", "ui/src/pages/Apps.tsx"],
    readyText: "Boundless",
    viewport: { width: 1440, height: 810 },
  },
  {
    name: "connectors/boundless-agent-model-picker",
    route: "/{prefix}/agents/{agentId}",
    dependsOn: ["server/src/services/boundless-models.ts", "ui/src/components/AgentConfigForm.tsx"],
    readyText: "boundless/deepseek-v4.1-flash-1214-abliterated",
    viewport: { width: 1440, height: 810 },
  },
  {
    name: "connectors/boundless-redteam-run-trace",
    route: "/{prefix}/issues/{issueId}",
    dependsOn: ["ui/src/components/task-chat/TaskChatThreadView.tsx"],
    readyText: "Red-team auth boundaries",
    viewport: { width: 1440, height: 810 },
  },

  {
    name: "databases/01-sidebar-folders",
    route: "/{prefix}/databases",
    dependsOn: ["ui/src/pages/RecordDatabases.tsx", "ui/src/components/records/RecordDatabasesTable.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/02-table-view-and-instructions",
    route: "/{prefix}/databases/marketing/deliverables",
    dependsOn: ["ui/src/components/records/RecordTableView.tsx", "ui/src/components/records/RecordDatabaseDialogs.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/03-agent-upsert-task-trace",
    route: "/{prefix}/issues/{issueId}",
    dependsOn: ["ui/src/pages/IssueDetail.tsx", "ui/src/components/records/RecordDetailContent.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/04-kanban-board-side-peek",
    route: "/{prefix}/databases/marketing/deliverables",
    dependsOn: ["ui/src/components/records/RecordBoardView.tsx", "ui/src/components/records/RecordDetailContent.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/05-export-and-revision-history",
    route: "/{prefix}/databases/marketing/deliverables",
    dependsOn: ["ui/src/components/records/ExportDatabaseDialog.tsx", "ui/src/components/records/RecordHistorySection.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-content-01-schema-relations",
    route: "/{prefix}/databases/marketing/deliverables",
    dependsOn: ["ui/src/components/records/RecordTableView.tsx", "ui/src/components/records/RecordRelationTableSection.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-content-02-agent-upsert-attach",
    route: "/{prefix}/issues/{issueId}",
    dependsOn: ["ui/src/pages/IssueDetail.tsx", "ui/src/components/records/RecordAttachmentMetadataPopover.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-content-03-kanban-side-peek-approval",
    route: "/{prefix}/databases/marketing/deliverables",
    dependsOn: ["ui/src/components/records/RecordBoardView.tsx", "ui/src/components/records/RecordDetailContent.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-triage-01-support-requests-table",
    route: "/{prefix}/databases/support/requests",
    dependsOn: ["ui/src/components/records/RecordTableView.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-triage-02-externalref-dedup-trace",
    route: "/{prefix}/issues/{issueId}",
    dependsOn: ["ui/src/pages/IssueDetail.tsx", "server/src/services/records.ts"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-triage-03-linked-fix-task",
    route: "/{prefix}/databases/support/requests",
    dependsOn: ["ui/src/components/records/RecordDetailContent.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-research-01-standing-instructions",
    route: "/{prefix}/databases/research/targets",
    dependsOn: ["ui/src/components/records/RecordDatabaseDialogs.tsx", "ui/src/components/records/DatabaseShareDialog.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-research-02-markdown-dossier",
    route: "/{prefix}/databases/research/targets",
    dependsOn: ["ui/src/components/records/RecordDocumentSection.tsx", "ui/src/components/records/RecordDetailContent.tsx"],
    viewport: { width: 1280, height: 720 },
  },
  {
    name: "databases/w2-research-03-filtered-table-view",
    route: "/{prefix}/databases/research/targets",
    dependsOn: ["ui/src/components/records/RecordTableView.tsx", "ui/src/components/records/RecordFilterSortToolbar.tsx"],
    viewport: { width: 1280, height: 720 },
  },
];

// Hand-authored diagrams that live under the screenshots tree so they deploy with
// the site, but are NOT captured from the UI. verify-screenshots treats a doc
// reference to one of these as satisfied — they have no route and are never
// auto-recaptured (compare the index.css note: intentionally untracked).
export const STATIC_DIAGRAMS = new Set([
  "secrets/secret-scope-dispatch-flow",
  "heroes/antigravity-reference-hero",
  "heroes/antigravity-plan-mode-hero",
  "heroes/antigravity-auth-models-hero",
  "heroes/github-review-bot-setup-hero",
  "heroes/understanding-github-review-bots-hero",
  "heroes/github-review-bots-open-models-hero",
  "heroes/github-review-bots-required-checks-hero",
  "heroes/github-review-bots-cloud-hero",
  "heroes/github-review-bots-visual-diff-hero",
  "heroes/github-app-bot-identity-hero",
  "heroes/github-app-bot-identity-tutorial-hero",
  "heroes/slack-hero",
  "heroes/boundless-connector-hero",
  "heroes/databases-hero",
  "heroes/databases-content-tracker-hero",
  "heroes/databases-request-triage-hero",
  "heroes/databases-research-base-hero",
]);

/**
 * The six shots of "connect two Paperclip instances", in the order the flow takes them. They need two
 * instances, so `peer.mjs` captures them (`npm run screenshots:peer`), not `run.mjs`.
 */
export const PEER_SHOTS = [
  "receiver-address", "paste-address", "check-link", "approve", "connection", "task-arrived",
].map((s) => `connectors/paperclip-peer-${s}`);

/** The pages that flow opens, for the coverage report (which screens of the product have a screenshot). */
export const PEER_ROUTES = ["/{salPrefix}/apps/assistant-connection", "/{prefix}/apps/byo", "/{salPrefix}/issues/{issueId}"];

// Images made by hand. No script can refresh them, so each one goes out of date
// silently: they are still indexed in registry.json with a `depends_on`, which
// only says that the code behind them changed.
//
// THIS LIST IS CLOSED. `verify-screenshots.mjs --base <ref>` fails when a name
// is added to it. A new image of a Paperclip screen is a capture target in
// CAPTURE_TARGETS (with the demo data it needs), never a hand-made image or a
// mock-up. An image of another product's screen goes in OUTSIDE_PAPERCLIP.
export const MANUAL_CAPTURES = new Set([
  "adapters/antigravity-setup-connect",
  "adapters/antigravity-plan-approval",
  "adapters/antigravity-runtime-team",
  "adapters/antigravity-plan-composer",
  "adapters/antigravity-plan-run-inspector",
  "adapters/antigravity-api-key-models",
  "github-review/pr-review-check",
  "github-review/reviews-tab",
  "github-review/run-trace",
  "github-review/openrouter-models",
  "github-review/github-ruleset",
  "github-review/cloud-overview",
  "github-review/pr-artifacts-prompt-instructions",
  "github-review/pr-artifacts-tab-github",
  "github-review/visual-diff-review-comment",
  "github-review/visual-diff-run-trace-artifact",
  "slack/01-slack-mention-kickoff",
  "slack/02-slack-interactive-buttons",
  "slack/03-slack-multi-agent-team",
  "slack/04-slack-agent-dm",
  "slack/05-slack-connect-in-paperclip",
  "slack/01-w2-interactive-question-card",
  "slack/02-w2-thread-continuity-and-new",
  "slack/03-w2-multi-agent-slack-bots",
  "slack/04-w2-invite-people-allowed-channels",
  "slack/05-w2-routine-cron-schedule",
  "slack/06-w2-scheduled-dm-briefing",
]);

// Images of another product's screen (a Slack thread, a GitHub pull request),
// which this pipeline cannot open. New ones are listed here, one per line with
// the product named in a comment. Nothing that shows the Paperclip UI belongs
// here.
export const OUTSIDE_PAPERCLIP = new Set([
]);

