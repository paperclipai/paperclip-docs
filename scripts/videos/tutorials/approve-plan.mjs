// Walkthrough 4 of TUTORIALS.md. Files the CEO's first plan again, because the demo's own one is already approved.
export default {
  id: "approve-plan", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Getting started", title: "Approve your CEO's first plan",
  end: "Next: watch agents work", url: "docs.paperclip.ing/guides/getting-started/watching-agents-work",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec, { api }) {
    const { page, ids } = rec;
    const { type, payload, requestedByAgentId } = await api("GET", `/approvals/${ids.salStrategyApprovalId}`);
    await api("POST", `/companies/${ids.salCompanyId}/approvals`, { type, payload, requestedByAgentId });
    await rec.open(`/${ids.salPrefix}/approvals`, "First month");
    await rec.click(page.getByRole("main").getByText("View details").first(), { caption: "Your CEO has a plan, and wants your OK.", focus: { x: 240, y: 60, w: 900, h: 560 }, settle: 2000 });
    const plan = { x: 240, y: 60, w: 864, h: 540 };
    await rec.show({ caption: "Read what it wants to do first.", focus: plan, hold: 1.2 });
    const approve = page.getByRole("button", { name: "Approve", exact: true });
    await approve.scrollIntoViewIfNeeded();
    await rec.point(page.getByRole("button", { name: "Request revision" }), { caption: "Not quite right? Ask for a revision.", focus: plan });
    await rec.click(approve, { caption: "Happy with it? Approve.", focus: plan, settle: 2500 });
    await page.getByText("Approval confirmed").first().waitFor();
    await page.getByText("Approval confirmed").first().scrollIntoViewIfNeeded();
    await rec.show({ caption: "Your CEO hears right away and gets going.", focus: plan, hold: 0.4 });
  },
};
