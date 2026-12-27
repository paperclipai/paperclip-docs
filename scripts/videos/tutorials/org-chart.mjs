// Walkthrough 25 of TUTORIALS.md.
export default {
  id: "org-chart", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Your team of agents", title: "Build your org chart",
  end: "More about your org structure", url: "docs.paperclip.ing/guides/org/org-structure",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/agents/all`, "Wren");
    const main = { x: 240, y: 60, w: 960, h: 690 };
    const around = async (name) => {
      const r = await page.getByRole("main").getByText(name, { exact: true }).last().boundingBox();
      return { x: r.x - 14, y: r.y - 14, w: 104, h: 68 };
    };
    const chart = page.getByRole("button", { name: "Org chart view" });
    await rec.click(chart, { caption: "Switch your team list to a chart.", focus: { x: 240, y: 60, w: 640, h: 400 }, settle: 2500 });
    await rec.show({ caption: "Who reports to who. Lena works for Felix.", focus: main, mark: await around("Lena"), hold: 0.8 });
    await rec.open(`/${ids.companyPrefix}/agents/lena`, "Reports to");
    await page.getByText("Release Notes", { exact: true }).first().waitFor(); // skill ids show until the names load
    const page1 = { x: 240, y: 60, w: 880, h: 550 };
    await rec.click(page.getByRole("button", { name: "Change manager" }), { caption: "Want a change? Open the agent, hit the pencil.", focus: page1, settle: 800 });
    await rec.click(page.getByRole("button", { name: /^Mira/ }).or(page.getByRole("option", { name: /^Mira/ })).last(), { caption: "Pick the new manager.", focus: page1, settle: 2000 });
    await rec.open(`/${ids.companyPrefix}/agents/all`, "Wren");
    if (!(await page.getByRole("button", { name: "Fit chart to screen" }).isVisible())) await chart.click();
    await page.waitForTimeout(2500);
    await rec.show({ caption: "And the chart follows. Lena's with Mira now.", focus: main, mark: await around("Lena"), hold: 0.8 });
  },
};
