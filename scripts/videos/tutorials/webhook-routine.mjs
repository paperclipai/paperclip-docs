// Walkthrough 36 of TUTORIALS.md.
export default {
  id: "webhook-routine", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Projects and automation", title: "Start work from another app",
  end: "More about routines", url: "docs.paperclip.ing/guides/projects-workflow/routines",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/routines`, "Payout check");
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("link", { name: "Payout check" }).first(), { caption: "Another app can start a routine. Open one.", focus: main, settle: 2500 });
    await rec.click(page.getByRole("button", { name: "Edit routine" }), { caption: "Hit the pencil.", focus: { x: 560, y: 0, w: 640, h: 400 }, settle: 1500 });
    const add = page.getByRole("button", { name: "Add webhook" });
    await add.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(400);
    await rec.click(add, { caption: "Add a webhook.", focus: { x: 210, y: 180, w: 720, h: 450 }, settle: 1200 });
    await rec.click(page.getByRole("button", { name: "Create webhook" }), { focus: { x: 280, y: 190, w: 640, h: 400 }, settle: 2500 });
    const dialog = page.getByRole("dialog").last();
    const copy = dialog.getByRole("button", { name: /^Copy/ }).first();
    await rec.point(copy, { caption: "Give your app this address and key.", focus: { x: 300, y: 370, w: 600, h: 375 }, hold: 0.6 });
    // The other app's part: one test event, sent the way the dialog asks for it.
    const shown = await dialog.evaluate((e) => [e.innerText, ...[...e.querySelectorAll("input")].map((i) => i.value)].join(" "));
    const address = shown.match(/https?:\/\/\S+routine-triggers\S+/)?.[0], key = shown.match(/\b[0-9a-f]{40,}\b/)?.[0];
    if (!address || !key) throw new Error("the webhook dialog shows no address or key");
    const sent = await fetch(address, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${key}`, "idempotency-key": "tutorial-test" }, body: JSON.stringify({ event: "payout.sent" }) });
    if (!sent.ok) throw new Error(`the test event was refused: ${sent.status}`);
    await page.getByText("Test event received").first().waitFor({ timeout: 20_000 });
    await rec.show({ caption: "Send a test from your app. It arrived!", focus: { x: 300, y: 0, w: 600, h: 375 }, hold: 0.6 });
    await rec.click(dialog.getByRole("button", { name: "Done" }), { caption: "Done. From now on, events start the routine.", focus: null, settle: 1500 });
    await rec.open(page.url().replace(rec.baseUrl, ""), "Payout check");
    await rec.show({ focus: main, hold: 0.7 });
  },
};
