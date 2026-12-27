// Walkthrough 31 of TUTORIALS.md.
export default {
  id: "failed-run", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Your team of agents", title: "Find out why a run failed",
  end: "Read the full guide", url: "docs.paperclip.ing/how-to/debug-stuck-heartbeat",
  pace: "brisk",
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/agents/rosa`, "Budget used");
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("link", { name: "Runs", exact: true }), { caption: "Rosa isn't getting anywhere. Open Runs.", focus: main, settle: 2500 });
    await page.getByRole("main").getByText("failed", { exact: true }).first().waitFor();
    await rec.click(page.getByRole("link", { name: /^Run 9d434c3f/ }), { caption: "There: failed. Open that run.", focus: { x: 480, y: 270, w: 720, h: 450 }, settle: 3500 });
    const detail = { x: 640, y: 190, w: 560, h: 420 };
    await rec.show({ caption: "And it tells you why. The key was refused.", focus: detail, hold: 0.9 });
    await rec.point(page.getByRole("button", { name: "Retry", exact: true }), { caption: "Put in a new key, then hit Retry.", focus: detail, hold: 0.4 });
  },
};
