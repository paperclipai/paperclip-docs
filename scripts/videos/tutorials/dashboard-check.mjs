// Walkthrough 14 of TUTORIALS.md.
export default {
  id: "dashboard-check", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Check on your company in 30 seconds",
  end: "More about the dashboard", url: "docs.paperclip.ing/guides/day-to-day/dashboard",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/dashboard`, "Agents Enabled");
    await rec.show({ caption: "Good morning! Here's who's working right now.", focus: { x: 240, y: 60, w: 960, h: 600 }, hold: 0.4 });
    await rec.point(page.getByRole("link", { name: "Open budgets" }), { caption: "Red banner? Money needs a look.", focus: { x: 240, y: 200, w: 960, h: 550 } });
    const card = page.getByRole("link", { name: /Agents Enabled/ });
    await card.evaluate((e) => e.scrollIntoView({ block: "start" }));
    await page.mouse.wheel(0, 0);
    await page.waitForTimeout(500);
    const numbers = { x: 240, y: 60, w: 960, h: 600 };
    await rec.point(page.getByRole("link", { name: /Month Spend/ }), { caption: "What you've spent, and how much is left.", focus: numbers });
    await rec.point(page.getByRole("link", { name: /Pending Approvals/ }), { caption: "What's waiting for you.", focus: numbers });
    await page.getByText("Recent Activity", { exact: true }).first().evaluate((e) => e.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(500);
    await rec.show({ caption: "And what just happened. Done!", focus: numbers, hold: 0.5 });
  },
};
