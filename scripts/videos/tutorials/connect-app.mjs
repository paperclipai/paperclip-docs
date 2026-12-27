// Walkthrough 38 of TUTORIALS.md. Notion's side of the sign-in is answered by lib/stand-in.mjs; Notion's own
// approval page is skipped, never imitated.
export default {
  id: "connect-app", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Connecting your tools", title: "Connect your first app",
  end: "Read the full guide", url: "docs.paperclip.ing/connectors/first-connector",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await page.context().route(/^https:\/\/mcp\.notion\.com\/authorize/, async (route) => {
      const asked = new URL(route.request().url()).searchParams;
      const back = new URL(asked.get("redirect_uri"));
      back.host = new URL(rec.baseUrl).host;
      back.search = new URLSearchParams({ code: "demo", state: asked.get("state") });
      await route.fulfill({ status: 302, headers: { location: String(back) } });
    });
    await rec.open(`/${ids.companyPrefix}/apps`, "Most used");
    const top = { x: 240, y: 60, w: 960, h: 600 };
    await page.getByPlaceholder("Search plugins").click();
    await rec.type("Notion", { caption: "Open Plugins and find your app.", focus: top, chunk: 1 });
    await page.waitForTimeout(1200);
    await rec.click(page.getByRole("main").getByText("Notion", { exact: true }).first(), { focus: top, settle: 2000 });
    await rec.click(page.getByRole("button", { name: "Connect Notion" }), { caption: "Hit Connect.", focus: top, settle: 2500 });
    await rec.point(page.getByRole("button", { name: "Change" }), { caption: "Check who can use it. Change it if you like.", focus: top });
    await rec.click(page.getByRole("button", { name: /Continue to Notion/ }), { caption: "Sign in with Notion and say yes there.", focus: top, settle: 6000 });
    await page.getByText("Connected", { exact: true }).first().waitFor();
    await rec.show({ caption: "Connected!", focus: top });
    await page.getByRole("radio", { name: "notion-fetch: Allowed" }).evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    await rec.show({ caption: "You decide what your agents may do with it.", focus: { x: 300, y: 60, w: 900, h: 690 }, hold: 0.6 });
  },
};
