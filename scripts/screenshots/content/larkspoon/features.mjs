/**
 * features.mjs — everything else in the content plan that is not org, tasks, runs or threads:
 * approvals §21, decisions §22, cards §9–§15, documents/artifacts §14–§15, work products §9/§19, routines §17,
 * chats §13, responsibilities §16, finance §4, invite §3. Pure data.
 */
import { words } from "./time.mjs";

export const approvals = [
  { key: "AP5", type: "hire_agent", by: "wren", at: "D-12 09:40", status: "approved", decidedAt: "D-12 10:15", task: "LAR-15",
    payload: { name: "Lena", role: "general", title: "Content & Social Writer", capabilities: "Landing pages, launch emails, the newsletter, social posts. Writes in the Larkspoon voice.", adapterType: "claude_local", budgetMonthlyCents: 2000 },
    comments: [["nora", "D-12 10:14:32", "Yes. Start with the landing page."]] },
  { key: "AP6", type: "request_board_approval", by: "iris", at: "D-9 14:00", status: "rejected", decidedAt: "D-9 16:20",
    payload: { title: "Offer a lifetime plan at $149", summary: "One-time $149 for lifetime Solo. Brings cash forward; about 40 takers expected from the trial list.", recommendedAction: "Approve a two-week test." },
    comments: [["nora", "D-9 16:19:08", "Not before we know Family retention."]] },
  { key: "AP3", type: "request_board_approval", by: "felix", at: "D-2 11:05", status: "pending", task: "LAR-23",
    payload: { title: "Spend $600 on launch-week paid social", summary: "4 kept creatives, 5 days, $120/day cap on Instagram and TikTok. Linked to LAR-23.", recommendedAction: "Approve $600, released on launch day.", risks: ["If launch moves, the spend moves with it."] },
    comments: [["wren", "D-2 11:40:51", "Fine by me if the launch date holds."]] },
  { key: "AP1", type: "approve_ceo_strategy", by: "wren", at: "D-1 17:30", status: "pending",
    payload: { title: "Next quarter: launch Family Plans, then grocery partners",
      plan: "1. Launch Family Plans and stabilise shared lists.\n2. Lift trial-to-paid conversion from 9% to 14%.\n3. Sign one grocery delivery partner.\n\nHire: a Partnerships Lead to run partner outreach.",
      summary: "Launch and stabilise, then conversion, then one grocery partner." },
    comments: [["sam", "D-1 18:02:17", "Agree on order. I'd add 'who added this' to the first month."]] },
  { key: "AP2", type: "hire_agent", by: "wren", at: "D0 08:10", status: "pending",
    payload: { name: "Juno", role: "general", title: "Partnerships Lead", capabilities: "Finds and talks to grocery delivery partners, drafts outreach, tracks replies.", adapterType: "codex_local", budgetMonthlyCents: 3000, icon: "globe" } },
];

/** Decisions (agent-authored from a run on the origin task). */
export const decisions = [
  { key: "D4", agent: "otto", origin: "LAR-11", at: "D-6 16:40", title: "Turn on real-time sync for everyone, not just Family?",
    body: "Sync has been stable for beta households for four days. Turning it on for Solo too means one code path instead of two.",
    options: [["everyone", "Everyone"], ["family", "Family only"]], resolve: { decide: "everyone", at: "D-6 17:05" } },
  { key: "D5", agent: "felix", origin: "LAR-26", at: "D-2 10:30", title: "Hold paid social until the landing page is live?",
    body: "Ads that link to a page without a price may waste spend.", options: [["hold", "Hold"], ["run", "Run now"]], resolve: { dismiss: "Superseded by the $600 board approval request.", at: "D-1 09:00" } },
  { key: "D3", agent: "hal", origin: "LAR-31", at: "D0 09:10", title: "Give the 14 affected families a free month ($97.86)?",
    body: "14 Family beta households hit the duplicate-items bug. Two asked for a refund already (LAR-38). A free month for all 14 costs $97.86.",
    options: [["all", "Yes, all 14"], ["askers", "Only those who ask"], ["no", "No"]], triage: "this_week" },
  { key: "D2", agent: "kai", origin: "LAR-29", at: "D0 07:48", title: "Release iOS 3.4 as soon as it's approved, and ship the list fix in 3.4.1?",
    body: "3.4 (212) is in App Store review. The duplicate-items fix is server-side except for the offline replay change, which needs an app update.",
    options: [["release", "Release when approved"], ["hold", "Hold 3.4 for the fix"]], triage: "today", queue: true },
  { key: "D1", agent: "wren", origin: "LAR-36", at: "D0 07:10", title: "If the sync fix isn't verified by 18:00 today, move launch to {D+4}?",
    body: "Launch is {D+1}. If LAR-32 isn't verified by 18:00, I'd rather move than ship shared lists with a known duplicate bug.",
    options: [["move", "Move to {D+4}"], ["ship", "Ship {D+1} with shared lists in beta"]], triage: "today", queue: true },
];
export const decisionQueue = { key: "launch-week", name: "Launch week", description: "Decisions that must be made before launch." };

