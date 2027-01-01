// Format 5 — quick tip. One shortcut, square, under half a minute.
export default {
  id: "5-jump-anywhere", format: "tip", size: [1080, 1080],
  eyebrow: "Quick tip", title: "Jump anywhere with one shortcut",
  end: "All shortcuts", url: "docs.paperclip.ing/guides/day-to-day/command-palette",
  viewport: { width: 1120, height: 800 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/dashboard`, "Agents Enabled");
    await rec.press("Control+k", ["⌘", "K"], { caption: "Press ⌘K on any page. Use Ctrl+K on Windows and Linux." });
    const dialog = page.getByRole("dialog").first();
    await rec.show({ focus: dialog, hold: 0.4 });
    await rec.type("family", { caption: "Type part of a name.", focus: dialog, chunk: 1 });
    await page.getByText("Family Plans").first().waitFor();
    await page.waitForTimeout(1500);
    await rec.show({ caption: "Tasks, projects and agents match as you type.", focus: dialog, hold: 0.8 });
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(300);
    await rec.press("Enter", ["↓", "↵"], { caption: "Pick a result and press Enter. You are there.", settle: 3000 });
    await rec.show({ focus: null, hold: 1.2 });
  },
};
