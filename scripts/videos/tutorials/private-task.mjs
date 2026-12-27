// Walkthrough 16 of TUTORIALS.md.
export default {
  id: "private-task", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Keep a task private",
  end: "More about tasks", url: "docs.paperclip.ing/guides/day-to-day/issues",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    const title = "Review salaries for next year";
    await rec.open(`/${ids.companyPrefix}/issues?view=all`, "Launch checklist");
    await rec.click(page.getByText("New task", { exact: true }).first(), { caption: "Something not for everyone? New task.", focus: { x: 0, y: 0, w: 640, h: 400 }, settle: 1200 });
    const dialog = { x: 240, y: 200, w: 720, h: 450 };
    await rec.click(page.getByRole("button", { name: "Add to composer" }).last(), { caption: "Before you type: plus menu, Private task.", focus: dialog, settle: 700 });
    await rec.click(page.getByText("Private task", { exact: true }).last(), { focus: dialog, settle: 700 });
    await rec.show({ caption: "See the lock? It's private.", focus: { x: 250, y: 280, w: 480, h: 300 }, hold: 0.3 });
    await page.getByRole("textbox", { name: "editable markdown" }).first().click();
    await rec.type(title, { caption: "Now write it.", focus: dialog });
    await rec.click(page.getByRole("button", { name: "Create task" }), { caption: "And create it.", focus: dialog, settle: 3000 });
    await rec.open(`/${ids.companyPrefix}/issues?view=all`, title);
    await page.getByRole("main").getByRole("link", { name: new RegExp(title) }).first().click();
    await page.getByText("My private tasks", { exact: true }).first().waitFor();
    await page.waitForTimeout(1500);
    await rec.show({ caption: "It sits in My private tasks, out of sight.", focus: { x: 240, y: 60, w: 800, h: 500 }, hold: 0.6 });
  },
};
