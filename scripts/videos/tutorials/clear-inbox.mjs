// Walkthrough 8 of TUTORIALS.md.
export default {
  id: "clear-inbox", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Clear your inbox",
  end: "More about decisions", url: "docs.paperclip.ing/guides/day-to-day/decisions",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/dashboard`, "Agents Enabled");
    await rec.click(page.getByRole("link", { name: /^Inbox/ }).first(), { caption: "Agents ask before the big stuff. Open Inbox.", focus: { x: 0, y: 0, w: 640, h: 400 }, settle: 3500 });
    await page.getByText("Refund $6.99 to 2 families via Stripe?").first().waitFor();
    const list = { x: 240, y: 60, w: 960, h: 600 };
    await rec.show({ caption: "Each card says who's asking, and why.", focus: list, hold: 0.4 });
    await rec.click(page.getByRole("button", { name: "Refund both" }), { caption: "Answer right here. One click.", focus: list, settle: 2500 });
    await page.getByRole("button", { name: "Refund both" }).waitFor({ state: "detached" });
    await rec.click(page.getByRole("button", { name: "Approve hire" }), { caption: "Gone. The next one moves up.", focus: list, settle: 2500 });
    await page.getByRole("button", { name: "Approve hire" }).waitFor({ state: "detached" });
    await rec.click(page.getByRole("button", { name: /^Create \d+ tasks$/ }), { caption: "Keep going.", focus: list, settle: 2500 });
    await rec.show({ caption: "Your agents carry on the moment you answer.", focus: list, hold: 0.4 });
  },
};
