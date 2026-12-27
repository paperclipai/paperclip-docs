// Walkthrough 22 of TUTORIALS.md.
export default {
  id: "stop-everything", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Staying in control", title: "Stop everything at once",
  end: "More about costs and budgets", url: "docs.paperclip.ing/guides/day-to-day/costs",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/company/settings`, "Emergency STOP");
    const main = { x: 240, y: 60, w: 960, h: 600 };
    const stop = page.getByRole("button", { name: "Emergency STOP" }).first();
    await stop.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    await rec.click(stop, { caption: "Need a full stop? Settings, Emergency STOP.", focus: main, settle: 900 });
    const sure = page.getByRole("button", { name: "Stop everything now" });
    await sure.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(400);
    await rec.click(sure, { caption: "It asks if you're sure. Yes!", focus: main, settle: 4000 });
    const resume = page.getByRole("button", { name: "Resume company" });
    await resume.waitFor();
    await resume.evaluate((e) => e.scrollIntoView({ block: "start" }));
    await page.getByRole("main").evaluate((e) => { e.scrollTop -= 60; });
    await page.waitForTimeout(500);
    await rec.show({ caption: "Everyone has stopped. No new work starts.", focus: main, hold: 0.6 });
    await rec.click(resume, { caption: "All good again? Resume.", focus: main, settle: 3000 });
    await stop.waitFor();
    await rec.show({ caption: "And you're back in business.", focus: main, hold: 0.5 });
  },
};