/** Thread cards (interactions). by = agent that asked. */
export const cards = [
  { task: "LAR-25", kind: "ask_user_questions", by: "lena", at: "D-6 10:41", resolvedAt: "D-6 11:05", title: "Which headline should lead?",
    questions: [{ id: "headline", prompt: "Which headline should lead?", options: [["one-plan", "One plan for the whole house"], ["dinner", "Dinner, sorted, for everyone"], ["texting", "Stop texting the grocery list"]] }],
    answers: [{ questionId: "headline", optionIds: ["texting"] }], summary: "It's the complaint we hear most in support." },
  { task: "LAR-24", kind: "ask_user_questions", by: "iris", at: "D-1 17:11", title: "Monthly price for the Family plan", submitLabel: "Submit",
    questions: [
      { id: "price", prompt: "Monthly price for the Family plan", options: [["p999", "$9.99", "Easiest yes: 84% of beta families call it fair. Margin 69.2%, below the 70% floor."],
        ["p1199", "$11.99", "61% call it fair. Margin 71.5%. About +$695 MRR in month one.", true], ["p1399", "$13.99", "Margin 73.2%, but only 22% call it fair."]] },
      { id: "annual", prompt: "Offer an annual plan at launch?", options: [["yes", "Yes, 2 months free"], ["later", "Not yet, add it in a month"]] },
      { id: "notes", prompt: "Anything else I should factor in?", text: true, required: false },
    ] },
  { task: "LAR-26", kind: "request_item_verdicts", by: "felix", at: "D-2 16:11", resolvedAt: "D-1 11:30", prompt: "Which creatives should run in launch week?",
    items: [["ad1", "Stop texting the grocery list"], ["ad2", "One list. Everyone."], ["ad3", "Who's buying milk?"], ["ad4", "Dinner, sorted, for everyone"], ["ad5", "Kids can add, you approve"], ["ad6", "Up to 6 people, one price"]],
    // plan: keep 1,2,3,5; drop 4 ("Who's buying milk?") and 6. Plan numbering lists "Who's buying milk?" as #3 in §15 but calls it #4 in the verdicts; we keep the headline rule.
    verdicts: { ad1: "approve", ad2: "approve", ad3: ["reject", "Reads like a joke ad."], ad4: "approve", ad5: "approve", ad6: ["reject", "Price isn't decided."] } },
  { task: "LAR-36", kind: "request_checkbox_confirmation", by: "wren", at: "D-1 10:25", title: "Tick the human-only steps that are done.",
    prompt: "Tick the human-only steps that are done.", options: [["listing", "Read the store listing on a real phone"], ["theo", "Theo confirmed for launch-day support"], ["press", "Press note sent to the 12-person list"]] },
  { task: "LAR-38", kind: "request_confirmation", by: "hal", at: "D0 08:42", title: "Refund $6.99 to 2 families via Stripe?",
    prompt: "Refund this month ($6.99 each) to the Achterberg and Okonkwo households? Stripe refunds are set to Ask first.", acceptLabel: "Refund both", rejectLabel: "Not now" },
];

