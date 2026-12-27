// Walkthrough 7 of TUTORIALS.md.
export default {
  id: "chat-to-tasks", format: "walkthrough", size: [1920, 1080],
  eyebrow: "Everyday work", title: "Turn a chat into tasks",
  end: "More about agent chat", url: "docs.paperclip.ing/experimental/agent-chat",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/chats/mira`, "Nothing is created until you accept");
    const chat = { x: 520, y: 60, w: 680, h: 690 };
    const scroll = (locator, block) => locator.evaluate((e, b) => e.scrollIntoView({ block: b }), block);
    await scroll(page.getByText("Five screens, in onboarding order").first(), "center");
    await page.waitForTimeout(600);
    await rec.show({ caption: "Talk it through with your agent, like a colleague.", focus: chat, hold: 0.6 });
    const create = page.getByRole("main").getByRole("button", { name: "Create", exact: true });
    await scroll(create, "center");
    await page.waitForTimeout(600);
    await rec.show({ caption: "It turns the talk into tasks for you.", focus: chat, hold: 0.3 });
    await rec.point(page.getByRole("main").getByRole("checkbox").first(), { caption: "Keep the ones you want.", focus: chat });
    await rec.click(create, { caption: "Hit Create.", focus: chat, settle: 3000 });
    const made = page.getByRole("main").getByRole("link", { name: /Store screenshots for iOS 3.4/ }).first();
    await made.waitFor();
    await rec.show({ caption: "Done. Both tasks are on the board.", focus: chat });
    await rec.click(made, { focus: chat, settle: 3500 });
    await rec.show({ caption: "Open one to follow along.", focus: null, hold: 0.4 });
  },
};
