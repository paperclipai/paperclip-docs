// Walkthrough 20 of TUTORIALS.md.
export default {
  id: "decide-hire", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Staying in control", title: "Decide on a new hire",
  end: "Read the full guide", url: "docs.paperclip.ing/how-to/handle-board-approvals-for-hires",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/approvals/${ids.hireApprovalId}`, "Partnerships Lead");
    const card = { x: 240, y: 60, w: 864, h: 540 };
    await rec.show({ caption: "Your CEO wants to grow the team.", focus: card });
    await rec.point(page.getByRole("main").getByText("Finds and talks to grocery delivery partners").first(), { caption: "Check the role and what it will do.", focus: card });
    await rec.click(page.getByRole("button", { name: "See full request" }), { caption: "Open the full request for the budget.", focus: card, settle: 800 });
    await rec.point(page.getByRole("button", { name: "Request revision" }), { caption: "Something off? Ask for a revision.", focus: card });
    await rec.click(page.getByRole("button", { name: "Approve", exact: true }), { caption: "Looks good? Approve.", focus: card, settle: 2500 });
    await page.getByText("Approval confirmed").first().waitFor();
    // Stops here: Paperclip now tests the new agent's setup, which has no agent program to find in the demo.
    await rec.show({ caption: "Approved. Juno joins the team.", focus: card, hold: 0.4 });
  },
};
