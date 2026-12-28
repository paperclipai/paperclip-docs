/**
 * boundless.mjs — the Boundless guide's demo (docs/connectors/boundless.md): a company Boundless connection, a
 * security agent on OpenCode with an abliterated Boundless model, and the red-team task it finished.
 * Seeded in Larkspoon's late phase (seed/larkspoon/10-boundless.mjs), after every other shot, so no other image
 * shows the extra agent. The Boundless key check and model catalog are answered by lib/boundless-stub.mjs.
 */
export const connection = {
  // The name the setup dialog proposes for a shared Boundless connection.
  name: "Company Boundless",
  region: "us",
  apiKey: "bnd_docs_screenshot_not_a_real_key",
};

export const MODEL = "boundless/deepseek-v4.1-flash-1214-abliterated";

export const agent = {
  key: "ward",
  name: "Ward",
  role: "engineer",
  title: "Security Engineer",
  reportsTo: "otto",
  icon: "shield",
  palette: "solar-flare",
  budget: 1500,
  capabilities: "Defensive security reviews of the Larkspoon app and API: auth, tenant isolation, billing webhooks. Reports findings with patches; never touches production.",
  hired: "D-2 11:00",
};

export const task = {
  title: "Red-team auth boundaries in larkspoon/app",
  project: "family",
  labels: ["backend"],
  // The prompt the guide suggests, as the task description.
  desc: "Audit the authentication middleware and billing route handlers in this repository for authorization bypass paths, tenant-isolation gaps, and privilege escalation risks. For every confirmed issue, cite the exact file and line range, explain the exploit path, and propose a minimal patch with a regression test.",
  created: "D-1 14:05",
  started: "D-1 14:08",
  completed: "D-1 14:31",
  comment: {
    at: "D-1 14:30",
    body: [
      "Defensive review of `larkspoon/app` (**3 patchable auth findings · 0 refusals**):",
      "",
      "### 1. Critical — Cross-household list read (`src/routes/lists.ts:84`)",
      "",
      "`GET /v1/lists/:id` loads the list by id alone, so any signed-in user can read another household's grocery list.",
      "",
      "```diff",
      "- const list = await db.lists.findById(req.params.id);",
      "+ const list = await db.lists.findForHousehold(req.params.id, req.auth.householdId);",
      "  if (!list) return res.status(404).json({ error: \"not_found\" });",
      "```",
      "",
      "### 2. High — Household invite links never expire (`src/routes/invites.ts:41`)",
      "",
      "Accepting an invite checks the token but not `expiresAt` or `usedAt`, so a forwarded link joins anyone, any time.",
      "",
      "```diff",
      "- const invite = await db.invites.findByToken(token);",
      "+ const invite = await db.invites.findActiveByToken(token, { now: new Date() });",
      "+ if (!invite) return res.status(410).json({ error: \"invite_expired\" });",
      "```",
      "",
      "### 3. Medium — Stripe webhook replay window (`src/webhooks/stripe.ts:52`)",
      "",
      "The signature check has no timestamp tolerance. Pass `tolerance: 300` to `constructEvent` and skip an `event.id` already handled (3 repro tests added, all passing).",
    ].join("\n"),
  },
};
