// Walkthrough 41 of TUTORIALS.md.
export default {
  id: "invite-teammate", format: "walkthrough", size: [1920, 1080],
  eyebrow: "People and upkeep", title: "Invite a teammate",
  end: "Read the full guide", url: "docs.paperclip.ing/how-to/add-a-human-teammate",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec) {
    const { page, ids } = rec;
    await rec.open(`/${ids.companyPrefix}/company/settings/members`, "Organization Members");
    await rec.click(page.getByRole("tab", { name: "Invites" }), { caption: "In Settings, open Members, then Invites.", focus: { x: 0, y: 0, w: 960, h: 600 }, settle: 1500 });
    const main = { x: 240, y: 60, w: 960, h: 690 };
    await rec.point(page.getByRole("main").getByText("Can edit organization work and invite people.").first(), { caption: "Pick a role. Operator suits most people.", focus: main });
    const create = page.getByRole("button", { name: "Create invite" });
    await create.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(400);
    await rec.click(create, { caption: "Create the invite.", focus: main, settle: 1500 });
    const copy = page.getByRole("button", { name: "Copy link" });
    await copy.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(400);
    // The invite address is new every time and names this machine; show the address a reader would see instead.
    await page.getByLabel("Latest invite URL").evaluate((e) => { e.value = "https://paperclip.example.com/invite/pcp_invite_…"; });
    await rec.point(copy, { caption: "The link is copied. Send it over.", focus: main });
    await rec.show({ caption: "They sign in, and they're on the team.", focus: main, hold: 0.4 });
  },
};
