// Walkthrough 44 of TUTORIALS.md.
export default {
  id: "export-company", format: "walkthrough", size: [1920, 1080],
  eyebrow: "People and upkeep", title: "Save a copy of your company",
  end: "More about export and import", url: "docs.paperclip.ing/guides/power/export-import",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/company/settings`, "Organization name");
    await rec.click(page.getByRole("link", { name: "Export", exact: true }), { caption: "Want a copy? Settings, then Export.", focus: { x: 0, y: 0, w: 800, h: 500 }, settle: 3500 });
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await page.getByText("What to include").waitFor();
    await rec.show({ caption: "Agents, skills and projects are in already.", focus: main, hold: 0.3 });
    await rec.click(page.locator("label", { hasText: /^Tasks/ }).first(), { caption: "Tick Tasks if you want those too.", focus: main, settle: 2500 });
    const download = page.waitForEvent("download");
    await rec.click(page.getByRole("button", { name: /^Export \d+ files/ }), { caption: "Export!", focus: main, settle: 1500 });
    const file = (await download).suggestedFilename();
    if (!file.endsWith(".zip")) throw new Error(`the export is not a zip: ${file}`);
    await rec.show({ caption: "One zip with your company. Keep it safe.", focus: main, hold: 0.6 });
  },
};
