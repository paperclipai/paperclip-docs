// Format 1 — guided walkthrough. Films the real product, step by step.
export default {
  id: "1-first-task", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Getting started", title: "Give an agent its first task",
  end: "Next: watch agents work", url: "docs.paperclip.ing/guides/getting-started/watching-agents-work",
  viewport: { width: 1200, height: 750 },
  async record(rec, { cli }) {
    const { page, ids } = rec;
    await rec.open(`/${ids.salPrefix}/dashboard`, "Agents Enabled");
    await rec.show({ caption: "A new company with one agent, the CEO. The dashboard shows what it is doing now." });
    await rec.click(page.getByText("New task", { exact: true }).first(), { caption: "Select New task in the sidebar.", focus: { x: 0, y: 0, w: 560, h: 350 } });
    const dialog = page.getByRole("dialog").first();
    const composer = page.getByRole("textbox", { name: "editable markdown" }).first();
    await composer.click();
    await rec.show({ caption: "Describe the outcome you want in plain words.", focus: dialog });
    await rec.type("Write a welcome email for new newsletter subscribers", { focus: dialog });
    await rec.point(page.getByRole("button", { name: "Select assignee" }), { caption: "The task goes to the agent named here. You can pick a different one.", focus: dialog });
    await rec.click(page.getByRole("button", { name: "Create task" }), { caption: "Create the task.", focus: dialog, settle: 2500 });
    await rec.open(`/${ids.salPrefix}/issues`, "Write a welcome email");
    const row = page.locator("main").first().getByText("Write a welcome email for new newsletter subscribers").first();
    await rec.show({ caption: "It is on the board with its own ID, next to the work already under way.", focus: null });
    await rec.click(row, { settle: 3500 });
    await page.locator("main").first().getByText("Write a welcome email").first().waitFor();
    await rec.show({ caption: "Open a task to read updates, reply to the agent, or change the assignee.", hold: 0.8 });
    // Leave the board as it was, so the tutorials can run in any order.
    const key = /[A-Z]+-\d+/.exec(page.url().split("/issues/")[1] ?? "")?.[0];
    if (!key) throw new Error(`no task ID in ${page.url()}`);
    await cli(`paperclipai issue delete ${key} --yes --api-base ${rec.baseUrl}`);
  },
};
