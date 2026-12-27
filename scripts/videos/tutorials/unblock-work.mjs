// Walkthrough 13 of TUTORIALS.md.
export default {
  id: "unblock-work", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Get blocked work moving",
  end: "More about blocked work", url: "docs.paperclip.ing/guides/day-to-day/blocked-inbox",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/issues?view=all`, "Launch checklist");
    const list = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("button", { name: /^Change view/ }), { caption: "Something stuck? Open the view menu.", focus: { x: 240, y: 60, w: 640, h: 400 }, settle: 700 });
    await rec.click(page.getByRole("menuitem", { name: /^Blocked/ }).or(page.getByRole("menuitemradio", { name: /^Blocked/ })).or(page.getByRole("option", { name: /^Blocked/ })).first(), { caption: "Pick Blocked.", focus: { x: 240, y: 60, w: 640, h: 400 }, settle: 2500 });
    await page.getByText("Blocked chain stalled").last().waitFor();
    await rec.show({ caption: "Everything that's stuck, and what it needs.", focus: list, hold: 0.5 });
    await rec.click(page.getByRole("main").getByRole("link", { name: /Regression pass/ }).first(), { at: page.getByRole("main").getByText("Regression pass: shared lists on Android").last(), caption: "This one waits for another task. Open it.", focus: list, settle: 3000 });
    await rec.click(page.getByRole("link", { name: /^Blocked by/ }), { caption: "Follow the link to what's in the way.", focus: { x: 240, y: 60, w: 800, h: 500 }, settle: 3000 });
    await page.getByText("Running the backfill dry run now").first().waitFor();
    await rec.show({ caption: "Ada's on it. Need it sooner? Tell them here.", focus: { x: 240, y: 60, w: 960, h: 690 }, hold: 0.6 });
  },
};
