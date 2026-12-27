// Walkthrough 17 of TUTORIALS.md.
export default {
  id: "monthly-budget", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Staying in control", title: "Set a monthly budget",
  end: "More about costs and budgets", url: "docs.paperclip.ing/guides/day-to-day/costs",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/activity/costs`, "By agent");
    await rec.click(page.getByRole("tab", { name: "Budgets" }), { caption: "No surprise bills. Open Audit, then Budgets.", focus: { x: 240, y: 60, w: 800, h: 400 }, settle: 2500 });
    // The spend budget, not the attempted-run cap card below it.
    const card = page.locator('xpath=(//*[@data-slot="card"][.//*[@data-slot="card-title" and normalize-space()="Larkspoon"]][.//*[@data-slot="card-description" and not(contains(., "attempted-run"))]])[last()]');
    await card.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    await rec.show({ caption: "Here's what you've spent, and your limit.", focus: card, hold: 0.4 });
    const field = card.locator("input").first();
    await rec.click(field, { caption: "Type the most you want to spend a month.", focus: card, settle: 300 });
    await field.selectText();
    await rec.type("300", { focus: card, chunk: 1 });
    await rec.click(card.getByRole("button", { name: "Update budget" }), { caption: "Update budget. That's it.", focus: card, settle: 2000 });
    await card.getByText("$300.00").first().waitFor();
    await rec.show({ caption: "You get a warning at 80%. At 100%, work pauses.", focus: card, hold: 0.6 });
  },
};
