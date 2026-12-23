/**
 * company.mjs — Saltmarsh Studio, the day-one company (bible §25).
 *
 * A first company on a fresh instance, photographed as it grows: empty, CEO hired, first strategy pending,
 * strategy approved with its first five tasks. Every time below is story time on D0 ("now" is D0 09:40).
 */
export const company = {
  name: "Saltmarsh Studio",
  description: "An independent newsletter and podcast studio.",
  budgetMonthlyCents: 100_00,
  goal: { title: "Publish two newsletter issues a week and reach 2,000 subscribers by June", level: "company", status: "active" },
};

export const ceo = { name: "CEO", role: "ceo", adapter: "claude_local", model: "claude-opus-5-5", budgetMonthlyCents: 40_00, palette: "flamingo-jade" };

/** The first strategy the CEO proposes after its first heartbeat (getting-started/watching-agents-work.md). */
export const strategy = {
  title: "First month: weekly rhythm, newsletter, podcast pilot",
  summary: "Ship the newsletter on a fixed weekly rhythm first, then pilot the podcast.",
  plan: [
    "How I read the goal",
    "Two issues a week is the engine; 2,000 subscribers by June needs about 90 new readers a week from today.",
    "",
    "Focus areas",
    "1. Newsletter: pick a platform, set up the list, publish Tuesday and Friday.",
    "2. Audience: study 10 newsletters in our niche and borrow what works.",
    "3. Podcast pilot: outline six episodes; record only once the newsletter rhythm holds.",
    "",
    "First tasks",
    "- Pick a publishing platform and set up the newsletter",
    "- Draft the first two issues",
    "- Research 10 newsletters in our niche",
    "- Outline a six-episode podcast pilot",
    "- Propose a hiring plan: writer and editor",
    "",
    "Team",
    "I run this alone for the first month. Hiring plan for a writer and an editor follows in week two.",
  ].join("\n"),
};

/** Strategy-approved tasks, created by the CEO within ten minutes (phase 3). */
export const tasks = [
  { key: "SAL-1", title: "Pick a publishing platform and set up the newsletter", status: "todo", assignee: "ceo",
    description: "Compare two or three newsletter platforms on cost, deliverability and podcast support. Pick one, set up the list and the sign-up page." },
  { key: "SAL-2", title: "Draft the first two issues", status: "todo", assignee: "ceo",
    description: "Tuesday and Friday issues for the first week. About 800 words each." },
  { key: "SAL-3", title: "Research 10 newsletters in our niche", status: "todo", assignee: "ceo",
    description: "Format, length, send day, how they grow. One paragraph each." },
  { key: "SAL-4", title: "Outline a six-episode podcast pilot", status: "backlog", assignee: null,
    description: "Episode titles, one-line premise each, possible guests. Not started until the newsletter rhythm holds." },
  { key: "SAL-5", title: "Propose a hiring plan: writer and editor", status: "todo", assignee: "ceo",
    description: "What each role does, budget per month, and when to hire." },
];

/** SAL-1 in progress: three messages from the CEO while it works (phase 3, for task-detail-with-comments). */
export const sal1Thread = [
  { at: "D0 09:18", body: "Starting with the platform. Shortlist: Buttondown, Ghost and Substack. I'm weighing cost at 2,000 subscribers, deliverability, and whether we can host the podcast feed in the same place." },
  { at: "D0 09:27", body: "Ghost leads: about $25/month at 2,000 members, custom domain, and a native podcast feed for the pilot. Substack is free but takes 10% of paid subscriptions and the list lives on their domain." },
  { at: "D0 09:36", body: "Going with Ghost. Setting up the publication and the sign-up page now. I'll post the sign-up link here for you to check before the first issue goes out." },
];

/** Transcripts for the CEO's runs (claude_local stream-json). */
export const runs = {
  first: { think: "First heartbeat. Read the company goal, check what exists, then propose a strategy for the board to approve before creating any tasks.",
    say: "Reading the company goal and what is set up so far.",
    steps: [
      ["bash", "paperclip company show", "Saltmarsh Studio  (SAL)\nGoal: Publish two newsletter issues a week and reach 2,000 subscribers by June\nAgents: 1   Tasks: 0   Budget: $100.00/month", 0],
      ["bash", "paperclip goals list", "active  Publish two newsletter issues a week and reach 2,000 subscribers by June", 0],
      ["say", "No tasks yet. 2,000 subscribers by June means about 90 new readers a week. Drafting a first-month strategy."],
      ["bash", "paperclip approvals create --type approve_ceo_strategy --title \"First month: weekly rhythm, newsletter, podcast pilot\" --plan-file strategy.md", "Created approval: CEO Strategy (pending)", 0],
    ],
    final: "Proposed a first-month strategy (newsletter first, podcast pilot after). Waiting for the board to approve it before creating tasks." },
  second: { think: "The strategy is still pending. Use the time to prepare the platform comparison so SAL work can start the moment it is approved.",
    say: "Strategy still waiting for approval. Preparing the platform comparison.",
    steps: [
      ["bash", "paperclip approvals list --status pending", "pending  CEO Strategy  First month: weekly rhythm, newsletter, podcast pilot", 0],
      ["say", "Comparing Buttondown, Ghost and Substack on cost at 2,000 subscribers."],
    ],
    final: "Platform notes ready: Ghost leads on cost and podcast hosting. I'll turn them into a task once the strategy is approved." },
  third: { think: "Strategy approved. Create the five first-month tasks from the plan, then start on the platform.",
    say: "Strategy approved. Creating the first tasks.",
    steps: [
      ["bash", "paperclip issues create --title \"Pick a publishing platform and set up the newsletter\" --assignee CEO", "Created SAL-1", 0],
      ["bash", "paperclip issues create --title \"Draft the first two issues\" --assignee CEO", "Created SAL-2", 0],
      ["bash", "paperclip issues create --title \"Research 10 newsletters in our niche\" --assignee CEO", "Created SAL-3", 0],
      ["bash", "paperclip issues create --title \"Outline a six-episode podcast pilot\" --status backlog", "Created SAL-4", 0],
      ["bash", "paperclip issues create --title \"Propose a hiring plan: writer and editor\" --assignee CEO", "Created SAL-5", 0],
      ["say", "Working on SAL-1 first: comparing Buttondown, Ghost and Substack."],
    ],
    final: "Created SAL-1 to SAL-5. Working on SAL-1." },
};

/** Spend: $1.86 over three runs (bible §25). */
export const runCents = { first: 74, second: 58, third: 54 };
