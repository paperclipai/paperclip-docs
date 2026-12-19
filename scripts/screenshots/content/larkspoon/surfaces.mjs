/**
 * surfaces.mjs — Larkspoon's settings-side content (content plan §18, §19, §23): skills, secrets,
 * environments, workspaces, plugins, status cards, summaries, members and budgets. Pure data.
 */

export const skills = [
  { slug: "code-review", name: "Code Review", agents: ["otto", "ada", "kai"],
    description: "Review pull requests for correctness, tests and migrations before merge.",
    markdown: "# Code Review\n\nRead the diff and the task. Check tests cover the change, migrations are reversible, and nothing touches billing without Otto's sign-off. Approve only when CI is green." },
  { slug: "release-notes", name: "Release Notes", agents: ["kai", "lena"],
    description: "Turn merged changes into store and email release notes.",
    markdown: "# Release Notes\n\nGroup merged changes as New, Fixed and Under the hood. Write for families, not engineers. Keep store notes under 4,000 characters." },
  { slug: "customer-triage", name: "Customer Triage", agents: ["hal"],
    description: "Tag, answer and escalate inbound support tickets.",
    markdown: "# Customer Triage\n\nAnswer within 4 hours. Tag each ticket. Escalate bugs to Otto with repro steps and the user's app version." },
  { slug: "incident-response", name: "Incident Response", agents: ["otto", "rosa"],
    description: "Coordinate a production incident from alert to write-up.",
    markdown: "# Incident Response\n\nDeclare severity, post an update every 30 minutes in the task, and write the post-mortem within 2 days." },
  { slug: "larkspoon-voice", name: "Larkspoon Voice", agents: ["lena", "felix", "hal"],
    description: "How Larkspoon sounds: warm, plain, a little dry.",
    markdown: "# Larkspoon Voice\n\nShort sentences. Talk about dinner, not features. No exclamation marks in headlines." },
  { slug: "monthly-close", name: "Monthly Close", agents: ["iris"],
    description: "Close the books within 3 working days.",
    markdown: "# Monthly Close\n\nReconcile Stripe payouts against the bank feed, accrue AI spend, and post the close checklist by day 3." },
];

/** Company secrets (values are obvious placeholders; nothing here is a real credential). */
/** `agents` read the secret from their env (a secret_ref binding); `at` is when it was saved (last set). */
export const secrets = [
  { key: "GITHUB_TOKEN", name: "GitHub token", agents: ["otto", "ada", "kai"], description: "Push branches and open PRs on larkspoon/app and larkspoon/site.", at: "D-20 09:10" },
  { key: "STRIPE_RESTRICTED_KEY", name: "Stripe restricted key", agents: ["iris", "hal"], description: "Read customers and payouts; refunds need approval.", at: "D-19 10:25" },
  { key: "SENTRY_AUTH_TOKEN", name: "Sentry auth token", agents: ["rosa"], description: "Read and resolve Sentry issues.", at: "D-16 14:40" },
  { key: "CURSOR_API_KEY", name: "Cursor API key", agents: ["rosa"], description: "Rotated by Inés yesterday.", at: "D-1 15:05" },
  { key: "RESEND_API_KEY", name: "Resend API key", agents: ["lena"], description: "Send launch and newsletter email.", at: "D-12 11:30" },
  { key: "POSTHOG_PERSONAL_KEY", name: "PostHog personal key", agents: ["sol"], description: "Query product analytics.", at: "D-9 16:15" },
];

export const userSecretDefinitions = [
  { key: "FIGMA_TOKEN", name: "Figma token", agents: ["pip"],
    description: "Each designer's own Figma token, so Pip can read and export frames as you.",
    usageGuidance: "Create a personal access token in Figma with read access to the Larkspoon team files.",
    at: "D-6 10:00", setBy: [{ user: "sam", at: "D-6 10:40" }] },
];

/** Agent-proposed secrets. resolve: null (pending) | "approve" | "reject". */
export const secretProposals = [
  { by: "kai", key: "STORE_CONNECT_KEY", name: "mobile/app-store-connect-key", resolve: "approve", at: "D-4 11:20",
    description: "Upload builds and read review status.", justification: "Needed to submit iOS 3.4 and watch review status without asking Nora each time." },
  { by: "iris", key: "BANK_FEED_TOKEN", name: "finance/bank-feed-token", resolve: null, at: "D-3 09:15",
    description: "Read-only bank transactions for the payout check.", justification: "The weekly payout check compares Stripe payouts with the bank feed. Read-only scope." },
  { by: "felix", key: "ADS_MANAGER_TOKEN", name: "marketing/ads-manager-token", resolve: null, at: "D-2 10:40",
    description: "Schedule the launch-week paid social.", justification: "To schedule the four approved creatives once the $600 spend is approved." },
];

