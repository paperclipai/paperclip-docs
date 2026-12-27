// Walkthrough 40 of TUTORIALS.md. Notion is the stand-in of lib/stand-in.mjs.
import { connectNotion } from "../lib/connected-notion.mjs";

export default {
  id: "app-request", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Connecting your tools", title: "Answer an app request",
  end: "More about app requests", url: "docs.paperclip.ing/connectors/review-requests",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec, { api }) {
    const { page, ids } = rec;
    // Setup, not filmed: Notion is connected, may only write after asking, and Ada's run asks. No agent runs in the
    // demo, so the call an agent would make is made here, through the same gateway.
    await connectNotion(rec);
    await page.getByRole("radio", { name: "notion-create-pages: Ask first" }).click();
    await page.waitForTimeout(1500);
    const runs = await api("GET", `/companies/${ids.companyId}/heartbeat-runs?agentId=${ids.claudeAgentId}&limit=5`);
    const issue = await api("GET", "/issues/LAR-32");
    const session = await api("POST", "/tool-gateway/sessions", { companyId: ids.companyId, agentId: ids.claudeAgentId, runId: runs.find((r) => r.status === "running").id, issueId: issue.id });
    const gateway = { "content-type": "application/json", "x-paperclip-tool-gateway-token": session.token };
    const { tools } = await (await fetch(`${rec.baseUrl}/api/tool-gateway/tools`, { headers: gateway })).json().then((r) => (Array.isArray(r) ? { tools: r } : r));
    const asked = await fetch(`${rec.baseUrl}/api/tool-gateway/tools/call`, { method: "POST", headers: gateway, body: JSON.stringify({
      tool: tools.find((t) => t.name.endsWith("notion-create-pages")).name,
      parameters: { parent: "Release notes", title: "Shared lists: what changed", content: "Two people can now edit the same list without doubling items." },
    }) });
    if ((await asked.json()).reasonCode !== "approval_required") throw new Error("the app action did not ask first");

    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.open(`/${ids.companyPrefix}/apps`, "Most used");
    await rec.click(page.getByRole("main").getByRole("link", { name: /review/i }).first(), { caption: "Someone needs your OK. Open the review.", focus: main, settle: 2500 });
    const card = { x: 320, y: 60, w: 880, h: 550 };
    await rec.show({ caption: "An agent wants to write a page in Notion.", focus: card, hold: 0.6 });
    await rec.point(page.getByRole("button", { name: /^(Deny|Decline)$/ }).first(), { caption: "Don't like it? Deny.", focus: card });
    await rec.click(page.getByRole("button", { name: "Allow once" }), { caption: "Looks fine? Allow it, just this once.", focus: card, settle: 3500 });
    await page.getByText("Nothing is waiting on you.").waitFor();
    await rec.show({ caption: "All clear. Your agent gets on with it.", focus: card, hold: 0.5 });
  },
};
