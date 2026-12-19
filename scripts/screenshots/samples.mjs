/**
 * samples.mjs — the review set: representative Larkspoon surfaces, shot in light and dark.
 * `node scripts/screenshots/samples.mjs <outDir>` shoots them into outDir; the docs images are untouched.
 */
export const SAMPLE_TARGETS = [
  { name: "dashboard", route: "/{prefix}/dashboard", readyText: "$220.00", themes: ["light", "dark"] },
  { name: "tasks-list", route: "/{prefix}/issues/all", readyText: "Fix duplicate grocery items" },
  { name: "lar32-live", route: "/{prefix}/issues/LAR-32", readyText: "Working for", alignTop: { text: "#418 Dedupe shared list items", fitEnd: true } },
  { name: "lar25-approval-stage", route: "/{prefix}/issues/LAR-25", readyText: "Over to Nora", steps: [{ click: { role: "button", name: "Show properties" } }, { click: { text: "Properties", exact: true } },
    { waitFor: { text: "Approval pending" } }, { waitMs: 800 }], alignTop: { text: "Swapped the hero", fitEnd: true } },
  { name: "lar24-question-card", route: "/{prefix}/issues/LAR-24", readyText: "Recommended", clip: { text: "Recommended", up: 6, pad: 12 } },
  { name: "org-chart", route: "/{prefix}/agents/all", readyText: "Backend Engineer", steps: [{ click: { role: "button", name: "Org chart view" } }, { waitFor: { text: "Wren" } }, { waitMs: 4000 }] },
  { name: "agents-list", route: "/{prefix}/agents/all", readyText: "Backend Engineer" },
  { name: "inbox", route: "/{prefix}/decisions", readyText: "Refund both", steps: [
    // agent decisions are routed to the company, not to Nora; "All assignees" lists them with her own cards
    { click: { role: "button", name: "Assigned to you" } }, { click: { text: "All assignees", exact: true } },
    { waitFor: { text: "Give the 14 affected families" } }, { waitMs: 800 }] },
  { name: "artifacts", route: "/{prefix}/artifacts", readyText: "Ad creatives" },
  { name: "costs-overview", route: "/{prefix}/costs", readyText: "$220.00" },
  { name: "work-timeline", route: "/{prefix}/activity/timeline", readyText: "Work Timeline", steps: [
    // Default 7-day window (D-6 00:00 to D0 23:59:59, Timeline.tsx rangeWindow). Zoom in, then put "now" (D0 09:40,
    // 153.7 h into the 168 h window) at 85% of the visible width so the chart shows the last day of work, not the
    // empty rest of today.
    ...Array.from({ length: 7 }, () => ({ click: { role: "button", name: "Zoom in" } })), { waitMs: 800 },
    { scrollXTo: { testid: "work-timeline-scroll", fraction: 153.67 / 168, at: 0.85 } }, { waitMs: 800 }] },
  { name: "routines", route: "/{prefix}/routines", readyText: "Weekly plan", steps: [
    // The folder hint and the built-in Summarizer routine (owned by the product, shown as "Unavailable user")
    // are not part of the company's six routines; a narrower column set keeps "issue created" readable.
    { click: { role: "button", name: "Dismiss folder suggestion" } },
    { click: { role: "button", name: "Built-in routines" } },
    { click: { role: "button", name: "Routine columns" } },
    { click: { role: "menuitemcheckbox", name: "Responsible user" } },
    { press: "Escape" }, { waitMs: 600 }] },
  { name: "agent-chat", route: "/{prefix}/chats/mira", readyText: "Nothing is created until you accept", block: "/api/issues/[^/]+/read",
    alignTop: { text: "Five screens, in onboarding order", fitEnd: true } },
  { name: "responsibilities", route: "/{prefix}/responsibilities", readyText: "Responsibilities", experimental: { enableResponsibilities: true },
    // the chat composer is pinned under the list; a taller page keeps every row above it
    viewport: { width: 1440, height: 1010 } },
  { name: "budget-felix-hard-stop", route: "/{prefix}/activity/budgets", readyText: "Raise budget & resume", scrollTo: { text: "Raise budget & resume" }, clip: { text: "Agent hard stop", up: 3, pad: 12 } },
  { name: "status-cards", route: "/{prefix}/status", readyText: "Family Plans launch" },
  { name: "lar28-provider-failure", route: "/{prefix}/issues/LAR-28", readyText: "Authentication failed" },
  { name: "lar29-monitor", route: "/{prefix}/issues/LAR-29", readyText: "Waiting on monitor" },
  { name: "join-request", route: "/{prefix}/inbox/requests", readyText: "Juniper" },
  { name: "external-object", route: "/{prefix}/issues/LAR-32", readyText: "larkspoon/app#418", experimental: { enableExternalObjects: true },
    block: "/api/issues/[^/]+/external-objects/refresh", alignTop: { text: "Draft PR is up", fitEnd: true } },
];
for (const t of SAMPLE_TARGETS) t.themes ??= ["light", "dark"];

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const outDir = process.argv[2];
  if (!outDir) { console.error("usage: samples.mjs <outDir> [--only a,b]"); process.exit(2); }
  const i = process.argv.indexOf("--only");
  const { default: capture } = await import("./capture.mjs");
  const r = await capture({ targets: SAMPLE_TARGETS, outDir, only: i > 0 ? process.argv[i + 1] : undefined, all: true });
  if (r.failures.length) process.exit(1);
}