/** Execution policies. */
export const policies = {
  "LAR-25": { stages: [{ type: "review", user: "sam" }, { type: "approval", user: "nora" }], state: { current: "approval", user: "nora", returnTo: "lena", changesRequested: 1 } },
  "LAR-22": { stages: [{ type: "review", agent: "otto" }], state: { current: "review", agent: "otto", returnTo: "ada" } },
  "LAR-34": { stages: [{ type: "review", user: "sam" }], state: { current: "review", user: "sam", returnTo: "lena" } },
};

/** Documents (markdown only at this commit). by = agent author. revisions: earlier bodies first. */
export const documents = [
  { task: "LAR-1", key: "plan", title: "Family Plans v1 spec", by: "otto", at: "D-17 15:50", body: `# Family Plans v1

**Scope:** one shared meal plan, one shared grocery list, up to 6 people, the owner pays.
**Out of scope:** per-person diets, multiple lists per household.

## Sync

\`\`\`mermaid
sequenceDiagram
  participant A as Phone A
  participant S as Server
  participant B as Phone B (offline)
  A->>S: add "oat milk"
  S-->>A: ok (id 101)
  B->>B: add "oat milk" (queued)
  B->>S: replay queue on reconnect
  S-->>B: merged into 101
  S-->>A: list updated
\`\`\`

## Seats
The owner sees seats used and can remove a member. Kids under 16 join without an account.
` },
  { task: "LAR-3", key: "help-center", title: "Help center: top 20 answers", by: "hal", at: "D-10 15:30", body: "# Help center: top 20 answers\n\n1. **How is my list sorted?** By aisle, using your store's layout.\n2. **How do I cancel?** Settings → Plan → Cancel. You keep access until the end of the month.\n3. **Can I import a recipe from a link?** Yes. Paste the link into Add recipe.\n\n…17 more in the help desk." },
  { task: "LAR-8", key: "positioning", title: "Positioning", by: "felix", at: "D-12 12:00", body: "# Positioning\n\n**One meal plan and one grocery list for everyone at home.**\n\nFor people who already plan dinners with Larkspoon and are tired of texting the list around.\n\nAlternates:\n- Dinner, sorted, for everyone.\n- Stop texting the grocery list.\n- One list. Everyone." },
  { task: "LAR-10", key: "summary", title: "Grocery partners with public APIs", by: "sol", at: "D-11 14:10", body: "# Grocery partners with public APIs\n\n| Partner | Cart API | Auth | Notes |\n|---|---|---|---|\n| Greengage Market | Yes (v2) | OAuth 2 | Items by SKU; we'd need a product match |\n| Basketful | Yes | API key | US only |\n| Harvest Run | Partner-only | — | Contact sales |\n\nThree of eight services have a usable public cart API. Sources are linked in the comments." },
  { task: "LAR-20", key: "summary", title: "What beta families told us", by: "sol", at: "D-7 15:40", body: `# What beta families told us

140 replies from Solo subscribers who tried Family beta. Tags in \`beta-feedback-tags.csv\`.

## Top themes
1. **"I stop texting the list."** 58 replies (41%). The shared list is the feature. The shared plan matters less.
2. **Who added what.** 31 replies (22%) want to see who added an item.
3. **Kids' accounts.** 19 replies (14%) want a teen to add items without paying.
4. **Duplicates.** 9 replies (6%) saw an item twice. (Before the weekend spike, so likely the same bug as LAR-32.)

## Price
"What's a fair monthly price for up to 6 people?"
- $9.99: 84% fair or cheap
- $11.99: 61%
- $13.99: 22%

## What I'd do
- Lead the landing page with the list, not the plan.
- Put "who added this" on the roadmap; it's cheap and asked for often.
- Treat price answers as an upper bound: these people already pay.
` },
  { task: "LAR-24", key: "pricing-memo", title: "Pricing memo", by: "iris", at: "D-5 10:02", revisions: [{ at: "D-6 16:30", body: "rev1" }], body: `# Pricing memo: Family plan

**Recommendation: $11.99/month.**

## Inputs
- Solo: $6.99/month, 927 subscribers, $6,480 MRR.
- Cost per active household: $1.40/month (AI + infrastructure), from last month's close (LAR-9).
- Store fees: 15%. Refunds on upgrades: about 2.1% (Inés).
- Beta survey (LAR-20): 140 Solo subscribers. Read as an upper bound (Sol).
- Competitors (LAR-27): family tiers run 1.5× to 2.2× the solo price.

## Options
| Price | × Solo | Say it's fair | Margin after fees and refunds | Upgrades (est.) | MRR added, month 1 |
|---|---|---|---|---|---|
| $9.99 | 1.43× | 84% | 69.2% | 20% (185) | +$555 |
| **$11.99** | **1.72×** | **61%** | **71.5%** | **15% (139)** | **+$695** |
| $13.99 | 2.00× | 22% | 73.2% | 6% (56) | +$392 |

Margin = 0.85 × (1 − 0.021) − 1.40 / price.

## Why not $9.99
It fails the 70% floor once refunds are counted, and it earns less even with more upgrades.

## Why not $13.99
Highest margin, but only 1 in 5 beta families would pay it. Upgrades drop to about 6%.

## Open
Annual plan at launch or a month later. No strong data either way.
` },
  { task: "LAR-36", key: "plan", title: "Launch plan: Family Plans", by: "wren", at: "D-1 10:20", get body() { return words(`# Launch plan: Family Plans

**Launch:** {D+1}, 10:00 local, all platforms.
**Owner:** Wren. **Go/no-go:** Nora, {D0} 18:00.

## Must be true before launch
| Item | Owner | Task | State |
|---|---|---|---|
| Duplicate-items fix merged and backfilled | Ada | LAR-32 | In progress |
| Android regression pass | Rosa | LAR-35 | Blocked by LAR-32 |
| Billing: Family product and upgrade flow | Ada | LAR-22 | In review (Otto) |
| Price chosen | Iris → Nora | LAR-24 | Waiting on Nora |
| Landing page approved | Lena → Nora | LAR-25 | Waiting on Nora |
| iOS 3.4 approved in store review | Kai | LAR-29 | Waiting on store |
| Launch email ready | Lena | LAR-37 | Drafted |

## Human-only steps
- Read the store listing once on a real phone.
- Theo on support from 09:00 to 18:00 on launch day.
- Send the press note to the 12 people on the list.

## If the fix isn't verified by {D0} 18:00
Move launch to {D+4}. Ship 3.4 with Family Plans hidden behind the remote flag, turn it on {D+4}.

## After launch
- Day 1: Hal posts ticket counts at 12:00 and 17:00.
- Day 3: Iris reports upgrades and refunds.
- Day 7: Wren writes a one-page review for the board.
`); } },
  { task: "LAR-37", key: "draft", title: "Launch email draft", by: "lena", at: "D-1 16:10", body: "# Subject: Your whole household, one grocery list\n\nHi {first_name},\n\nYou've been planning dinners with Larkspoon. Now everyone at home can share the plan and the list.\n\n- Add \"oat milk\" from the bus; it's on the list before you get to the shop.\n- Up to 6 people. Your Solo plan moves over, so you never pay twice.\n\n[Try Family free for 14 days]" },
];
/** Pricing memo rev 1 (before refunds). */
export const pricingRev1 = `# Pricing memo: Family plan

**Recommendation: $11.99/month.**

| Price | Say it's fair | Margin after fees |
|---|---|---|
| $9.99 | 84% | 71.0% |
| **$11.99** | **61%** | **73.3%** |
| $13.99 | 22% | 75.0% |

Refunds not included yet.
`;

