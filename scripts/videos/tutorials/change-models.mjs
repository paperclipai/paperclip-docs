// Walkthrough 33 of TUTORIALS.md.
export default {
  id: "change-models", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Your team of agents", title: "Move several agents to a new model",
  end: "More about agents", url: "docs.paperclip.ing/guides/org/agents",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/agents/all`, "Lena");
    const main = { x: 240, y: 60, w: 960, h: 690 };
    await rec.click(page.getByRole("checkbox", { name: "Select Ada" }), { caption: "Tick the agents you want to move.", focus: main, settle: 400 });
    await rec.click(page.getByRole("checkbox", { name: "Select Lena" }), { focus: main, settle: 900 });
    await rec.click(page.getByRole("button", { name: "Edit connection & model" }), { caption: "Hit Edit.", focus: main, settle: 1500 });
    const panel = { x: 560, y: 0, w: 640, h: 480 };
    await rec.click(page.getByText("Change default model").first(), { caption: "Change the model for all of them.", focus: panel, settle: 900 });
    await rec.click(page.getByRole("button", { name: "Model" }).last(), { focus: panel, settle: 900 });
    await rec.click(page.getByText("Claude Opus 5.5", { exact: true }).last(), { caption: "Pick the new one.", focus: panel, settle: 1000 });
    await rec.show({ caption: "Check it: old on the left, new on the right.", focus: panel, hold: 0.5 });
    await rec.click(page.getByRole("button", { name: "Update 2 agents" }), { caption: "Update. That's both done.", focus: null, settle: 4000 });
    await page.getByText("Updated 2 Claude Code agents.").waitFor();
    await rec.show({ focus: main, hold: 0.7 });
  },
};
