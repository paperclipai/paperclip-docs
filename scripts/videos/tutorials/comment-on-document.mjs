// Walkthrough 11 of TUTORIALS.md.
export default {
  id: "comment-on-document", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Comment on what an agent wrote",
  end: "More about artifacts", url: "docs.paperclip.ing/guides/day-to-day/artifacts",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/issues/LAR-37`, "draft.md");
    await rec.click(page.getByRole("link", { name: "Open draft.md" }), { caption: "Open what your agent wrote.", focus: { x: 240, y: 60, w: 960, h: 600 }, settle: 2000 });
    const doc = { x: 640, y: 60, w: 560, h: 400 };
    const line = page.getByText("Up to 6 people. Your Solo plan").last();
    await line.click({ clickCount: 3 });
    await page.waitForTimeout(1000);
    await rec.point(line, { caption: "Select the bit you mean.", focus: doc });
    await rec.click(page.getByText("Comment", { exact: true }).last(), { caption: "Hit Comment.", focus: doc, settle: 1200 });
    await rec.type("Say what happens to their old lists.", { caption: "Leave your note.", focus: { x: 560, y: 220, w: 640, h: 400 } });
    await page.keyboard.press("Control+Enter");
    await page.waitForTimeout(2500);
    await rec.show({ caption: "It stays pinned to that exact line.", focus: doc, hold: 0.6 });
  },
};
