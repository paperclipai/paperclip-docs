// Walkthrough 23 of TUTORIALS.md.
export default {
  id: "who-did-what", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Staying in control", title: "Find out who did what",
  end: "More about activity", url: "docs.paperclip.ing/guides/day-to-day/activity-log",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/activity`, "Export CSV");
    const main = { x: 240, y: 60, w: 960, h: 690 };
    await rec.show({ caption: "Everything that happens gets written down here.", focus: main, hold: 0.4 });
    await rec.click(page.getByRole("combobox").first(), { caption: "Curious about one agent? Filter.", focus: { x: 240, y: 200, w: 800, h: 550 }, settle: 700 });
    await rec.click(page.getByRole("option", { name: "Ada", exact: true }), { focus: { x: 240, y: 200, w: 800, h: 550 }, settle: 2000 });
    await rec.show({ caption: "Now it's only Ada. Newest first.", focus: main });
    await rec.click(page.getByRole("main").getByRole("link", { name: /^LAR-32/ }).first(), { caption: "Click any line to see the work itself.", focus: main, settle: 3000 });
    await rec.show({ caption: "And there's the whole story.", focus: main, hold: 0.5 });
  },
};
