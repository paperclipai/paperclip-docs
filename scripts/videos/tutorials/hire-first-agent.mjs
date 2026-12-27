// Walkthrough 2 of TUTORIALS.md. The provider's answer to the API key comes from lib/stand-in.mjs.
export default {
  id: "hire-first-agent", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Getting started", title: "Hire your first agent",
  end: "Next: give it a first task", url: "docs.paperclip.ing/guides/getting-started/your-first-agent",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec, { api }) {
    const { page } = rec;
    const { issuePrefix } = await api("POST", "/companies", { name: "Juniper Press" });
    await rec.open(`/${issuePrefix}/agents`, "Create your first agent to get started");
    await rec.click(page.getByRole("main").getByRole("button", { name: "New Agent" }).last(), { caption: "An empty team. Let's fix that.", focus: { x: 240, y: 60, w: 960, h: 600 }, settle: 1200 });
    const dialog = page.getByRole("dialog").first();
    await page.getByPlaceholder("e.g. Darnold").click();
    await rec.type("Robin", { caption: "Name your agent.", focus: dialog, chunk: 1 });
    await rec.click(page.getByRole("button", { name: "Choose adapter" }), { focus: dialog, settle: 1200 });
    await rec.click(dialog.getByText("Claude Code").first(), { caption: "Pick what it runs on.", focus: dialog, settle: 400 });
    await rec.click(page.getByRole("button", { name: "Configure agent" }), { focus: dialog, settle: 2500 });
    const setup = { x: 240, y: 60, w: 960, h: 690 };
    await rec.click(page.getByRole("radio", { name: /API key/ }), { caption: "Connect a model. We'll use an API key.", focus: setup, settle: 600 });
    await page.getByPlaceholder("Enter API key here").click();
    await rec.type("sk-ant-demo-000000000000000000", { focus: setup, chunk: 5 });
    const connect = page.getByRole("main").getByRole("button", { name: "Connect", exact: true }).last();
    await connect.scrollIntoViewIfNeeded();
    await rec.click(connect, { focus: setup, settle: 4000 });
    await page.getByText("Connection successful").first().waitFor();
    const finish = page.getByRole("button", { name: /Finish setup/ });
    await finish.scrollIntoViewIfNeeded();
    await rec.click(finish, { caption: "Awake and connected. Finish setup.", focus: setup, settle: 3000 });
    await page.getByText("Your agent is ready").first().waitFor();
    await rec.show({ caption: "Hired. Robin is ready for work.", focus: setup, hold: 0.4 });
  },
};
