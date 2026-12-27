// Walkthrough 32 of TUTORIALS.md.
export default {
  id: "undo-agent-change", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Your team of agents", title: "Undo a change to an agent",
  end: "More about agents", url: "docs.paperclip.ing/guides/org/agents",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec, { api }) {
    const { page, ids } = rec;
    // Setup, not filmed: the change to undo.
    const agents = await api("GET", `/companies/${ids.companyId}/agents`);
    const lena = agents.find((a) => a.name === "Lena");
    await api("PATCH", `/agents/${lena.id}`, { title: "Night Shift Poet" });
    await rec.open(`/${ids.companyPrefix}/agents/lena`, "Night Shift Poet");
    await page.getByText("Release Notes", { exact: true }).first().waitFor(); // skill ids show until the names load
    const top = { x: 480, y: 50, w: 720, h: 450 };
    await rec.show({ caption: "Night Shift Poet? That's not right.", focus: top, hold: 0.3 });
    await rec.click(page.getByRole("button", { name: "Open actions for Lena" }), { caption: "Open the menu, then Agent history.", focus: top, settle: 700 });
    await rec.click(page.getByText("Agent history", { exact: true }), { focus: top, settle: 1500 });
    const history = { x: 200, y: 180, w: 800, h: 450 };
    await rec.click(page.getByRole("button", { name: "Restore" }).nth(1), { caption: "Every change is here. Pick the last good one.", focus: history, settle: 1200 });
    await rec.click(page.getByRole("button", { name: "Restore version" }), { caption: "Restore it.", focus: history, settle: 2500 });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(900);
    await page.getByText("Content & Social Writer").first().waitFor();
    await rec.show({ caption: "And Lena's back to their old self.", focus: top, hold: 0.5 });
  },
};
