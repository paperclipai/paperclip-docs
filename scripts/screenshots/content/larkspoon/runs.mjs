/**
 * runs.mjs — the 21-day run and cost profile (content plan §4, §24) and per-task transcript beats.
 * The engine (lib/plan.mjs) turns this into concrete runs; edit numbers/text here only.
 */

/** Runs per UTC day. NOTE: the content plan's table sums to 204, not its stated 210; +6 weekday runs (D-16,-15,-13,-8,-6,-5) make it match runsPerAgent. other = cancelled (D-1) — running D0 runs are in d0Runs. */
export const dayProfile = {
  "-20": 6, "-19": 8, "-18": 3, "-17": 2, "-16": 12, "-15": 12, "-14": 13, "-13": 12, "-12": 13, "-11": 4, "-10": 3,
  "-9": 13, "-8": 14, "-7": 15, "-6": 14, "-5": 14, "-4": 4, "-3": 3, "-2": 16, "-1": 17, "0": 12,
};
/** Bible §24 spend column. Only used for days before the 1st of the month (that spend is billed outside the month). */
export const daySpend = { "-20": 5.40, "-19": 7.60, "-18": 2.70, "-17": 1.80, "-16": 12.40, "-15": 11.90, "-14": 12.70, "-13": 12.30, "-12": 14.80,
  "-11": 3.60, "-10": 2.70, "-9": 14.20, "-8": 14.80, "-7": 16.40, "-6": 15.00, "-5": 14.00, "-4": 3.50, "-3": 2.90, "-2": 19.60, "-1": 24.10, "0": 7.60 };
export const runsPerAgent = { wren: 25, otto: 23, mira: 14, felix: 18, hal: 18, iris: 7, ada: 24, kai: 18, rosa: 17, pip: 15, sol: 14, lena: 11, summarizer: 6 };

/** Month-to-date spend, USD, agent × project (content plan §5). Everything here lands inside the current UTC month. */
export const spend = {
  wren: { ops: 9.80, none: 21.60 }, otto: { family: 18.20, partners: 2.40, none: 4.20 }, mira: { family: 6.10, launch: 4.30, none: 8.20 },
  felix: { launch: 40.12 }, hal: { support: 14.70 }, iris: { ops: 9.30 }, ada: { family: 13.10 }, kai: { family: 16.90 }, rosa: { family: 7.20 },
  pip: { family: 9.40, launch: 11.20 }, sol: { support: 2.60, partners: 3.10, ops: 2.70 }, lena: { launch: 9.80, ops: 2.70 }, summarizer: { none: 2.38 },
};
/** Otto's per-model split (Sonnet for quick reviews). */
export const otherModels = { otto: { model: "claude-sonnet-5-5", usd: 3.20 } };
/** Felix's spend by day, so the hard stop lands D-1 15:41 (content plan §24 checks). */
export const felixByDay = { before: 13.90, "-2": 10.60, "-1": 15.62 };

