// Walkthrough 12 of TUTORIALS.md.
export default {
  id: "find-artifacts", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Find everything your agents made",
  end: "More about artifacts", url: "docs.paperclip.ing/guides/day-to-day/artifacts",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.open(`/${ids.companyPrefix}/artifacts`, "Launch email draft");
    await rec.show({ caption: "Everything your agents make lands here.", focus: main, hold: 0.4 });
    await rec.click(page.getByRole("radio", { name: "Images" }), { caption: "Only want the pictures? Pick Images.", focus: main, settle: 1500 });
    await rec.click(page.getByRole("radio", { name: "Tasks" }), { caption: "Or see it all by task.", focus: main, settle: 1200 });
    const stack = page.getByRole("link", { name: /^Open LAR-26/ });
    await stack.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    await rec.click(stack, { caption: "One task, six ads. Open the stack.", focus: main, settle: 2000 });
    await rec.click(page.getByRole("button", { name: "Open ad-06-price.png" }), { caption: "Click one for a closer look.", focus: main, settle: 1500 });
    await rec.show({ caption: "Nice! Flick through, or download it.", focus: null, hold: 0.5 });
  },
};
