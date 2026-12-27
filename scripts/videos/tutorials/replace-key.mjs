// Walkthrough 43 of TUTORIALS.md.
export default {
  id: "replace-key", format: "walkthrough", size: [1920, 1080],
  eyebrow: "People and upkeep", title: "Replace an API key",
  end: "Read the full guide", url: "docs.paperclip.ing/how-to/rotate-provider-api-key",
  pace: "brisk", changes: true,
  viewport: { width: 1440, height: 900 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/company/settings/secrets`, "Resend API key");
    await rec.click(page.getByText("Resend API key", { exact: true }).first(), { caption: "New key? Settings, Secrets. Click the old one.", focus: { x: 240, y: 60, w: 1200, h: 750 }, settle: 1500 });
    const side = { x: 800, y: 0, w: 640, h: 400 };
    await rec.show({ caption: "Here's who uses it: only Lena.", focus: side, hold: 0.4 });
    await rec.click(page.getByRole("button", { name: "Replace value" }), { caption: "Hit Replace value.", focus: side, settle: 1000 });
    const dialog = { x: 420, y: 220, w: 640, h: 400 };
    await page.getByPlaceholder("Paste the new value").click();
    await rec.type("re_your_new_key", { caption: "Paste the new key.", focus: dialog });
    await rec.click(page.getByRole("button", { name: "Save new value" }), { caption: "Save.", focus: dialog, settle: 2500 });
    await page.getByText("Value replaced", { exact: true }).last().waitFor();
    await rec.show({ caption: "Lena uses the new key from the next run.", focus: null, hold: 0.6 });
  },
};
