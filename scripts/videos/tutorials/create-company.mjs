// Walkthrough 1 of TUTORIALS.md.
export default {
  id: "create-company", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Getting started", title: "Create your company",
  end: "Next: hire your first agent", url: "docs.paperclip.ing/guides/getting-started/your-first-agent",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.salPrefix}/dashboard`, "Agents Enabled");
    const corner = { x: 0, y: 0, w: 520, h: 325 };
    await rec.click(page.getByRole("button", { name: /organization switcher/i }), { caption: "Start with the menu in the top corner.", focus: corner });
    await rec.click(page.getByRole("menuitem", { name: "Create organization" }), { caption: "Hit Create organization. That's your company.", focus: corner, settle: 1500 });
    const card = { x: 240, y: 120, w: 720, h: 450 };
    await page.getByPlaceholder(/Acme/).click();
    await rec.type("Juniper Press", { caption: "Give it a name. You can change it later.", focus: card, chunk: 1 });
    await rec.click(page.getByRole("button", { name: "Continue" }), { caption: "Continue, and it exists.", focus: card, settle: 3000 });
    await page.getByText("Create your first agent").first().waitFor();
    await rec.show({ caption: "Now it needs its first agent.", focus: { ...card, y: 130, h: 490 }, hold: 0.4 });
  },
};
