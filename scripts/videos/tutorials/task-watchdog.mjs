// Walkthrough 37 of TUTORIALS.md.
export default {
  id: "task-watchdog", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Projects and automation", title: "Have a second agent watch a task",
  end: "More about watchdogs", url: "docs.paperclip.ing/guides/projects-workflow/task-watchdogs",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/issues/LAR-32`, "Running the backfill dry run now");
    await rec.click(page.getByRole("button", { name: "Show properties" }), { caption: "Big task? Give it a watchdog.", focus: { x: 240, y: 0, w: 960, h: 600 }, settle: 1200 });
    await page.getByText("Properties", { exact: true }).last().click();
    const row = page.getByText("Watchdog", { exact: true }).locator("xpath=..");
    await row.waitFor();
    await page.waitForTimeout(1200);
    const side = { x: 480, y: 300, w: 720, h: 450 };
    await rec.click(row.getByText("None"), { caption: "In properties, click Watchdog.", focus: side, settle: 1000 });
    await rec.click(page.getByText("Rosa", { exact: true }).last(), { caption: "Pick who keeps an eye on it.", focus: { x: 400, y: 250, w: 800, h: 500 }, settle: 900 });
    await page.getByPlaceholder(/What should the watchdog/).click();
    await rec.type("Don't call it done without a passing load test.", { caption: "Say what to look for.", focus: side });
    await rec.click(page.getByRole("button", { name: "Set watchdog" }), { caption: "Set it.", focus: side, settle: 2200 });
    await rec.show({ caption: "Rosa checks before anything slips through.", focus: side, hold: 0.6 });
  },
};