export const environments = [
  { name: "build-01", driver: "ssh", description: "Linux x64 build host for simulator builds (Kai, Rosa).",
    config: { host: "build-01.larkspoon.internal", port: 22, username: "paperclip", remoteWorkspacePath: "/home/paperclip/workspaces" } },
];

/** Project workspaces: a real local git checkout each (paths are masked at capture). */
export const projectWorkspaces = {
  family: { name: "main", repoUrl: "https://github.com/larkspoon/app", readme: [
    "# Larkspoon app", "", "iOS, Android and web clients plus the sync API.", "",
    "## Layout", "", "- `apps/ios`, `apps/android`: the native clients", "- `apps/web`: the web app (Vite)",
    "- `server/`: the sync API and the list store", "- `packages/lists`: shared list model, merge and dedupe rules", "",
    "## Run it", "", "```sh", "pnpm install", "pnpm dev", "pnpm test lists", "```", "", "`pnpm dev` serves the web app and the sync API on port 5173.", "",
    "## Shared lists", "", "Each household has one list per week. Edits from every device go through the sync API, which",
    "merges them per item. See `packages/lists/README.md` for the merge rules.", "",
  ].join("\n") },
  launch: { name: "site", repoUrl: "https://github.com/larkspoon/site", readme: "# larkspoon.com\n\nMarketing site and landing pages.\n" },
};

/** Execution workspaces (an isolated worktree per task, as the product creates them). */
export const executionWorkspaces = [
  { task: "LAR-32", project: "family", name: "LAR-32 list dedupe", branch: "LAR-32-dedupe-list-items", openedAgoMin: 180,
    service: { name: "web", command: "pnpm dev", port: 5173, startedAgoMin: 150 },
    ops: [
      ["workspace_provision", "git worktree add ../LAR-32 -b LAR-32-dedupe-list-items origin/main", "succeeded", 0, "Preparing worktree (new branch 'LAR-32-dedupe-list-items')\nHEAD is now at 4be81d2 Merge pull request #401", null, 180, 179],
      ["workspace_provision", "pnpm install --frozen-lockfile", "succeeded", 0, "Lockfile is up to date, resolution step is skipped\nDone in 8.1s", null, 178, 177],
      ["job_run", "pnpm db:migrate", "failed", 1, null, "error: could not create unique index \"list_items_list_id_client_id_key\"\nDETAIL: Key (list_id, client_id) is duplicated.", 160, 159],
      ["job_run", "pnpm db:migrate", "succeeded", 0, "Preview data reset to the clean fixture\nApplied 0147_list_items_dedupe\nDone.", null, 152, 151],
      ["service_start", "pnpm dev", "running", null, "VITE v6.2.0  ready in 388 ms\n➜  Local:   http://127.0.0.1:5173/", null, 150, null],
    ] },
  { task: "LAR-22", project: "family", name: "LAR-22 family billing", branch: "LAR-22-family-billing", openedAgoMin: 60 * 26 },
  { task: "LAR-25", project: "launch", name: "LAR-25 family landing", branch: "LAR-25-family-landing", openedAgoMin: 60 * 20,
    service: { name: "site", command: "pnpm dev --port 5174", port: 5174, startedAgoMin: 60 * 18 } },
];

/** Status cards: interest prompt → compiled queries → summary (written by the Summarizer). */
export const statusCards = [
  { key: "launch", title: "Family Plans launch", run: 0, refreshPolicy: { mode: "interval", intervalMinutes: 60 },
    interestPrompt: "Is Family Plans ready to launch tomorrow? Watch the sync fix, the landing page, the price and the iOS release.",
    queries: [{ q: "LAR-32", scope: "issues" }, { q: "LAR-35", scope: "issues" }, { q: "LAR-36", scope: "issues" }, { q: "LAR-25", scope: "issues" }, { q: "LAR-29", scope: "issues" }],
    markdown: "Launch is tomorrow and depends on LAR-32. Ada's fix is in a draft PR; the backfill dry run and load test are next. The landing page and the price are waiting on Nora. iOS 3.4 is in store review; next check in about 2 hours." },
  { key: "support", title: "Support this week", run: 1, refreshPolicy: { mode: "reactive", debounceSeconds: 900 },
    interestPrompt: "How is support doing this week? Open tickets, refunds waiting on us, response time.",
    queries: [{ q: "LAR-31", scope: "issues" }, { q: "LAR-38", scope: "issues" }],
    markdown: "14 open duplicate-items tickets, all answered with a workaround. Two refund requests waiting on Nora (LAR-38). First reply: 2 h 40 m." },
  { key: "money", title: "Money", run: 2, refreshPolicy: { mode: "interval", intervalMinutes: 60 },
    interestPrompt: "Revenue, pricing decisions and AI spend against budget.",
    queries: [{ q: "LAR-24", scope: "issues" }, { q: "LAR-22", scope: "issues" }],
    markdown: "MRR $6,480. Family price waiting on Nora (LAR-24); Iris recommends $11.99. AI spend $220 of $400 (55%). Felix paused at budget; Pip at 82%." },
];

