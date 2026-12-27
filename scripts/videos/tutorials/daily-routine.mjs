// Walkthrough 35 of TUTORIALS.md.
export default {
  id: "daily-routine", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Projects and automation", title: "Run a job every day",
  end: "More about routines", url: "docs.paperclip.ing/guides/projects-workflow/routines",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/routines`, "Weekly plan");
    await rec.click(page.getByRole("button", { name: "New routine" }).first(), { caption: "Same job every day? Make it a routine.", focus: { x: 240, y: 60, w: 800, h: 500 }, settle: 1200 });
    await page.getByRole("dialog").first().waitFor();
    const dialog = { x: 210, y: 15, w: 780, h: 720 }; // a rectangle: the open menus hide the dialog from role queries
    await page.getByPlaceholder("Send the weekly digest").click();
    await rec.type("Morning summary", { caption: "Name it.", focus: dialog });
    await page.getByRole("textbox", { name: "Instructions" }).click();
    await rec.type("Sum up what changed since yesterday in five lines.", { caption: "Say what to do each time.", focus: dialog });
    await rec.click(page.getByRole("button", { name: "Add schedule" }), { caption: "Add a schedule.", focus: dialog, settle: 700 });
    await rec.click(page.getByRole("combobox", { name: "Schedule frequency" }), { caption: "Every day, at nine.", focus: dialog, settle: 500 });
    await rec.click(page.getByRole("option", { name: "Every day", exact: true }), { focus: dialog, settle: 500 });
    await rec.click(page.getByRole("button", { name: "Choose an agent" }), { caption: "Pick who does it.", focus: dialog, settle: 700 });
    await rec.click(page.getByRole("option", { name: /Hal/ }).or(page.getByRole("menuitem", { name: /Hal/ })).or(page.getByRole("button", { name: /^Hal/ })).last(), { focus: dialog, settle: 500 });
    await rec.click(page.getByRole("button", { name: "Create routine" }), { caption: "Create it.", focus: dialog, settle: 3000 });
    await page.getByText("Morning summary").first().waitFor();
    await rec.show({ caption: "Tomorrow at nine, it runs without you.", focus: { x: 240, y: 60, w: 960, h: 600 }, hold: 0.4 });
  },
};