/** Attachments that are artifacts (uploaded at task level, authored by the agent). */
export const attachments = [
  { task: "LAR-9", file: "P&L last month.pdf", by: "iris", at: "D-12 16:40" },
  { task: "LAR-9", file: "close-checklist.csv", by: "iris", at: "D-12 16:41" },
  { task: "LAR-12", file: "onboarding-1-plan.png", by: "pip", at: "D-9 15:00" },
  { task: "LAR-12", file: "onboarding-2-list.png", by: "pip", at: "D-9 15:01" },
  { task: "LAR-12", file: "onboarding-3-invite.png", by: "pip", at: "D-9 15:02" },
  { task: "LAR-12", file: "kitchen-table@2x.png", by: "pip", at: "D-8 15:50" },
  { task: "LAR-19", file: "loadtest-500-households.csv", by: "rosa", at: "D-6 11:30" },
  { task: "LAR-20", file: "beta-feedback-tags.csv", by: "sol", at: "D-7 15:35" },
  { task: "LAR-21", file: "newsletter-week-2.html", by: "lena", at: "D-7 09:20" },
  { task: "LAR-25", file: "landing-copy.html", by: "lena", at: "D-2 13:38" },
  ...["ad-01-list.png", "ad-02-everyone.png", "ad-03-milk.png", "ad-04-dinner.png", "ad-05-kids.png", "ad-06-price.png"].map((f, i) => ({ task: "LAR-26", file: f, by: "felix", at: `D-2 16:0${i}` })),
];