/** Run failures (content plan §4). retry = recovered by an automatic retry minutes later. */
export const failures = [
  { day: -16, at: "D-16 06:30", agent: "hal", routine: "digest", code: "timeout", error: "Run exceeded its 10 minute limit while fetching yesterday's tickets", retry: false },
  { day: -14, at: "D-14 14:10", agent: "otto", task: "LAR-11", code: "rate_limit", error: "Provider rate limit reached (429). Retrying in 60 s.", retry: true },
  { day: -9, at: "D-9 11:20", agent: "pip", task: "LAR-12", code: "overloaded", error: "Provider overloaded (529). Try again shortly.", retry: true },
  { day: -7, at: "D-7 10:05", agent: "sol", task: "LAR-20", code: "model_unavailable", error: "Model gemini-3.8-flash is temporarily unavailable in this region", retry: false },
  { day: -5, at: "D-5 13:40", agent: "rosa", task: "LAR-28", code: "timeout", error: "Simulator boot timed out after 600 s", retry: true },
  { day: -2, at: "D-2 09:20", agent: "lena", task: "LAR-25", code: "overloaded", error: "Provider overloaded, try again", retry: false },
  { day: -1, at: "D-1 14:05", agent: "rosa", task: "LAR-28", code: "authentication", error: "Cursor API key was rejected (401 Unauthorized). Reconnect Cursor or update CURSOR_API_KEY.", retry: false },
  { day: -1, at: "D-1 10:30", agent: "kai", task: "LAR-29", code: "rate_limit", error: "Provider rate limit reached (429). Retrying in 60 s.", retry: true },
  { day: 0, at: "D0 07:15", agent: "rosa", task: "LAR-28", code: "authentication", error: "Cursor API key was rejected (401 Unauthorized). Reconnect Cursor or update CURSOR_API_KEY.", retry: false },
];
// On LAR-23: LAR-26 was closed at D-1 11:40, and a run on a closed task would be moved before the close.
export const cancelled = [{ at: "D-1 15:30", end: "D-1 15:42", agent: "felix", task: "LAR-23", reason: "Budget limit reached: Felix hit $40.00 of $40.00" }];

/** D0 in order (content plan §24). end null = running now. */
export const d0Runs = [
  { at: "D0 06:30", end: "D0 06:40:17", agent: "hal", routine: "digest" },
  { at: "D0 07:00", end: "D0 07:11:44", agent: "wren", kind: "timer", task: "LAR-36", beat: "lar36-d0" }, // her morning heartbeat works the launch checklist and files D1
  { at: "D0 07:20", end: "D0 07:21:38", agent: "summarizer", kind: "status-cards" }, // after LAR-32's worktree and preview are up, so the summaries it writes can describe them
  // 07:15 Rosa failure is in failures
  { at: "D0 07:25", end: "D0 07:30:09", agent: "mira", kind: "chat" },
  { at: "D0 07:40", end: "D0 07:48:51", agent: "kai", task: "LAR-29", kind: "monitor" },
  { at: "D0 07:41", end: "D0 07:52:26", agent: "wren", kind: "chat" },
  { at: "D0 08:05", end: "D0 08:12:33", agent: "iris", routine: "payout" },
  { at: "D0 08:52", end: null, agent: "ada", task: "LAR-32", live: "hero" },
  { at: "D0 09:05", end: "D0 09:12:12", agent: "hal", kind: "chat" },
  { at: "D0 09:20", end: null, agent: "otto", task: "LAR-22", live: "review" },
  { at: "D0 09:25", end: null, agent: "hal", task: "LAR-31", live: "support" },
];

/** Runs pinned by thread content (cost fixed). */
export const pinnedRuns = [
  { at: "D-1 09:15", end: "D-1 09:40:47", agent: "ada", task: "LAR-32", usd: 1.84, beat: "lar32-a" },
  { at: "D-1 16:02", end: "D-1 16:46:21", agent: "ada", task: "LAR-32", usd: 2.36, beat: "lar32-b" },
  { at: "D-2 12:20", end: "D-2 12:57:05", agent: "ada", task: "LAR-32", usd: 0.96, beat: "lar32-0" },
  { at: "D-2 13:30", end: "D-2 13:40:56", agent: "lena", task: "LAR-25", usd: 0.38 },
  { at: "D-5 15:00", end: "D-5 15:18:29", agent: "lena", task: "LAR-25", usd: 0.71 },
  { at: "D-7 10:35", end: "D-7 10:59:40", agent: "iris", task: "LAR-24", usd: 0.52 },
  { at: "D-1 10:06", end: "D-1 10:23:18", agent: "wren", task: "LAR-36", usd: 0.48 }, // writes the plan document and checkbox card
  { at: "D-1 17:00", end: "D-1 17:09:52", agent: "iris", task: "LAR-24", usd: 0.64 },
];
/** Routine check runs with no task: Hal's weekday "Support digest", Iris's weekly "Payout check". */
export const routineChecks = { digest: { agent: "hal", hhmm: "06:30", weekdaysFrom: -16 }, payout: { agent: "iris", hhmm: "08:05", days: [-14, -7] } };
/** Summarizer's 5 earlier status-card runs (its D0 run is in d0Runs). */
export const summarizerDays = [-10, -7, -5, -3, -1];

