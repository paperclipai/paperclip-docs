/**
 * connected-notion.mjs — connects the stand-in Notion before the filming starts, for the tutorials that begin with
 * an app already connected. The steps are the ones "Connect your first app" films.
 */
export async function skipNotionApproval(rec) {
  await rec.page.context().route(/^https:\/\/mcp\.notion\.com\/authorize/, async (route) => {
    const asked = new URL(route.request().url()).searchParams;
    const back = new URL(asked.get("redirect_uri"));
    back.host = new URL(rec.baseUrl).host;
    back.search = new URLSearchParams({ code: "demo", state: asked.get("state") });
    await route.fulfill({ status: 302, headers: { location: String(back) } });
  });
}

export async function connectNotion(rec) {
  const { page, ids } = rec;
  await skipNotionApproval(rec);
  await rec.open(`/${ids.companyPrefix}/apps`, "Most used");
  await page.getByPlaceholder("Search plugins").fill("Notion");
  await page.waitForTimeout(1200);
  await page.getByRole("main").getByText("Notion", { exact: true }).first().click();
  await page.getByRole("button", { name: "Connect Notion" }).click();
  await page.getByRole("button", { name: /Continue to Notion/ }).click();
  await page.getByText("Connected", { exact: true }).first().waitFor();
  await page.getByRole("radio", { name: "notion-fetch: Allowed" }).waitFor();
}
