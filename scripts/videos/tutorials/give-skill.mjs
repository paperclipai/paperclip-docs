// Walkthrough 27 of TUTORIALS.md.
export default {
  id: "give-skill", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Your team of agents", title: "Give an agent a skill",
  end: "More about skills", url: "docs.paperclip.ing/guides/org/skills",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/agents/${ids.claudeAgentId}`, "Budget used");
    await page.getByText("Code Review", { exact: true }).first().waitFor(); // skill ids show until the names load
    await rec.click(page.getByRole("link", { name: /Explore skills/ }), { caption: "Skills teach an agent something new.", focus: { x: 480, y: 60, w: 720, h: 450 }, settle: 2500 });
    const view = { x: 480, y: 160, w: 720, h: 590 };
    await rec.show({ caption: "Here's what Ada can already do.", focus: view, hold: 0.4 });
    const toggle = page.getByRole("switch", { name: "Enable Incident Response" });
    await toggle.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    await rec.click(toggle, { caption: "Pick one from your library. Switch it on.", focus: view, settle: 2000 });
    const on = page.getByRole("switch", { name: "Disable Incident Response" });
    await on.waitFor();
    await on.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    const r = await on.boundingBox();
    await rec.show({ caption: "Saved. Ada has it from the next run.", focus: view, mark: { x: 510, y: r.y - 24, w: r.x + r.width - 510 + 10, h: r.height + 46 }, hold: 0.5 });
  },
};
