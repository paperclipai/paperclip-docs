// Walkthrough 45 of TUTORIALS.md.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

export default {
  id: "import-company", format: "walkthrough", size: [1920, 1080],
  eyebrow: "People and upkeep", title: "Bring a company in from a file",
  end: "More about export and import", url: "docs.paperclip.ing/guides/power/export-import",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    // Setup, not filmed: a file to bring in. Without skills, because ready-made skills are fetched from the internet.
    await rec.open(`/${ids.salPrefix}/company/export`, "What to include");
    await page.locator("label", { hasText: /^Skills/ }).first().click();
    await page.waitForTimeout(1500);
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: /^Export \d+ files/ }).click();
    const file = resolve(mkdtempSync(resolve(tmpdir(), "tutorial-")), "saltmarsh-studio.zip");
    await (await download).saveAs(file);

    await rec.open(`/${ids.companyPrefix}/company/import`, "Import source");
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("button", { name: "Local zip" }), { caption: "Got a company in a zip? Settings, Import.", focus: main, settle: 900 });
    await rec.point(page.getByRole("button", { name: "Choose zip" }), { caption: "Choose your file.", focus: main });
    await page.locator("input[type=file]").first().setInputFiles(file);
    await page.waitForTimeout(1200);
    await page.getByRole("main").locator("input[placeholder]").last().click();
    await rec.type("Saltmarsh Copy", { caption: "Give it a name.", focus: main });
    await rec.click(page.getByRole("button", { name: "Preview import" }), { caption: "Preview first. Nothing is made yet.", focus: main, settle: 3500 });
    const go = page.getByRole("button", { name: /^Import \d+ files/ });
    await go.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    await rec.click(go, { caption: "All there? Import. Agents start paused.", focus: main, settle: 9000 });
    await rec.show({ caption: "Welcome to your second company.", focus: null, hold: 0.6 });
  },
};
