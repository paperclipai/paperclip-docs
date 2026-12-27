// Walkthrough 3 of TUTORIALS.md.
export default {
  id: "set-goal", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Getting started", title: "Set a goal your agents can aim for",
  end: "More about goals", url: "docs.paperclip.ing/guides/projects-workflow/goals",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec, { api }) {
    const { page } = rec;
    const { issuePrefix } = await api("POST", "/companies", { name: "Juniper Press" });
    await rec.open(`/${issuePrefix}/goals`, "No goals yet");
    await rec.click(page.getByRole("button", { name: "Add Goal" }), { caption: "Your agents need something to aim for.", focus: { x: 240, y: 60, w: 960, h: 600 }, settle: 1000 });
    await page.getByRole("dialog").first().waitFor();
    const dialog = { x: 320, y: 200, w: 640, h: 400 }; // the dialog and the menu that opens below it
    await page.getByPlaceholder("Goal title").click();
    await rec.type("Reach 1,000 newsletter readers by June", { caption: "Say what you want, how much and by when.", focus: dialog });
    await rec.click(dialog.getByRole("button", { name: "Task", exact: true }), { caption: "Make it a goal for the whole company.", focus: dialog, settle: 500 });
    await rec.click(page.getByRole("button", { name: "Organization", exact: true }), { focus: dialog, settle: 500 });
    await rec.click(page.getByRole("button", { name: "Create goal" }), { caption: "Create it.", focus: dialog, settle: 2000 });
    const title = page.getByRole("main").getByText("Reach 1,000 newsletter readers").first();
    const r = await title.boundingBox();
    await rec.show({ caption: "There it is. Next, link your projects to it.", focus: { x: 240, y: 60, w: 800, h: 400 }, mark: { x: r.x - 8, y: r.y - 6, w: 330, h: r.height + 12 }, hold: 0.4 });
  },
};
