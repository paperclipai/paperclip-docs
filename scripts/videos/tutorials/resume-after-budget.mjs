// Walkthrough 18 of TUTORIALS.md.
export default {
  id: "resume-after-budget", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Staying in control", title: "Restart an agent that hit its budget",
  end: "More about costs and budgets", url: "docs.paperclip.ing/guides/day-to-day/costs",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/dashboard`, "Agents Enabled");
    await rec.click(page.getByRole("link", { name: "Open budgets" }), { caption: "An agent hit its limit. Open budgets.", focus: { x: 240, y: 200, w: 880, h: 550 }, settle: 2500 });
    const card = page.locator('xpath=(//*[@data-slot="card"][.//button[normalize-space()="Raise budget & resume"]])[1]');
    await card.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    const r = await card.boundingBox();
    const view = { x: r.x - 12, y: r.y - 60, w: r.width + 24, h: r.height + 120 };
    await rec.show({ caption: "It's Felix. Paused, so it can't overspend.", focus: view, hold: 0.4 });
    const field = card.locator("input").first();
    await rec.click(field, { caption: "Give it a bit more.", focus: view, settle: 300 });
    await field.selectText();
    await rec.type("60", { focus: view, chunk: 1 });
    await rec.click(card.getByRole("button", { name: "Raise budget & resume" }), { caption: "Raise and resume, in one click.", focus: view, settle: 2500 });
    await rec.open(`/${ids.companyPrefix}/agents/felix`, "Budget used");
    await page.getByText("Larkspoon Voice", { exact: true }).first().waitFor(); // skill ids show until the names load
    await rec.show({ caption: "Felix is back, with room to work.", focus: { x: 240, y: 60, w: 960, h: 600 }, hold: 0.5 });
  },
};