/** Work products. */
export const workProducts = [
  { task: "LAR-5", type: "pull_request", title: "#388 Household invites by link", status: "merged", by: "kai", at: "D-11 17:00", number: 388, repo: "larkspoon/app", branch: "LAR-5-invite-links", add: 412, del: 37 },
  { task: "LAR-7", type: "pull_request", title: "#391 Shared list schema", status: "merged", by: "ada", at: "D-13 15:20", number: 391, repo: "larkspoon/app", branch: "LAR-7-shared-lists", add: 188, del: 12 },
  { task: "LAR-11", type: "pull_request", title: "#402 Real-time list sync", status: "merged", by: "ada", at: "D-6 17:20", number: 402, repo: "larkspoon/app", branch: "LAR-11-realtime-sync", add: 631, del: 104 },
  { task: "LAR-22", type: "pull_request", title: "#415 Family plan billing", status: "ready_for_review", by: "ada", at: "D0 09:18", number: 415, repo: "larkspoon/app", branch: "LAR-22-family-billing", add: 112, del: 2 },
  { task: "LAR-32", type: "branch", title: "LAR-32-dedupe-list-items", status: "active", by: "ada", at: "D-1 16:46" },
  { task: "LAR-32", type: "pull_request", title: "#418 Dedupe shared list items on insert and replay", status: "draft", by: "ada", at: "D-1 16:47", number: 418, repo: "larkspoon/app", branch: "LAR-32-dedupe-list-items", add: 36, del: 4, primary: true },
  { task: "LAR-32", type: "preview_url", title: "Preview: list fix on port 5173", status: "active", by: "ada", at: "D-1 16:47", url: "http://localhost:5173" },
  { task: "LAR-25", type: "preview_url", title: "Preview: /family", status: "active", by: "lena", at: "D-5 15:19", url: "http://localhost:5174/family" },
];

