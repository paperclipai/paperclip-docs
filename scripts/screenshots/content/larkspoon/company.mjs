/**
 * company.mjs — Larkspoon: company, humans, agents, projects, goals, labels (content plan §2–§7, §18).
 * Pure data. Keys (e.g. "ada", "family") are referenced by every other content module.
 */
import { words } from "./time.mjs";

export const company = {
  name: "Larkspoon",
  description: "A meal-planning app (iOS, Android, web). Pick dinners for the week; it builds one grocery list sorted by aisle. Solo plan $6.99/month.",
  budgetMonthlyCents: 40_000,
  logo: "logo.png",
};

/** Nora is the instance's local-board user (renamed). Others are inserted (no REST path for extra users). */
export const humans = {
  nora: { id: "local-board", name: "Nora Lindqvist", email: "nora@larkspoon.example", role: "owner", avatar: "user-nora.png" },
  sam: { id: "u-sam-okafor", name: "Sam Okafor", email: "sam@larkspoon.example", role: "admin", avatar: "user-sam.png" },
  ines: { id: "u-ines-ferreira", name: "Inés Ferreira", email: "ines@larkspoon.example", role: "operator", avatar: "user-ines.png" },
  theo: { id: "u-theo-marsh", name: "Theo Marsh", email: "theo@larkspoon.example", role: "operator", avatar: "user-theo.png" },
};
export const pendingInvite = { email: "ravi@larkspoon.example", role: "member", created: "D-1 16:20" };

/**
 * adapter: what we ask the API for. claude_local/codex_local agents may be stored as paperclip_runner
 * (native runner). palette: cap-v1 character palette, one per agent so no two avatars look alike.
 */
export const agents = {
  wren: { name: "Wren", role: "ceo", title: "Chief Executive", adapter: "claude_local", model: "claude-opus-5-5", icon: "crown", palette: "deep-tide", budget: 5000,
    capabilities: "Sets weekly priorities, writes the plan, hires and delegates, reports to the board. Doesn't write code." },
  otto: { name: "Otto", role: "cto", title: "Head of Engineering", reportsTo: "wren", adapter: "claude_local", model: "claude-opus-5-5", icon: "cpu", palette: "arctic-blue", budget: 4000,
    capabilities: "Owns the app and API. Breaks features into tasks, reviews every PR before it merges, decides on architecture." },
  mira: { name: "Mira", role: "designer", title: "Design Lead", reportsTo: "wren", adapter: "claude_local", model: "claude-opus-5-5", icon: "wand", palette: "orchid-peach", budget: 4000,
    capabilities: "Owns how Larkspoon looks and reads. Plans design work, reviews screens, keeps the brand consistent." },
  felix: { name: "Felix", role: "cmo", title: "Head of Growth", reportsTo: "wren", adapter: "codex_local", model: "gpt-6.1-sol", icon: "rocket", palette: "tangerine-cobalt", budget: 4000,
    capabilities: "Runs launches and growth: positioning, campaigns, paid social, the newsletter calendar." },
  hal: { name: "Hal", role: "general", title: "Support Lead", reportsTo: "wren", adapter: "claude_local", model: "claude-haiku-5-5", icon: "message-square", palette: "lime-lagoon", budget: 3000,
    capabilities: "Answers customers within 4 hours, tags tickets, escalates bugs with repro steps, writes help articles." },
  iris: { name: "Iris", role: "cfo", title: "Finance & Pricing", reportsTo: "wren", adapter: "grok_local", model: "grok-4.7", icon: "gem", palette: "golden-hour", budget: 3000,
    capabilities: "Pricing, monthly close, payout reconciliation, spend reports. Asks before moving money." },
  ada: { name: "Ada", role: "engineer", title: "Backend Engineer", reportsTo: "otto", adapter: "claude_local", model: "claude-sonnet-5-5", icon: "database", palette: "violet-ember", budget: 2500,
    capabilities: "Postgres, sync, billing and the API. Writes migrations and tests, opens PRs for Otto to review." },
  kai: { name: "Kai", role: "engineer", title: "Mobile Engineer", reportsTo: "otto", adapter: "codex_local", model: "gpt-6.1-sol", icon: "zap", palette: "electric-grove", budget: 2500,
    capabilities: "iOS and Android app. Builds releases, submits them for store review, watches crash reports." },
  rosa: { name: "Rosa", role: "qa", title: "QA Engineer", reportsTo: "otto", adapter: "cursor", model: "auto", icon: "bug", palette: "cherry-pop", budget: 2000,
    capabilities: "Writes and runs end-to-end tests, reproduces bugs, runs load tests, triages Sentry alerts." },
  pip: { name: "Pip", role: "designer", title: "Product Designer", reportsTo: "mira", adapter: "gemini_local", model: "gemini-3.1-pro-preview", icon: "sparkles", palette: "pink-lemonade", budget: 2500,
    capabilities: "App screens, illustrations, store screenshots, ad creatives. Exports at 2x." },
  sol: { name: "Sol", role: "researcher", title: "User & Market Researcher", reportsTo: "mira", adapter: "gemini_local", model: "gemini-3.8-flash", icon: "telescope", palette: "turquoise-cherry", budget: 2000,
    capabilities: "Surveys, interviews, competitor watch, partner research. Writes short summaries with sources." },
  lena: { name: "Lena", role: "general", title: "Content & Social Writer", reportsTo: "felix", adapter: "claude_local", model: "claude-sonnet-5-5", icon: "mail", palette: "coral-mint", budget: 2000, hired: "D-12 10:20",
    get capabilities() { return words("Landing pages, launch emails, the {D-1} newsletter, social posts. Writes in the Larkspoon voice."); } },
};
/** Final statuses at NOW (content plan §4). Running ones get their live run in runs content. */
export const agentStatus = { otto: "running", hal: "running", ada: "running", felix: "paused", rosa: "error" };

