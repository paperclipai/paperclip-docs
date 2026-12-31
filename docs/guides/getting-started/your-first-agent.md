---
paperclip_version: v2026.1221.0
seo_title: Hire Your First Agent
seo_description: An agent is a role, an AI system, a budget, and a set of wake-up rules. Choose each when hiring, plus fixes for the snags that trip people up.
---

# Hire Your First Agent

To hire your first agent in Paperclip, click **New Agent** on the Agents page, name it, choose an adapter, connect Claude or OpenAI, pick a model, and run the connection test. An agent isn't just "an AI": it's a role, an AI system that powers it, and rules for when and how it wakes up and works.

When you hire an agent, you're telling Paperclip: which AI system should run this agent, what role does it play in the company, and what constraints does it operate within. The AI itself (Claude, Codex, etc.) lives outside Paperclip. Paperclip is the management layer above it.

The CEO is always the first agent you create. It has a special role: reading the company goal, proposing a strategy, creating tasks, and delegating work to its reports. Nothing in your company moves until the CEO is running.

---

## Before you start

You'll need:
- A company already created (see [Create Your First Company](./your-first-company.md))
- A way to pay for the AI: a Claude or ChatGPT subscription you can sign in with, or an API key from Anthropic (for Claude Code) or OpenAI (for Codex) — see the [Installation guide](./installation.md) for how to get one
- **For Claude Code:** [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installed on your Mac

---

1. **Open the Agents page and click "New Agent"**

   In the sidebar, click **Agents**. If this is your first agent, you'll see an empty list with a prompt to create one. Click **New Agent**.

   ![Saltmarsh Studio's empty Agents page, inviting you to create your first agent with a New Agent button](../../user-guides/screenshots/light/agents/agents-list-empty.png)

2. **Name your agent**

   A dialog titled **Meet your next agent** opens. The progress line at the top shows **1. Name** and **2. Adapter**; a third step, **3. Connect**, appears once you pick Claude Code or Codex.

   Type a name in **Agent name** (e.g. "CEO") and click **Choose adapter**. Paperclip saves the agent right away, paused, so you can close setup and pick it up later with **Finish setup** on the agent's page.

   ![The "Meet your next agent" dialog on step 1, Name, with an agent name typed in and the Choose adapter button](../../user-guides/screenshots/light/agents/new-agent-name-role.png)

   There's no role to pick. The first agent in a company is always the **CEO**, and Paperclip sets that for you. The CEO reports directly to the board — to you. Agents you hire later start with a general role and report to the CEO; you can change both afterwards. Pick a new manager with **Reports to:** in the agent's **Profile** panel (see [Changing an agent's manager](../org/org-structure.md#changing-an-agents-manager)), and edit `role` on the agent's **Advanced** page.

3. **Choose an adapter**

   An adapter tells Paperclip how to run your agent. The dialog now asks **Choose an adapter**, with one card per adapter. Pick **Claude Code** or **Codex** and click **Next**.

   ![Step 2 of the new agent dialog, "Choose an adapter", with a tile for each available adapter and the Configure agent button](../../user-guides/screenshots/light/agents/adapter-type-dropdown.png)

   <!-- tabs: Claude Code (Recommended), Codex -->

   <!-- tab: Claude Code (Recommended) -->

   **Claude Code** runs a Claude Code agent directly on your Mac. The agent can work with files in its workspace, run terminal commands, write and edit code, and call Claude on your behalf.

   This is the most capable and most commonly used adapter for Paperclip agents.

   **Prerequisites:** Claude Code must be installed on your Mac. If you haven't installed it, follow the [Claude Code installation guide](https://docs.anthropic.com/en/docs/claude-code) — it's a separate Anthropic product. Come back here once it's installed.

   <!-- tab: Codex -->

   **Codex** runs an OpenAI Codex agent directly on your Mac. Like Claude Code, it can work with files and run commands in its workspace — but it's powered by OpenAI's models rather than Anthropic's.

   **Prerequisites:** You'll need the OpenAI Codex CLI installed. Check the [OpenAI documentation](https://platform.openai.com) for installation instructions.

   <!-- /tabs -->

4. **Connect your model provider**

   The dialog moves on to **Connect Claude** (for Claude Code) or **Connect OpenAI** (for Codex). If you have no saved API key, you start on subscription sign-in: follow the prompts to sign in with your Claude or ChatGPT subscription. To use an API key instead, click **Use API key instead**, paste your key into **API key**, and click **Connect**. Paperclip saves the key as your own AI connection, so you can reuse it for your next agent.

   Once the connection works, Paperclip creates the agent and opens its **Harness / Runtime** page.

5. **Pick a model and test**

   On **Harness / Runtime**, choose the **Model** that powers this agent. For Claude Code, the default, `claude-opus-5-5` (Claude Opus 5.5), is a strong choice for strategic roles like the CEO; `claude-sonnet-5-5` (Claude Sonnet 5.5) is faster and cheaper for routine work. For Codex, Paperclip starts you on a default model. Some adapters also offer a **Thinking effort** setting — leave it on **Auto** if you're not sure.

   ![A Claude Code agent's Harness / Runtime page with the Harness, Model and Thinking effort fields, Permission mode, Environment override, the Test your agent card, and an Environment variables card below](../../user-guides/screenshots/light/agents/claude-local-config-filled.png)

   At the bottom, the **Test your agent** card checks that your runtime and model can respond. Click **Run test**. When it says **Connection successful**, you're good to go.

6. **Open your agent**

   While Paperclip prepares or verifies a new agent, a status line under its name says **Preparing agent** or **Verifying agent**, and work stays queued until it's done — see [Setup checks before a new agent starts work](../org/agents.md#setup-checks-before-a-new-agent-starts-work).

   ![Saltmarsh Studio's CEO on its Overview page before its first run: no activity or runs yet, $0.00 spent, and suggested tasks to start with](../../user-guides/screenshots/light/agents/agent-detail-idle.png)

   If you picked an adapter without a **Connect** step, the dialog sends you straight to **Harness / Runtime**. Configure the agent there, then click **Finish setup** in the **Finish agent setup** banner at the top.

7. **Decide on a heartbeat schedule**

   New agents start with their timed heartbeat switched off. They still wake when you give them work or choose **Run now** from the **⋯** actions menu on the agent's page — they just don't wake on a timer. You'll turn the timer on in the next guide, once you're ready to let the CEO start working.

   The setting lives in the agent's `runtimeConfig`, which you edit on the agent's **Advanced** page (under **Agent** in its side menu). Under `runtimeConfig` → `heartbeat`, set `enabled: true` and `intervalSec` to the number of seconds between heartbeats, then click **Save changes**. [Watching Agents Work](./watching-agents-work.md) walks through it step by step.

   > **Tip:** Don't set the interval too short early on. Every heartbeat costs money. For a CEO, once per hour (3600 seconds) is a good starting point. You can make it faster later once you understand your company's rhythm.

8. **Think about a budget**

   The setup flow doesn't set a spending cap. Once the agent has a budget policy, you manage it from **Audit → Budgets**; to create one, use the CLI or API (see [Agents: Budgets](../org/agents.md#budgets)). [Costs & budgets](../day-to-day/costs.md) explains how agent and company budgets work together.

   > **Warning:** The CEO is typically the most active agent — it runs on every heartbeat and does more complex reasoning than worker agents. Budget it slightly higher than you would a worker. $30–50 per month is a reasonable starting point for a CEO. You can always adjust this later.

   Remember: an agent budget is separate from the company budget. Both apply — if either limit is reached, the agent pauses.

9. **Test again if needed**

   You can re-run the check any time. Open the agent, go to **Harness / Runtime**, and scroll to the **Test your agent** card at the bottom. Click **Run test** (or **Test again** if you've tested before).

   Paperclip checks the runtime — for Claude Code, that Claude Code is installed and reachable and that your connection works — and waits for the model to respond.

   If the test succeeds, the card reads **Connection successful** and you're ready. If it fails, the card says **Couldn't connect** or **Connection needs attention**. Open **Test details** underneath to see the checks it ran:

   ![The Test your agent card reading Couldn't connect, with a Retry test button and the open Test details list underneath: three passed checks and a failed Cursor version probe](../../user-guides/screenshots/light/agents/test-environment-fail.png)

   See the troubleshooting section below.

---

## Troubleshooting

**"Test your agent" fails**

The two most common causes:
- The provider connection is wrong — double-check the API key you entered (no extra spaces) or sign in to your subscription again. On an existing agent, check the **Connection** field on **Harness / Runtime** (if the tab shows *Existing authentication — not managed by Connections*, choose **Choose a managed connection** first): pick another connection there, or choose **Connect an account…** to add your key or sign in again.
- Claude Code isn't installed, or isn't at the path Paperclip expects — confirm you can open Claude Code from your Mac independently of Paperclip.

**Agent shows "error" status after its first heartbeat**

On the agent's page, click **Runs** under **Audit** in the side menu. The agent's runs open right there on its page; click the most recent run. You'll see a full transcript of what happened. Error messages in the transcript will point to what went wrong.

**Budget immediately shows near 100%**

This usually means the model name is invalid and the API is returning error responses that still count against usage, or the bound API key doesn't have available credits. Verify the model name matches exactly what your AI provider supports, and check your API provider's billing page to confirm your account has credit.

---

Your CEO agent is configured. The next guide covers enabling its heartbeat and watching the first round of autonomous work unfold.

[Watching Agents Work →](./watching-agents-work.md)
