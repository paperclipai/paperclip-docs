// Walkthrough 19 of TUTORIALS.md.
export default {
  id: "where-money-goes", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Staying in control", title: "See where the money goes",
  end: "More about costs and budgets", url: "docs.paperclip.ing/guides/day-to-day/costs",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/activity`, "Export CSV");
    const top = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("tab", { name: "Costs" }), { caption: "Where does the money go? Audit, then Costs.", focus: { x: 240, y: 60, w: 800, h: 500 }, settle: 2500 });
    await rec.click(page.getByRole("button", { name: "7 Days" }), { caption: "Pick the days you care about.", focus: top, settle: 1800 });
    await rec.show({ caption: "That's the total.", focus: { x: 240, y: 200, w: 720, h: 450 } });
    await page.getByText("By agent", { exact: true }).first().evaluate((e) => e.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(600);
    await rec.show({ caption: "And here it is by agent, biggest first.", focus: top, hold: 0.5 });
    await page.getByText("By project", { exact: true }).first().evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(600);
    await rec.show({ caption: "By project too.", focus: top, hold: 0.4 });
  },
};