/** Routines (content plan §17). Weekday words from D0. `instructions`: the routine's instructions (its description). */
export const routines = [
  { key: "weekly", title: "Weekly plan", agent: "wren", project: "ops", created: "D-20 08:30",
    instructions: "Write this week's plan as a task: the three priorities, who owns each, and what is blocked. Link last week's plan and say what slipped.", triggers: [{ kind: "schedule", day: -2, hhmm: "08:00" }, { kind: "api", label: "Run from the CLI" }],
    runs: [["D-16 08:00", "issue_created", "LAR-6"], ["D-9 08:00", "issue_created", "LAR-18"], ["D-2 08:00", "issue_created", "LAR-30"]] },
  { key: "newsletter", title: "{D-1} newsletter", agent: "lena", project: "launch", created: "D-12 10:30",
    instructions: "Draft this week's newsletter in the Larkspoon voice: one product update, one dinner idea, one tip. Send the draft to Felix for review before 14:00.", triggers: [{ kind: "schedule", day: -1, hhmm: "10:00" }],
    runs: [["D-8 10:00", "issue_created", "LAR-21"], ["D-1 10:00", "issue_created", "LAR-34"]] },
  { key: "pricewatch", title: "Competitor price watch", agent: "sol", project: "partners", created: "D-12 13:00",
    instructions: "Check the family-plan prices of the five apps in the comparison sheet. Report only what changed since last week.", triggers: [{ kind: "schedule", day: -5, hhmm: "14:00" }],
    runs: [["D-12 14:00", "issue_created", "LAR-16"], ["D-5 14:00", "issue_created", "LAR-27"]] },
  { key: "sentry", title: "Sentry alert triage", agent: "rosa", project: "family", created: "D-14 09:00", triggers: [{ kind: "webhook" }],
    runs: [["D-11 07:52", "issue_created", "LAR-17"], ["D-2 11:48", "issue_created", "LAR-33"], ["D-2 11:51", "coalesced", null], ["D-1 08:14", "coalesced", null]] },
  { key: "digest", title: "Support digest", agent: "hal", project: "support", created: "D-16 06:00", triggers: [{ kind: "heartbeat" }], checks: "digest" },
  { key: "payout", title: "Payout check", agent: "iris", project: "ops", created: "D-15 08:00", triggers: [{ kind: "heartbeat" }], checks: "payout" },
];

/** Agent chats (content plan §13). unread = last N agent messages unread by Nora. */
export const chats = [
  { agent: "iris", unread: 0, messages: [
    ["nora", "D-1 17:20", "Before I pick: what does $11.99 do for the $10k goal?"],
    ["iris", "D-1 17:22", "Not enough on its own. If 15% of Solo subscribers upgrade (139 of 927), that's about +$695 MRR in month one, taking us from $6,480 to about $7,175. The rest has to come from new households. That's the launch campaign's job."],
    ["nora", "D-1 17:25", "Wouldn't $9.99 get more people to upgrade?"],
    ["iris", "D-1 17:27", "More people (I'd guess 20%), but less money: about +$555. It also drops margin to 69.2% after refunds, under the 70% floor Wren set. That's why I don't recommend it."],
    ["nora", "D-1 17:30", "Ok. I'll answer in the task tomorrow."],
    ["iris", "D-1 17:31", "Thanks. The card is in LAR-24 and in your Inbox."]] },
  { agent: "mira", unread: 2, messages: [
    ["nora", "D-1 18:05", "We need store screenshots for 3.4 that show Family Plans. What would you do?"],
    ["mira", "D-1 18:08", "Five screens, in onboarding order: shared plan, shared list, invite, seats, the week view. Pip drew most of these for LAR-12, so it's mainly layout and captions. One question: captions in the app's voice (\"Dinner, sorted\") or plain (\"Share your meal plan\")?"],
    ["nora", "D-1 18:12", "Plain."],
    ["mira", "D0 07:30", "Here's what I'd set up. Nothing is created until you accept.", { proposal: [["Store screenshots for iOS 3.4: five Family Plans screens", "pip", "family", "high"], ["Caption copy for the five screenshots, plain voice", "lena", "launch", "medium"]] }],
    ["mira", "D0 07:31", "Pip is at 82% of his budget, so his part is layout only, no new illustrations."]] },
  { agent: "wren", unread: 0, messages: [
    ["nora", "D0 07:40", "Morning. Where are we for {D+1}?"],
    ["wren", "D0 07:43", "Three things stand between us and launch.\n1. LAR-32, the duplicate-items bug. Ada's fix is in a draft PR; backfill and load test are next.\n2. Your approval on the landing page, LAR-25. Sam already reviewed it.\n3. The price, LAR-24. Iris needs your pick. She recommends $11.99.\n\nEverything else on the checklist (LAR-36) is done or on track."],
    ["nora", "D0 07:45", "And if the fix slips?"],
    ["wren", "D0 07:47", "Then I'd move launch to {D+4} rather than ship shared lists with a known duplicate bug. I put it in your Inbox as a decision so it's on record. I need an answer by 18:00 today."],
    ["nora", "D0 07:49", "Ok. Why is Felix paused?"],
    ["wren", "D0 07:51", "He hit his $40 budget yesterday at 15:42, mostly on the ad creatives in LAR-26, which are done. The launch email is with Lena, so nothing is stuck. I'd raise him to $60 for launch week. The override is waiting in Approvals."],
    ["nora", "D0 07:52", "Leave it until {D+2}. Nothing he has this week is urgent."],
    ["wren", "D0 07:53", "Got it. I'll keep his tasks with Lena until then."]] },
  { agent: "hal", unread: 1, messages: [
    ["hal", "D0 09:11", "Update on the duplicate-items tickets: 14 open, up from 11 on {D-2}. All Family beta households. Everyone has a reply with the workaround: delete the extra copy; it won't come back after the fix."],
    ["hal", "D0 09:12", "Two families asked for this month back. I set it up in LAR-38, but Stripe refunds are \"Ask first\", so it needs your OK there. There's also a decision in Inbox about giving all 14 a free month ($97.86 total)."]] },
];

