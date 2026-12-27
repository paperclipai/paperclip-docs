// Walkthrough 10 of TUTORIALS.md.
export default {
  id: "ask-for-changes", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Tell an agent what to change",
  end: "More about tasks", url: "docs.paperclip.ing/guides/day-to-day/issues",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/issues/LAR-37`, "draft.md");
    const main = { x: 240, y: 60, w: 960, h: 690 };
    await rec.click(page.getByRole("link", { name: "Open draft.md" }), { caption: "Lena wrote an email. Open the draft.", focus: { x: 240, y: 60, w: 960, h: 600 }, settle: 2000 });
    await rec.show({ caption: "Good, but a bit long.", focus: { x: 720, y: 60, w: 480, h: 500 }, hold: 0.6 });
    await page.getByRole("textbox", { name: "editable markdown" }).last().click();
    const reply = { x: 240, y: 330, w: 672, h: 420 };
    await rec.type("Shorter, please. Two paragraphs at most.", { caption: "Just say it, like you would to anyone.", focus: reply });
    await rec.click(page.getByRole("button", { name: "Send" }), { caption: "Send.", focus: reply, settle: 1200 });
    await page.getByText("Working", { exact: true }).first().waitFor();
    await rec.show({ caption: "Lena is already back on it.", focus: main, hold: 0.6 });
  },
};
