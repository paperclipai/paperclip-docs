// Walkthrough 15 of TUTORIALS.md.
export default {
  id: "find-task", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Find the right task in a long list",
  end: "More about tasks", url: "docs.paperclip.ing/guides/day-to-day/issues",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.open(`/${ids.companyPrefix}/issues?view=all`, "Launch checklist");
    await rec.click(page.getByRole("button", { name: /ilter/ }).first(), { caption: "Long list? Hit the filter.", focus: main, settle: 900 });
    const panel = { x: 0, y: 100, w: 1040, h: 650 };
    await rec.click(page.getByRole("checkbox", { name: "In Progress" }), { caption: "Tick what you're after: in progress...", focus: panel, settle: 500 });
    await rec.click(page.getByRole("checkbox", { name: "Ada" }).last(), { caption: "...and only Ada's.", focus: panel, settle: 700 });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(900);
    await rec.show({ caption: "Found it.", focus: { x: 240, y: 60, w: 960, h: 500 }, hold: 0.4 });
    await rec.click(page.getByRole("button", { name: "Board view" }), { caption: "Rather see a board? One click.", focus: main, settle: 2000 });
    await rec.show({ caption: "Same tasks, different view.", focus: main, hold: 0.5 });
  },
};
