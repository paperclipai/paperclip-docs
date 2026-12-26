// Format 3 — terminal and board. Every command is run for real; the output is what the CLI printed.
export default {
  id: "3-terminal-to-board", format: "split", size: [1920, 1080],
  eyebrow: "Command line", title: "Run your board from the terminal",
  end: "Next: every task command", url: "docs.paperclip.ing/reference/cli/issue",
  viewport: { width: 860, height: 749 },
  async record(rec, { cli }) {
    const { page, ids } = rec;
    const run = async (command, caption) => rec.terminal(command, await cli(command), { caption });
    // The sidebar's Recents repeat task titles, so look in the page itself.
    const main = page.locator("main").first();
    const board = async (ready) => rec.open(`/${ids.salPrefix}/issues`, ready);
    // Setup, not filmed: point the CLI at this instance and company.
    await cli(`paperclipai context set --api-base ${rec.baseUrl} --company-id ${ids.salCompanyId} --use`);
    await board("Draft the first two issues");
    await rec.show({ caption: "The CLI and the board show the same company.", hold: 0.4 });
    await run("paperclipai agent list", "List your agents. You need an agent's ID to assign work.");
    const create = `paperclipai issue create --title "Collect five reader questions" --assignee-agent-id ${ids.salCeoAgentId} | jq -r .identifier`;
    const key = await cli(create);
    if (!/^[A-Z]+-\d+$/.test(key)) throw new Error(`no task ID in the CLI output: ${key.slice(0, 200)}`);
    rec.terminal(create, key, { caption: "Create a task and assign it in one command. The CLI prints JSON, so jq can pick out the task ID." });
    await board("Collect five reader questions");
    await rec.show({ hold: 0.6 });
    await run(`paperclipai issue comment ${key} --body "Start with replies to last week's issue." | jq -r .body`, "Add a comment. It shows up in the task's thread.");
    // By address, not by a click: the page clock is frozen, so the app would keep showing its cached, empty thread.
    await rec.open(`/${ids.salPrefix}/issues/${key}`, "Collect five reader questions");
    await main.getByText("Start with replies to last week's issue.").first().waitFor({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    await rec.show({ hold: 0.8 });
    await run(`paperclipai issue update ${key} --status done | jq -r .status`, "Close it when the work is finished.");
    await board("Collect five reader questions");
    await rec.show({ hold: 0.8 });
    await cli(`paperclipai issue delete ${key} --yes`); // leave the board as it was
  },
};
