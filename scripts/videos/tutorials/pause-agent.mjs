// Walkthrough 30 of TUTORIALS.md.
export default {
  id: "pause-agent", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Your team of agents", title: "Pause an agent and bring it back",
  end: "More about agents", url: "docs.paperclip.ing/guides/org/agents",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/agents/pip`, "Budget used");
    const top = { x: 480, y: 50, w: 720, h: 450 };
    const menu = page.getByRole("button", { name: "Open actions for Pip" });
    await rec.click(menu, { caption: "Need Pip to hold on? Open the menu.", focus: top, settle: 700 });
    await rec.click(page.getByRole("menuitem", { name: "Pause" }).or(page.getByText("Pause", { exact: true })).last(), { caption: "Pause.", focus: top, settle: 2000 });
    await page.getByText("Paused", { exact: true }).first().waitFor();
    await rec.show({ caption: "Fast asleep. No new work, no new costs.", focus: top, hold: 0.5 });
    await rec.click(menu, { caption: "Ready again? Same menu.", focus: top, settle: 700 });
    await rec.click(page.getByRole("menuitem", { name: "Resume" }).or(page.getByText("Resume", { exact: true })).last(), { caption: "Resume.", focus: top, settle: 2000 });
    await page.locator('.agent-pause-label[data-active="true"]').first().waitFor({ state: "detached" });
    await rec.show({ caption: "Good morning, Pip!", focus: top, hold: 0.5 });
  },
};