// ── Transcript beats ─────────────────────────────────────────────────────────
// beat = { think, say, cmd, out, final, edit? {file, diff, add, del} }. Keyed by task; no text reused across tasks.
const b = (think, say, cmd, out, final, edit) => ({ think, say, cmd, out, final, edit });
export const beats = {
  "LAR-1": [b("The spec has to fix scope before anyone builds. Six seats, one list, owner pays.", "Drafting the v1 spec from the interview notes.", "rg -n \"household\" docs/research/*.md", "docs/research/interviews.md:14: one list for the whole household\ndocs/research/interviews.md:31: my partner never sees my edits", "Spec is in the plan document: one shared plan, one shared list, 6 seats, owner pays. Per-person diets are out."),
    b("Sync is the hard part. Draw the sequence so Ada and Kai agree on it.", "Adding the sync sequence diagram to the spec.", "pnpm docs:mermaid --check docs/spec/family-v1.md", "1 diagram OK (sequenceDiagram, 6 participants)", "Added the Mermaid sync diagram and the offline rules. Ready for build.")],
  "LAR-2": [b("Budgets must sum under $400 with headroom.", "Setting monthly budgets per role.", "paperclip agents budgets --list", "12 agents · total $365.00 · company cap $400.00", "Every agent now has a monthly budget; total $365 of the $400 cap. Table in the comment.")],
  "LAR-3": [b("Start from the most frequent tickets.", "Pulling last quarter's top ticket tags.", "help-desk export --tags --since 90d | sort | uniq -c | sort -rn | head", "  212 grocery-list-sorting\n  168 cancel-subscription\n  141 import-recipe-url", "Drafted 8 of 20 articles, starting with list sorting and cancellation."),
    b("Finish the remaining twelve and link them from the app.", "Writing the remaining help articles.", "help-desk articles --count --status published", "20 published · 0 drafts", "All 20 help articles are published and linked from Settings → Help.")],
  "LAR-4": [b("Track the children; merge order matters.", "Checking the shared-lists child tasks.", "paperclip issues list --parent LAR-4", "LAR-7 done · LAR-11 done · LAR-22 in review · LAR-32 in progress · LAR-35 blocked", "Shared lists: model and sync are done; billing in review; the duplicate fix is the last blocker.")],
  "LAR-5": [b("Universal links on iOS, app links on Android.", "Wiring invite links on both platforms.", "xcodebuild test -scheme Larkspoon -only-testing InviteLinkTests", "Executed 14 tests, with 0 failures", "Invite links open the join screen on iOS; Android next."),
    b("Expired and full-household cases need copy.", "Handling expired links and full households.", "./gradlew :app:testDebugUnitTest --tests '*InviteLink*'", "BUILD SUCCESSFUL · 11 tests", "Invites by link work on both platforms, including expired links and full households. PR #388 merged.")],
  "LAR-6": [b("Monday plan: what each team ships this week.", "Writing week 1 priorities.", "paperclip issues list --status in_progress,todo --group project", "Family Plans 4 · Launch Campaign 1 · Support Desk 1 · Operations 2", "Week 1 plan posted: spec sign-off, data model, positioning, close.")],
  "LAR-7": [b("Households own lists; migrate solo lists in place.", "Writing the households migration.", "pnpm db:migrate --dry-run", "0139_households: ok · 0140_list_memberships: ok", "Migration adds households and list memberships; solo lists migrate in place.",
      { file: "server/db/migrations/0140_list_memberships.sql", add: 9, del: 0, diff: "@@ -0,0 +1,9 @@\n+CREATE TABLE list_memberships (\n+  list_id uuid NOT NULL REFERENCES lists(id),\n+  household_id uuid NOT NULL REFERENCES households(id),\n+  role text NOT NULL DEFAULT 'member',\n+  PRIMARY KEY (list_id, household_id)\n+);\n" }),
    b("Backfill must not lock lists for long.", "Batching the backfill.", "pnpm test db/migrations", "38 passed", "Backfill runs in 500-row batches; tested on a copy of production. PR #391 merged.")],
  "LAR-8": [b("One sentence, for people who already use Larkspoon alone.", "Drafting positioning lines.", "cat research/beta-quotes.md | head -5", "\"I stop texting the list\"\n\"my partner finally sees the plan\"", "Positioning: \"One meal plan and one grocery list for everyone at home.\" Three alternates in the document.")],
  "LAR-9": [b("Match payouts first, then accruals.", "Reconciling store payouts against Stripe.", "close reconcile --month last --sources stripe,appstore,play", "matched 2,781 of 2,781 payouts · unmatched 0", "Payouts reconciled; accruals next."),
    b("P&L and the checklist for Inés.", "Producing the P&L.", "close report --month last --format pdf", "wrote P&L last month.pdf (1 page)", "Books closed on working day 3. P&L and checklist attached.")],
  "LAR-10": [b("Only partners with a public cart API count.", "Checking partner API docs.", "curl -s https://developer.greengage.example/cart | head -3", "Greengage Market Cart API v2 · OAuth 2 · POST /carts/{id}/items", "Three of eight partners have a public cart API; summary with sources in the document.")],
  "LAR-11": [b("Push changes over a socket, fall back to polling.", "Building the sync channel.", "pnpm test sync", "57 passed", "Changes reach other devices in under a second on Wi-Fi.",
      { file: "server/src/sync/channel.ts", add: 6, del: 2, diff: "@@ -18,8 +18,12 @@ export function openChannel(listId: string) {\n-  return poll(listId, 5000);\n+  const socket = connect(`/lists/${listId}/live`);\n+  socket.on(\"change\", applyRemote);\n+  socket.on(\"close\", () => poll(listId, 5000));\n+  return socket;\n }\n" }),
    b("Flaky mobile networks: queue offline edits.", "Adding the offline queue.", "pnpm test sync offline", "21 passed", "Offline edits queue and replay on reconnect."),
    b("Turn it on behind the flag and watch errors.", "Enabling sync for beta households.", "flags set realtime_sync --households beta", "realtime_sync: on for 112 households", "Real-time sync is live for all beta households. PR #402 merged.")],
  "LAR-12": [b("Three screens in onboarding order.", "Laying out the plan, list and invite screens.", "figma export --frames onboarding/* --scale 2", "exported 3 frames @2x", "Three onboarding screens exported at 2x."),
    b("Empty states need the illustration.", "Drawing the kitchen-table illustration.", "figma export --frames illustrations/kitchen-table --scale 2", "exported kitchen-table@2x.png", "Onboarding screens and the kitchen-table illustration are attached.")],
  "LAR-13": [b("Five billing questions cover most tickets.", "Writing billing macros.", "help-desk macros --create --from drafts/billing-*.md", "created 5 macros", "Five billing macros are live in the help desk.")],
  "LAR-14": [b("Owner sees seats; members don't.", "Building Settings → Family.", "xcodebuild test -scheme Larkspoon -only-testing SeatManagementTests", "Executed 9 tests, with 0 failures", "Seat list and remove-member work on iOS."),
    b("Transfer ownership is the tricky case.", "Adding ownership transfer.", "./gradlew :app:testDebugUnitTest --tests '*Seats*'", "BUILD SUCCESSFUL · 12 tests", "Seat management ships on both platforms, including ownership transfer.")],
  "LAR-15": [b("Need a writer before launch.", "Requesting approval to hire a writer.", "paperclip approvals create --type hire_agent --name Lena", "approval created · pending board", "Hire request for Lena is with Nora.")],
  "LAR-16": [b("Five competitors, family tier only.", "Recording family-tier prices.", "pricewatch fetch --set competitors --tier family", "5 prices recorded · range $9.99–$14.99", "Week 1 prices recorded; nobody changed price this week.")],
  "LAR-17": [b("recipe.servings is nil for imported recipes.", "Reproducing the export crash.", "xcrun simctl launch booted app.larkspoon --export-plan fixtures/imported.json", "Fatal error: Unexpectedly found nil while unwrapping recipe.servings", "Repro found: imported recipes have no servings.",
      { file: "ios/Larkspoon/Export/MealPlanExport.swift", add: 1, del: 1, diff: "@@ -42,7 +42,7 @@ struct MealPlanExport {\n-    let servings = recipe.servings!\n+    let servings = recipe.servings ?? household.defaultServings\n" }),
    b("Ship the fix in the next patch.", "Verifying the export fix.", "xcodebuild test -scheme Larkspoon -only-testing MealPlanExportTests", "Executed 6 tests, with 0 failures", "Fixed: missing servings fall back to the household default. In 3.3.3.")],
  "LAR-18": [b("Week 2: sync and onboarding are the critical path.", "Writing week 2 priorities.", "paperclip issues list --status in_progress --group assignee", "Ada 1 · Pip 1 · Kai 1 · Iris 0", "Week 2 plan posted: real-time sync, onboarding screens, load test.")],
  "LAR-19": [b("500 households, 2 minutes each run.", "Running the 500-household load test.", "pnpm loadtest --fixture households-500 --duration 300s", "p50 64 ms · p95 184 ms · errors 0", "p95 stays under 190 ms at 500 households. CSV attached."),
    b("Re-run after the index change to compare.", "Comparing before and after the index.", "pnpm loadtest --fixture households-500 --duration 120s --compare last", "p95 184 → 171 ms", "With the new index p95 dropped to 171 ms. Results attached.")],
  "LAR-20": [b("Tag first, then count.", "Tagging the 140 beta replies.", "survey tag --file beta-replies.csv --taxonomy themes.yml", "tagged 140 · 4 themes · 7 untagged", "Replies tagged; 4 themes."),
    b("Summary with numbers, sharing first.", "Writing the summary.", "survey count --file beta-feedback-tags.csv --by theme", "stop texting 58 · who added 31 · kids 19 · duplicates 9", "Summary is up: 41% say the shared list is the feature. CSV attached.")],
  "LAR-21": [b("One recipe, one tip, one product note.", "Drafting the week 2 newsletter.", "newsletter preview --issue week-2", "rendered 1 email · 612 words", "Week 2 newsletter drafted: miso salmon, batch-cooking tip, Family beta note.")],
  "LAR-22": [b("Price comes from plan config.", "Adding the Family product to Stripe.", "stripe products list --limit 3", "prod_solo · Larkspoon Solo\nprod_family · Larkspoon Family (draft)", "Family product created in Stripe test mode."),
    b("Upgrade sheet reads the price at runtime.", "Building the upgrade sheet.", "pnpm test billing", "44 passed", "Upgrade flow reads the price from plan config. PR #415 is ready for review.",
      { file: "server/src/billing/plans.ts", add: 4, del: 1, diff: "@@ -9,6 +9,9 @@ export const plans = {\n   solo: { stripePrice: env.STRIPE_PRICE_SOLO },\n-  // family: TODO\n+  family: {\n+    stripePrice: env.STRIPE_PRICE_FAMILY,\n+    seats: 6,\n+  },\n };\n" })],
  "LAR-23": [b("Landing page, email, ads, newsletter.", "Planning launch week.", "paperclip issues create --parent LAR-23 --batch launch-week.yml", "created LAR-25, LAR-26", "Launch plan split into landing page and ads; email follows."),
    b("Paid social needs board approval.", "Costing paid social.", "ads estimate --budget-per-day 120 --days 5", "est. reach 41,000 · est. installs 380", "Asked the board for $600 of launch-week paid social.")],
  "LAR-24": [b("Three inputs: survey, competitors, cost per household.", "Pulling the pricing inputs.", "close metrics --month last --metric cost_per_household", "cost_per_household: $1.40", "Inputs collected; memo tomorrow."),
    b("Margin = 0.85 × (1 − refunds) − 1.40 / price.", "Computing margins for three prices.", "python3 pricing.py --prices 9.99 11.99 13.99 --refunds 0.021", "9.99 → 69.2%\n11.99 → 71.5%\n13.99 → 73.2%", "Memo rev 2 adds refunds: $9.99 falls under the 70% floor.")],
  "LAR-25": [b("Lead with the list, per Sol's research.", "Drafting the landing page.", "pnpm --filter site build && pnpm --filter site preview --port 5174", "preview ready at http://localhost:5174/family", "First draft is up; preview linked.",
      { file: "site/src/pages/family.astro", add: 5, del: 0, diff: "@@ -1,3 +1,8 @@\n+<Hero title=\"Stop texting the grocery list.\" image=\"/img/family-hero@2x.png\" />\n+<Section title=\"What you share\" />\n+<Section title=\"What it costs\" price={plans.family.displayPrice} />\n+<Section title=\"How to invite\" />\n+<Faq items={familyFaq} />\n" }),
    b("Price must come from config; FAQ says 6.", "Fixing Sam's two review notes.", "rg -n \"up to 8\" site/src", "site/src/content/faq.md:12: How many people? Up to 8.", "Price now reads from plan config; FAQ says 6.")],
  "LAR-26": [b("Six headlines, one per creative.", "Rendering six ad variants.", "ads render --template square --headlines headlines.txt", "rendered 6 × 1080×1080", "Six creatives rendered."),
    b("Nora kept four.", "Exporting the kept variants.", "ads export --keep 1,2,3,5", "exported 4 creatives", "Four creatives ready for launch week.")],
  "LAR-27": [b("Same five competitors as last week.", "Checking for price changes.", "pricewatch fetch --set competitors --tier family --diff last", "1 change: Mealtime Family $12.99 → $11.99", "Week 2: Mealtime cut its family tier to $11.99.")],
  "LAR-28": [b("Invite, accept, decline, seat limit.", "Writing the invite-flow end-to-end tests.", "pnpm e2e --project ios --grep invite", "6 passed (2m 41s)", "iOS invite tests pass; Android next."),
    b("Android emulator is slower; raise timeouts.", "Running the invite suite on Android.", "pnpm e2e --project android --grep invite", "5 passed · 1 timed out (seat-limit)", "Android seat-limit test is flaky; investigating.")],
  "LAR-29": [b("Build 212 with Family behind the flag.", "Archiving the 3.4 build.", "fastlane ios release build:212", "Uploaded 3.4 (212) to App Store Connect", "3.4 (212) uploaded and submitted for review."),
    b("Check review status; nothing to do until it moves.", "Checking App Store review.", "fastlane ios review_status", "3.4 (212): In Review", "Still in review. Next check in 2 hours.")],
  "LAR-30": [b("Week 3: the bug is the launch.", "Writing week 3 priorities.", "paperclip issues list --label launch-blocker", "LAR-32 in progress", "Week 3 plan posted: fix duplicates, approve landing page, price, ship 3.4.")],
  "LAR-31": [b("Collect every ticket here and reply with the workaround.", "Linking duplicate-item tickets.", "help-desk search --tag duplicate-items --status open", "11 open tickets · all Family beta", "11 tickets linked, each answered with the delete-the-copy workaround."),
    b("Theo asked for a count twice a day.", "Updating the ticket count.", "help-desk search --tag duplicate-items --status open --count", "14", "Now 14 open tickets; two families asked for a refund (LAR-38).")],
  "LAR-32": [b("Merge dedupes by client ID; offline adds get a new ID.", "Reading the list merge step.", "rg -n \"clientItemId\" server/src/lists/merge.ts", "server/src/lists/merge.ts:41: const key = item.clientItemId;", "Root cause found: offline adds get a fresh client ID, so they never collide.")],
  "LAR-33": [b("Same signature as LAR-32.", "Checking the Sentry event.", "sentry issues show LARKSPOON-API-7Q", "duplicate key value violates unique constraint \"list_items_client_id_key\"", "Duplicate of LAR-32; closing this one.")],
  "LAR-34": [b("Week 3 newsletter teases Family Plans.", "Drafting the week 3 newsletter.", "newsletter preview --issue week-3", "rendered 1 email · 540 words", "Week 3 newsletter drafted with a Family Plans teaser; waiting on Sam's review.")],
  "LAR-35": [b("Prepare the fixture now so the pass starts the minute LAR-32 merges.", "Seeding the Android regression fixture.", "pnpm e2e:fixture households-500 --platform android", "seeded 500 households · 1,912 shared lists", "Fixture ready; waiting on LAR-32 to merge before the regression pass.")],
  "LAR-36": [b("Everything that must be true, with owners.", "Writing the launch checklist.", "paperclip issues list --label launch-blocker,marketing --status '!done'", "LAR-32 · LAR-25 · LAR-24 · LAR-29 · LAR-37", "Launch plan document is up; human-only steps are in a checkbox card for Nora.")],
  "LAR-37": [b("Lead with sharing, then price.", "Drafting the launch email.", "email preview --template launch --audience trial", "rendered for 4,200 recipients", "Launch email drafted; send at launch, 10:00 local.")],
};
/** No-task runs per agent (chat, timer, reviews, standing checks). One distinct beat each, cycled. */
export const agentBeats = {
  wren: [b("Hourly check: what changed since the last heartbeat?", "Reviewing open work.", "paperclip issues list --updated-since 1h", "3 updated · 0 blocked new", "Nothing new needs me; plan unchanged."),
    b("Budgets: who is close to the line?", "Checking spend against budgets.", "paperclip costs --month --by agent --top 3", "Felix 82% · Pip 64% · Kai 51%", "Flagged Felix's spend to Nora; creatives are the driver."),
    b("Board update draft.", "Drafting the weekly board note.", "paperclip issues list --status done --since 7d --count", "9", "Board note drafted: 9 tasks done this week, launch on track.")],
  otto: [b("Review queue first.", "Reviewing open pull requests.", "gh pr list --state open --json number,title", "#402 Real-time list sync\n#405 Seat settings", "Reviewed two PRs; one change requested."),
    b("Partner API spike scope.", "Sizing the Greengage cart prototype.", "rg -n \"cart\" docs/partners/greengage.md", "docs/partners/greengage.md:22: POST /carts/{id}/items", "Prototype is half a day; logged as LAR-40.")],
  mira: [b("Design review for onboarding.", "Reviewing Pip's screens.", "figma comments --file onboarding --unresolved", "3 unresolved", "Left notes on spacing and the invite copy."),
    b("Brand check on the ads.", "Reviewing ad creatives against the brand.", "figma comments --file ads --unresolved", "2 unresolved", "Ads match the palette; one headline needs plain words."),
    b("Store screenshot plan for Nora.", "Planning store screenshots.", "figma frames --file store-3.4", "5 frames", "Proposed two tasks to Nora in chat.")],
  felix: [b("Launch channels and costs.", "Comparing paid social channels.", "ads report --last 30d --by channel", "Instagram CPI $1.42 · TikTok $1.88", "Instagram first for launch week.")],
  hal: [b("Morning digest of new tickets.", "Running the support digest.", "help-desk digest --since yesterday", "23 new · 19 answered · median first reply 2h 40m", "Digest posted to Support Desk."),
    b("Update Nora in chat.", "Summarising duplicate-items tickets for Nora.", "help-desk search --tag duplicate-items --count", "14", "Sent Nora the ticket count and the refund request.")],
  iris: [b("Weekly payout check.", "Matching this week's payouts.", "close reconcile --week --sources stripe,appstore", "matched 214 of 214", "Payouts match. xAI invoice $9.30 recorded."),
    b("Spend report.", "Building the month-to-date spend report.", "paperclip costs --month --by provider", "Anthropic 117.48 · OpenAI 57.02 · Google 29.00 · xAI 9.30 · Cursor 7.20", "Spend report posted.")],
  pip: [b("Ad art support for Felix.", "Exporting ad backgrounds at 2x.", "figma export --frames ads/backgrounds --scale 2", "exported 6 frames @2x", "Ad backgrounds exported for Felix."),
    b("Hero art for the landing page.", "Exporting the landing hero.", "figma export --frames landing/hero --scale 2", "exported family-hero@2x.png", "Landing hero exported.")],
  sol: [b("Survey for the pricing memo.", "Pulling willingness-to-pay answers.", "survey count --file beta-replies.csv --question price", "$9.99 84% · $11.99 61% · $13.99 22%", "Sent the price answers to Iris."),
    b("Cost-per-household inputs for the close.", "Collecting usage per household.", "posthog query --insight active-households --month last", "927 active households", "Usage numbers sent to Iris.")],
  lena: [b("Voice guide for launch copy.", "Updating the Larkspoon voice notes.", "rg -n \"we never\" brand/voice.md", "brand/voice.md:8: we never say 'revolutionary'", "Voice notes updated for launch copy.")],
  kai: [b("Crash reports after 3.3.3.", "Checking crash-free sessions.", "sentry stats --release 3.3.3 --metric crash_free_sessions", "99.7%", "Crash-free sessions at 99.7%.")],
  ada: [b("Index health before the fix.", "Checking list_items indexes.", "psql -c \"\\di list_items*\"", "list_items_pkey · list_items_list_id_idx", "Two indexes; no unique key on names yet.")],
  rosa: [b("Sentry triage.", "Triaging new Sentry alerts.", "sentry issues list --unresolved --since 24h", "2 new · both known", "No new bugs; both alerts map to open tasks.")],
  summarizer: [b("Refresh the status cards.", "Summarising watched tasks.", "paperclip status-cards refresh --changed-only", "3 cards · 2 changed", "Status cards refreshed.")],
};

