// Walkthrough 28 of TUTORIALS.md.
export default {
  id: "install-skill", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Your team of agents", title: "Install a ready-made skill",
  end: "More about skills", url: "docs.paperclip.ing/guides/org/skills",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/skills`, "Installed skills");
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("link", { name: "Discover" }).last(), { caption: "Skills you don't have to write. Hit Discover.", focus: main, settle: 2500 });
    await page.getByPlaceholder("Search discoverable skills").click();
    await rec.type("wireframe", { caption: "Search for what you need.", focus: main, chunk: 3 });
    await page.waitForTimeout(1200);
    await rec.click(page.getByRole("main").getByText("wireframe", { exact: true }).last(), { caption: "Looks good? Open it.", focus: main, settle: 2500 });
    await rec.click(page.getByRole("button", { name: "Install skill in this organization" }), { caption: "Read what it does. Then install.", focus: main, settle: 1800 });
    await rec.click(page.getByRole("button", { name: "Install skill", exact: true }), { caption: "Check who gets it, and confirm.", focus: { x: 150, y: 0, w: 1050, h: 750 }, settle: 4000 });
    await page.getByText("Skill installed", { exact: true }).first().waitFor();
    await rec.show({ caption: "Your agents just learned to draw screens.", focus: null, hold: 0.6 });
  },
};