/** Responsibilities (content plan §16). `links`: projects (ids.projects keys) and routines (routine keys) filed under it. */
export const areas = [
  { title: "Product", owner: "sam", items: [
    { title: "Family Plans ships on the launch date", agent: "otto", health: "at_risk", note: "Blocked on LAR-32.", links: { projects: ["family"] } },
    { title: "Crash-free sessions stay at or above 99.5%", agent: "kai", metric: { name: "Crash-free sessions", unit: "%", dir: "at_least", target: 99.5, current: 99.7 } }] },
  { title: "Growth", owner: "nora", items: [
    { title: "Trial-to-paid conversion reaches 14%", agent: "felix", metric: { name: "Trial-to-paid conversion", unit: "%", dir: "at_least", target: 14, current: 9.8 }, health: "behind", links: { projects: ["launch"], routines: ["newsletter"] } },
    { title: "The newsletter goes out every {D-1}", agent: "lena", health: "on_track", note: "3 of 3 sent.", links: { routines: ["newsletter"] } }] },
  { title: "Customers", owner: "theo", items: [
    { title: "First response within 4 hours", agent: "hal", metric: { name: "Median first response", unit: "h", dir: "at_most", target: 4, current: 2.67 } },
    { title: "Help center covers the top 20 questions", agent: "hal" }] },
  { title: "Money", owner: "ines", items: [
    { title: "AI spend stays under $400 a month", agent: "iris", metric: { name: "AI spend this month", unit: "USD", dir: "at_most", target: 400, current: 220 } },
    { title: "Books close within 3 working days", agent: "iris", metric: { name: "Working days to close", unit: "days", dir: "at_most", target: 3, current: 3 } }] },
];

export const financeEvents = [
  // Recorded charges this month: provider invoices and seat fees (debits) against two small prepaid top-ups (credits).
  { at: "D-15 10:00", kind: "credit_purchase", direction: "credit", biller: "anthropic", usd: 50, note: "Prepaid API credits" },
  { at: "D-12 10:00", kind: "platform_fee", direction: "debit", biller: "cursor", usd: 20, note: "Monthly seat (Rosa)" },
  { at: "D-10 09:30", kind: "inference_charge", direction: "debit", biller: "openai", usd: 42.80, note: "Invoice: Felix and Kai usage to date" },
  { at: "D-7 09:30", kind: "inference_charge", direction: "debit", biller: "google", usd: 18.40, note: "Invoice: Pip and Sol usage to date" },
  { at: "D-3 09:00", kind: "inference_charge", direction: "debit", biller: "xai", usd: 9.30, note: "Invoice matched by Iris (Payout check)" },
  { at: "D-1 11:00", kind: "credit_purchase", direction: "credit", biller: "google", usd: 10, note: "Prepaid API credits" },
];
