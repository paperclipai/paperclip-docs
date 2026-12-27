// Walkthrough 6 of TUTORIALS.md.
export default {
  id: "watch-agent", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Getting started", title: "Watch an agent work",
  end: "Read the full guide", url: "docs.paperclip.ing/guides/getting-started/watching-agents-work",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.salPrefix}/issues`, "Pick a publishing platform");
    const title = page.locator("main [data-slot=task-row-title-text]", { hasText: "Pick a publishing platform" }).last();
    await rec.click(page.getByRole("main").getByRole("link", { name: "Pick a publishing platform" }).first(), { at: title, caption: "See the blue ring? An agent is on it.", focus: { x: 240, y: 60, w: 800, h: 400 }, settle: 3500 });
    await page.getByText("Going with Ghost").first().waitFor();
    await rec.show({ caption: "It tells you what it's doing as it goes.", focus: { x: 240, y: 60, w: 960, h: 600 }, hold: 0.8 });
    await rec.point(page.getByRole("textbox", { name: "editable markdown" }).last(), { caption: "Jump in any time. It reads your message.", focus: { x: 240, y: 280, w: 752, h: 470 } });
    await rec.open(`/${ids.salPrefix}/agents/${ids.salCeoAgentId}`, "Budget used");
    await rec.click(page.getByRole("link", { name: "Runs", exact: true }).first(), { caption: "Want every detail? Open the agent's runs.", focus: { x: 240, y: 60, w: 800, h: 500 }, settle: 2500 });
    await page.goto(`${rec.baseUrl}/${ids.salPrefix}/agents/${ids.salCeoAgentId}/runs/${ids.salFirstRunId}`);
    await page.getByText(/^Transcript \(/).first().waitFor();
    await page.waitForTimeout(1500);
    await rec.show({ caption: "Every step, every tool, every cent.", focus: { x: 470, y: 100, w: 730, h: 650 }, hold: 1 });
  },
};