/**
 * Follow-up beats for runs beyond a task's written beats (heartbeat check-ins between the story beats).
 * Each text names the task and the run's weekday, so no line repeats across tasks or within a thread.
 * Placeholders: {key} {title} {day} (weekday of the run), {n} (follow-up number on this task).
 */
export const followUps = [
  b("See what moved on {key} since the last pass.", "Checking {key} for new comments and linked work.", "paperclip issues show {key} --activity --since 24h", "{n} new events · 0 blocking", "{day} check on \"{title}\": read the new activity, nothing blocks the next step."),
  b("Make sure the plan for {key} still matches the comments.", "Re-reading the {key} thread.", "paperclip issues comments {key} --tail 5", "5 comments · last from the assignee", "{day}: \"{title}\" is on track. Notes updated; no questions for the board."),
  b("Confirm the linked work for {key} is still green.", "Checking linked runs and checks for {key}.", "paperclip issues runs {key} --status failed --since 48h", "0 failed runs", "{day}: linked checks for \"{title}\" are green. Continuing from where the last run stopped."),
  b("Tidy {key} before picking up the next piece.", "Updating the {key} checklist.", "paperclip issues checklist {key}", "{n} of 6 items done", "{day}: ticked off finished items on \"{title}\" and set the next step."),
];