/** Model per provider (cost events). Otto also runs quick reviews on Sonnet. */
export const providerOf = { wren: "anthropic", otto: "anthropic", mira: "anthropic", hal: "anthropic", ada: "anthropic", lena: "anthropic", summarizer: "anthropic",
  felix: "openai", kai: "openai", pip: "google", sol: "google", iris: "xai", rosa: "cursor" };

export const projects = {
  family: { name: "Family Plans", lead: "otto", status: "in_progress", target: 1, icon: "code", color: "#6366f1", goal: "launch",
    summary: "Shared plans and lists for up to 6 people. Launch tomorrow, blocked on the duplicate-items fix (LAR-32).",
    workspace: { name: "main", repoUrl: "https://github.com/larkspoon/app" } },
  launch: { name: "Launch Campaign", lead: "felix", status: "in_progress", target: 1, icon: "rocket", color: "#f97316", goal: "conversion", alsoGoals: ["launch"], budgetLifetimeCents: 10_000,
    summary: "Landing page waiting on Nora's approval. Ads done; Felix paused at budget. Launch email drafted for 4,200 trial users.",
    workspace: { name: "site", repoUrl: "https://github.com/larkspoon/site" } },
  support: { name: "Support Desk", lead: "hal", status: "in_progress", icon: "folder", color: "#14b8a6", goal: "answer",
    summary: "14 open tickets about duplicate items, all answered with a workaround. First response average 2 h 40 m this week." },
  partners: { name: "Grocery Partners", lead: "otto", status: "planned", icon: "database", color: "#22c55e", goal: "partner",
    summary: "Research done (LAR-10). Outreach starts after launch, pending the Partnerships Lead hire." },
  ops: { name: "Operations", lead: "iris", status: "in_progress", icon: "terminal", color: "#eab308", goal: "close",
    summary: "Last month closed on day 3. Pricing decision open (LAR-24)." },
};

/** Goal tree (content plan §6). */
export const goals = {
  mrr: { title: "Reach $10,000 in monthly recurring revenue", level: "company", status: "active", owner: "wren" },
  launch: { title: "Launch Family Plans", level: "team", status: "active", owner: "otto", parent: "mrr",
    description: "Ship the Family plan: shared lists with no duplicates, the upgrade flow, the landing page and the iOS 3.4 release." },
  nodupes: { title: "Shared lists sync with no duplicates", level: "agent", status: "active", owner: "ada", parent: "launch" },
  conversion: { title: "Lift trial-to-paid conversion from 9% to 14%", level: "team", status: "active", owner: "felix", parent: "mrr" },
  answer: { title: "Answer every customer within 4 hours", level: "team", status: "active", owner: "hal", parent: "mrr" },
  partner: { title: "Sign one grocery delivery partner", level: "team", status: "planned", owner: "wren", parent: "mrr" },
  close: { title: "Close the books within 3 working days", level: "team", status: "achieved", owner: "iris", parent: "mrr" },
};

export const labels = {
  bug: "#ef4444", "launch-blocker": "#f97316", backend: "#6366f1", mobile: "#8b5cf6", design: "#ec4899",
  marketing: "#eab308", support: "#14b8a6", finance: "#22c55e", research: "#06b6d4",
};
