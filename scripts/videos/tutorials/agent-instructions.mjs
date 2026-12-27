// Walkthrough 26 of TUTORIALS.md.
export default {
  id: "agent-instructions", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Your team of agents", title: "Change how an agent works",
  end: "More about agents", url: "docs.paperclip.ing/guides/org/agents",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/agents/${ids.claudeAgentId}`, "Budget used");
    await page.getByText("Code Review", { exact: true }).first().waitFor(); // skill ids show until the names load
    await rec.click(page.getByRole("link", { name: "Identity", exact: true }), { caption: "Every agent has instructions. Open Identity.", focus: { x: 240, y: 60, w: 800, h: 500 }, settle: 2500 });
    const edit = page.getByRole("button", { name: "Edit AGENTS.md", exact: true }).first();
    await rec.show({ caption: "This is what Ada reads before working.", focus: { x: 480, y: 60, w: 720, h: 690 }, hold: 0.4 });
    await rec.click(edit, { caption: "Hit the pencil to edit.", focus: { x: 480, y: 60, w: 720, h: 690 }, settle: 1000 });
    const text = page.getByRole("textbox", { name: "Instruction file editor" });
    await text.click();
    await page.keyboard.press("Control+End");
    await page.mouse.wheel(0, 900); // clear of the Save bar
    await page.waitForTimeout(700);
    const low = { x: 480, y: 270, w: 720, h: 480 };
    await rec.type("- Finish every task with one line on what to test.", { caption: "Add a rule, in plain words.", focus: low });
    const save = page.getByRole("button", { name: /^Save/ }).last();
    await save.scrollIntoViewIfNeeded();
    await rec.click(save, { caption: "Save.", focus: low, settle: 2500 });
    await rec.show({ caption: "Ada follows it from the next run on.", focus: low, hold: 0.5 });
  },
};
