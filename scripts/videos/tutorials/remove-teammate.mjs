// Walkthrough 42 of TUTORIALS.md.
export default {
  id: "remove-teammate", format: "walkthrough", size: [1920, 1080],
  eyebrow: "People and upkeep", title: "Remove a teammate safely",
  end: "Read the full guide", url: "docs.paperclip.ing/how-to/offboard-a-member",
  pace: "brisk", changes: true,
  viewport: { width: 1200, height: 750 },
  async record(rec, { api }) {
    const { page, ids } = rec;
    // Setup, not filmed: open work to hand over.
    const listed = await api("GET", `/companies/${ids.companyId}/members`);
    const theo = (listed.members ?? listed).find((m) => JSON.stringify(m).includes("theo@"));
    for (const key of ["LAR-39", "LAR-40"]) await api("PATCH", `/issues/${(await api("GET", `/issues/${key}`)).id}`, { assigneeUserId: theo.principalId, assigneeAgentId: null });
    await rec.open(`/${ids.companyPrefix}/company/settings/members`, "Theo Marsh");
    const main = { x: 240, y: 60, w: 960, h: 600 };
    await rec.click(page.getByRole("button", { name: "Remove" }).nth(2), { caption: "Theo is leaving. Settings, Members, Remove.", focus: main, settle: 1500 });
    const dialog = { x: 250, y: 100, w: 800, h: 550 };
    await rec.show({ caption: "Two open tasks. Who takes over?", focus: dialog, hold: 0.3 });
    const who = page.getByRole("dialog").getByRole("combobox");
    await rec.point(who, { focus: dialog });
    await who.selectOption({ label: await who.locator("option", { hasText: /^Wren/ }).textContent() });
    await page.waitForTimeout(600);
    await rec.show({ caption: "Hand them to Wren.", focus: dialog, hold: 0.3 });
    await rec.click(page.getByRole("button", { name: "Remove member" }), { caption: "Now it's safe to remove Theo.", focus: dialog, settle: 3000 });
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await rec.show({ caption: "Theo's out, and no work got lost.", focus: null, hold: 0.6 });
  },
};
