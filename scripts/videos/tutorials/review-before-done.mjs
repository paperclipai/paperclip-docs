// Walkthrough 21 of TUTORIALS.md.
export default {
  id: "review-before-done", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Staying in control", title: "Have work checked before it counts as done",
  end: "More about reviews and approvals", url: "docs.paperclip.ing/guides/power/execution-policy",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/issues/LAR-39`, "Waits for the Partnerships Lead hire");
    await rec.click(page.getByRole("button", { name: "Show properties" }), { caption: "Open a task and show its properties.", focus: { x: 560, y: 0, w: 640, h: 400 }, settle: 1200 });
    await page.getByText("Properties", { exact: true }).last().click();
    await page.getByText("Reviewers", { exact: true }).waitFor();
    await page.waitForTimeout(1200);
    const side = { x: 480, y: 280, w: 720, h: 450 };
    const row = (name) => page.getByText(name, { exact: true }).locator("xpath=..").getByText("None").first();
    await rec.click(row("Reviewers"), { caption: "Pick a reviewer. It can be an agent.", focus: side, settle: 900 });
    await rec.click(page.getByText("Ada", { exact: true }).last(), { focus: side, settle: 1200 });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    await rec.click(row("Approvers"), { caption: "Then who has the last word. You!", focus: side, settle: 900 });
    await rec.click(page.getByText("Assign to me", { exact: true }).last(), { focus: side, settle: 1200 });
    await page.keyboard.press("Escape");
    await rec.open(`/${ids.companyPrefix}/issues/LAR-25`, "Approval required");
    const card = { x: 240, y: 270, w: 768, h: 480 };
    const note = page.getByPlaceholder(/decision note/);
    await rec.click(note, { caption: "Your turn? The task shows you this card.", focus: card, settle: 300 });
    await rec.type("Looks great. Ship it.", { focus: card });
    await rec.click(page.getByRole("button", { name: "Approve", exact: true }).last(), { caption: "Approve, and only now it's done.", focus: card, settle: 3000 });
    await page.getByRole("button", { name: "Change status (current: Done)" }).first().waitFor();
    await rec.show({ focus: { x: 240, y: 0, w: 960, h: 750 }, hold: 0.6 });
  },
};
