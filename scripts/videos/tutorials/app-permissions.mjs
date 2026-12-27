// Walkthrough 39 of TUTORIALS.md. Notion is the stand-in of lib/stand-in.mjs.
import { connectNotion } from "../lib/connected-notion.mjs";

export default {
  id: "app-permissions", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Connecting your tools", title: "Choose what an app may do",
  end: "More about app permissions", url: "docs.paperclip.ing/connectors/action-permissions",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await connectNotion(rec); // setup, not filmed
    await rec.open(`/${ids.companyPrefix}/apps`, "Most used");
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("main").getByText("Notion", { exact: true }).first(), { caption: "Open an app you've connected.", focus: main, settle: 2500 });
    const list = { x: 300, y: 250, w: 800, h: 500 };
    const allowed = page.getByRole("main").getByText("Allowed", { exact: true }).filter({ visible: true });
    await rec.point(allowed.first(), { caption: "Your agents may read. Leave that.", focus: list, hold: 0.3 });
    await rec.click(allowed.nth(1), { caption: "Writing? Let's change that one.", focus: list, settle: 800 });
    await rec.click(page.getByText("Ask first", { exact: true }).last(), { caption: "Pick Ask first.", focus: list, settle: 2000 });
    await rec.show({ caption: "Now they check with you before writing.", focus: list, hold: 0.6 });
  },
};
