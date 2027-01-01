// Format 1 — guided walkthrough. Films the real product, step by step.
export default {
  id: "1-first-task", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Getting started", title: "Give an agent its first task",
  end: "Next: watch agents work", url: "docs.paperclip.ing/guides/getting-started/watching-agents-work",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec, { cli }) {
    const { page, ids } = rec;
    await rec.open(`/${ids.salPrefix}/dashboard`, "Agents Enabled");
    await rec.show({ caption: "This is your company. The CEO is already at work.", focus: { x: 250, y: 96, w: 640, h: 300 } });
    await rec.click(page.getByText("New task", { exact: true }).first(), { caption: "Got a job for it? Hit New task.", focus: { x: 0, y: 0, w: 480, h: 300 } });
    const dialog = page.getByRole("dialog").first();
    await page.getByRole("textbox", { name: "editable markdown" }).first().click();
    await rec.type("Write a welcome email for new newsletter subscribers", { caption: "Say what you want in plain words.", focus: dialog });
    await rec.point(page.getByRole("button", { name: "Select assignee" }), { caption: "Check who gets it.", focus: dialog });
    await rec.click(page.getByRole("button", { name: "Create task" }), { caption: "Send it.", focus: dialog, settle: 2500 });
    await rec.open(`/${ids.salPrefix}/issues`, "Write a welcome email");
    const main = page.locator("main").first();
    const row = main.getByRole("link", { name: "Write a welcome email" }).first();
    // The list also holds a hidden copy of each title for narrow screens; the last one is on show.
    const title = main.locator("[data-slot=task-row-title-text]", { hasText: "Write a welcome email" }).last();
    const r = await title.boundingBox();
    const m = await main.boundingBox();
    const list = { x: m.x, y: m.y, w: 640, h: 330 };
    await rec.show({ caption: "And it's on the board.", focus: list, mark: { x: r.x - 34, y: r.y - 6, w: 420, h: r.height + 12 } });
    await rec.click(row, { at: title, focus: list, settle: 3500 });
    await main.getByText("Write a welcome email").first().waitFor();
    await rec.show({ caption: "Open it any time to follow along or reply.", focus: null });
    await rec.point(page.getByRole("textbox", { name: "editable markdown" }).last(), { hold: 0.2 });
    // Leave the board as it was, so the tutorials can run in any order.
    const key = /[A-Z]+-\d+/.exec(page.url().split("/issues/")[1] ?? "")?.[0];
    if (!key) throw new Error(`no task ID in ${page.url()}`);
    await cli(`paperclipai issue delete ${key} --yes --api-base ${rec.baseUrl}`);
  },
};