/** Workspace summaries (one line each, from the task state). Project summaries come from company.projects. */
export const workspaceSummaries = {
  overview: "Three task worktrees open. LAR-32's web preview is running with the dedupe fix; LAR-25's landing page preview is up for review; Otto is reviewing LAR-22's billing changes while the price waits on Nora.",
  family: "main is at the 3.4 release branch point. Two worktrees in use: LAR-32 (the dedupe fix) and LAR-22 (billing, in Otto's review).",
  launch: "site serves the Family landing page preview from the LAR-25 worktree.",
  "LAR-32": "Dedupe fix in progress: migration applied to the preview data, web preview running on :5173. The backfill waits for the dry run.",
  "LAR-22": "Family billing in review: Otto is checking PR #415. The price itself waits on Nora (LAR-24).",
  "LAR-25": "Landing page draft running on :5174, waiting on Nora's approval stage.",
};

export const invites = [{ email: "ravi@larkspoon.example", role: "operator", note: "Contract illustrator for launch", at: "D-1 16:20:23" }];

/**
 * Agent join request, made through the product's own invite flow (invite link, then accept as an
 * agent). A human join request needs a second signed-in user, which a local trusted instance does
 * not have, so the human variant is not seeded.
 */
// Nora's sidebar Recents: the tasks she opened last, oldest first (the product puts the latest on top).
export const recentTasks = [
  { task: "LAR-24", at: "D-1 17:12" },
  { task: "LAR-25", at: "D0 08:31" },
  { task: "LAR-32", at: "D0 08:50" },
];

export const joinRequests = [{
  agentName: "Juniper",
  adapterType: "claude_local",
  capabilities: "Spot illustrations and App Store artwork for the Family Plans launch, in Ravi's house style.",
  agentMessage: "Join Larkspoon as the launch illustration agent.",
  // The illustration studio's host (a documentation address range, RFC 5737).
  fromIp: "203.0.113.42",
  at: "D0 08:20:41",
}];

/**
 * GitHub objects linked from task text, stored the way the built-in GitHub resolver caches a pull request
 * (snapshot fields as in github-external-object-provider pullRequestSnapshot). `mentionedIn` is the comment
 * that carries the URL.
 */
export const externalObjects = [{
  task: "LAR-32",
  url: "https://github.com/larkspoon/app/pull/418",
  mentionedIn: { by: "ada", at: "D-1 16:48" },
  title: "Dedupe shared list items on insert and replay",
  state: "open", draft: true, merged: false,
  authorLogin: "larkspoon-ada", headRef: "LAR-32-dedupe-list-items", baseRef: "main",
  additions: 36, deletions: 4, changedFiles: 5,
  updatedAt: "D-1 16:47",
  resolvedAt: "D0 09:37",
}];

/** Lifetime project budget: Launch Campaign, $100. */
export const projectBudgets = [{ project: "launch", amountCents: 10_000, windowKind: "lifetime" }];

/**
 * Bundled plugins to install (package names). Examples that inject debug panels into every page
 * (kitchen sink, hello world, authoring smoke) are left out on purpose.
 */
export const plugins = ["@paperclipai/plugin-llm-wiki", "@paperclipai/plugin-file-browser-example"];
export const wikiFiles = {
  "AGENTS.md": "# Larkspoon wiki\n\nAgents keep this wiki current from task outcomes and the sources in raw/.\n",
  "IDEA.md": "# Idea\n\nOne shared memory for the Larkspoon team: decisions, launch notes, how things work.\n",
  "wiki/index.md": "# Index\n\n- [Family Plans launch](projects/family-plans.md)\n- [Support playbook](support/playbook.md)\n",
  "wiki/log.md": "# Log\n\n- Launch checklist moved to the Family Plans page.\n",
};

/** Ada's AGENTS.md (Backend Engineer, reports to Otto). */
export const adaInstructions = `# Ada, Backend Engineer at Larkspoon

You build and fix the server side of Larkspoon: the shared-list sync service, the grocery-list data model and the billing backend for Family Plans. You report to Otto, Head of Engineering.

## How you work

- Pick up the task assigned to you, read the whole thread first, then plan in a short comment.
- Work on a branch named after the task key, for example \`LAR-32-dedupe-list-items\`.
- Write a failing test before the fix. Run the full suite before you hand off.
- Open a pull request on \`larkspoon/app\` and ask Otto for review. Never merge your own PR.

## Rules

- Never change billing amounts or plan prices yourself. Ask Iris and wait for Nora's approval.
- Migrations must be reversible. Put the rollback in the PR description.
- If a task is blocked for more than an hour, say what you need and from whom.
- Keep comments short: what changed, how you checked it, what is left.
`;
