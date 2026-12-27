// Walkthrough 34 of TUTORIALS.md.
export default {
  id: "set-up-project", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Projects and automation", title: "Set up a project",
  end: "More about projects", url: "docs.paperclip.ing/guides/projects-workflow/projects",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/projects`, "Grocery Partners");
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("button", { name: "Create project" }).first(), { caption: "Work that belongs together goes in a project.", focus: main, settle: 1000 });
    const dialog = page.getByRole("dialog").first();
    await page.getByPlaceholder("Project name").click();
    await rec.type("Referral Program", { caption: "Name it.", focus: dialog });
    await rec.click(page.getByRole("button", { name: "Create project" }).last(), { caption: "Create it. The repo is optional.", focus: dialog, settle: 2500 });
    await rec.click(page.getByRole("main").getByRole("link", { name: /^Referral Program/ }), { caption: "There it is. Open it.", focus: main, settle: 2500 });
    await rec.click(page.getByRole("main").getByRole("button", { name: "New Task" }).first(), { caption: "Now give it a first task.", focus: main, settle: 1200 });
    await page.getByRole("textbox", { name: "editable markdown" }).first().click();
    const composer = { x: 240, y: 200, w: 720, h: 450 };
    await rec.type("Write the invite message", { focus: composer });
    await rec.show({ caption: "It's already set to your project. Send it!", focus: composer, hold: 0.6 });
    await rec.point(page.getByRole("button", { name: "Create task" }), { focus: composer });
  },
};
