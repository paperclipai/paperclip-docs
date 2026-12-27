// Walkthrough 24 of TUTORIALS.md.
export default {
  id: "work-timeline", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Staying in control", title: "See a week of work on one page",
  end: "More about the timeline", url: "docs.paperclip.ing/guides/day-to-day/work-timeline",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/activity`, "Export CSV");
    await rec.click(page.getByRole("tab", { name: "Timeline" }), { caption: "Who worked when? Audit, then Timeline.", focus: { x: 240, y: 60, w: 800, h: 500 }, settle: 3000 });
    const main = { x: 240, y: 60, w: 960, h: 690 };
    await page.mouse.move(700, 500);
    await page.mouse.wheel(0, 250);
    await page.waitForTimeout(600);
    await rec.show({ caption: "One row per agent. Each bar is a run.", focus: main, hold: 0.6 });
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Zoom in" }).click();
    await page.waitForTimeout(800);
    // Two days ago, when Otto passed a task to Rosa, in the middle of the chart.
    await page.getByTestId("work-timeline-scroll").evaluate((e) => { e.scrollLeft = e.scrollWidth * 0.657 - e.clientWidth / 2; });
    await page.waitForTimeout(800);
    await rec.show({ caption: "Zoom in on the day you care about.", focus: main });
    const run = page.locator(`[data-run-id="${ids.handoffRunId}"]`).first();
    await run.hover();
    await page.getByTestId("timeline-connector").first().waitFor({ state: "attached" });
    await page.waitForTimeout(600);
    await rec.point(run, { caption: "Point at a bar to see who started it.", focus: main, hold: 0.9 });
  },
};
