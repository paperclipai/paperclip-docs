// Walkthrough 9 of TUTORIALS.md.
const PLAN = `## Goal

200 new families by the end of March.

## How it works

1. Every family gets a link to share.
2. Friends get a free month. So does the family.
3. We cap it at 5 free months each.

## First tasks

- Write the invite message (Lena)
- Build the share link (Ada)
- Check the cost per family (Iris)`;

export default {
  id: "plan-first", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Get a plan before the work starts",
  end: "More about work modes", url: "docs.paperclip.ing/guides/day-to-day/work-modes",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec, { api, db }) {
    const { page, ids } = rec;
    const title = "Plan a referral program for families";
    await rec.open(`/${ids.companyPrefix}/issues`, "Launch checklist");
    await rec.click(page.getByText("New task", { exact: true }).first(), { caption: "Big job? Ask for a plan first.", focus: { x: 0, y: 0, w: 640, h: 400 }, settle: 1200 });
    const dialog = { x: 240, y: 200, w: 720, h: 450 };
    await rec.click(page.getByRole("button", { name: "Add to composer" }).last(), { caption: "Open the plus menu. Pick Plan mode.", focus: dialog, settle: 700 });
    await rec.click(page.getByText("Plan mode", { exact: true }).last(), { focus: dialog, settle: 700 });
    await page.getByRole("textbox", { name: "editable markdown" }).first().click();
    await rec.type(title, { caption: "Say what you want, then send it.", focus: dialog });
    await rec.point(page.getByRole("button", { name: "Create task" }), { focus: dialog });

    // No agent runs in the demo, so its plan is handed in here, on a task that is otherwise the same.
    const issue = await api("POST", `/companies/${ids.companyId}/issues`, { title, workMode: "planning", status: "todo" });
    const doc = await api("PUT", `/issues/${issue.id}/documents/plan`, { title: "Referral program", format: "markdown", body: PLAN });
    const card = await api("POST", `/issues/${issue.id}/interactions`, {
      kind: "request_confirmation", continuationPolicy: "none", title: "Plan ready for review",
      payload: { version: 1, prompt: "Do you accept this plan?", acceptLabel: "Approve plan", rejectLabel: "Ask for changes",
        target: { type: "issue_document", key: "plan", issueId: issue.id, documentId: doc.id, revisionId: doc.latestRevisionId, revisionNumber: 1 } },
    });
    await db(async (sql) => {
      await sql`update issues set assignee_agent_id = ${ids.managerAgentId} where id = ${issue.id}`;
      await sql`update documents set created_by_agent_id = ${ids.managerAgentId}, created_by_user_id = null where id = ${doc.id}`;
      await sql`update issue_thread_interactions set created_by_agent_id = ${ids.managerAgentId}, created_by_user_id = null where id = ${card.id}`;
    });
    await rec.open(`/${ids.companyPrefix}/issues/${issue.identifier}`, "Plan ready for review");
    const main = { x: 240, y: 60, w: 960, h: 690 };
    await rec.click(page.getByRole("link", { name: /^Open Referral program/ }), { caption: "Your agent comes back with a plan. Open it.", focus: main, settle: 2000 });
    await rec.show({ caption: "Nothing gets built yet. Have a read.", focus: { x: 720, y: 60, w: 480, h: 500 }, hold: 0.8 });
    await rec.click(page.getByRole("button", { name: "Approve plan" }), { caption: "Like it? Approve, and work can start.", focus: main, settle: 2500 });
    await page.getByText("Approved plan", { exact: true }).first().waitFor();
    await rec.show({ focus: main, hold: 0.6 });
  },
};
