---
seo_title: Create Your First Company
seo_description: A company holds your goal, your agents, your task board, and your budget. Set one up before hiring, and learn when running more than one makes sense.
paperclip_version: v2026.1221.0
---

# Create Your First Company

A Company in Paperclip is the container for everything: your goal, your team of agents, all the tasks they work through, and the budget that keeps spending under control. Before any agents can do anything, they need a company to work inside.

Think of it like setting up a new startup. You open a workspace, write down what you're trying to build, decide how much runway you're working with, and then you can start hiring. Creating a company in Paperclip is that first step.

This guide walks you through creating a company from scratch. Naming it takes under a minute.

---

## Before you start

Make sure Paperclip is installed and running. If you haven't done that yet, start with the [Installation guide](./installation.md).

---

1. **Open the setup wizard**

   When you first open Paperclip, it drops you straight into the setup wizard. If you're adding another one later, open the organization switcher at the top of the sidebar and choose **Create organization**.

   ![The sidebar organization switcher open, listing the Saltmarsh Studio and Larkspoon organizations, with Create organization below them](../../user-guides/screenshots/light/onboarding/sidebar-new-company-button.png)

   > **Heads up:** In the app, a company is now labelled an **organization** — same container, newer name. This guide says "company" to match the rest of the docs; the buttons you click say "organization".

   The wizard is a single card that walks you through three quick screens — naming your organization, hiring your first agent, and connecting a model — followed by a review screen. Dots at the top of the card show which of the four you're on. A brand pill sits at the top of the card, dormant while you set things up and coming to life once you reach the review screen.

2. **Name your organization**

   The first screen asks **"What is the name of your organization?"** Type a name and that's all it needs — no goal, no mission, nothing else to fill in.

   ![The setup wizard's first screen, the first of four progress dots, asking "What is the name of your organization?" with a Name field and a Continue button](../../user-guides/screenshots/light/onboarding/new-company-modal-empty.png)

   This is just a label for your own reference — it doesn't affect how agents work. Pick something that describes the purpose of this particular AI company.

   Examples:
   - "Content Marketing Agency"
   - "Software MVP"
   - "Customer Support Automation"

   You can rename it later from settings, so don't overthink it.

3. **Click Continue**

   Click **Continue**. Paperclip creates the organization and takes you straight to the next screen — hiring your first agent, which the [next guide](./your-first-agent.md) covers in full.

   Your company now exists, with no goal and no team yet. That's exactly where you should be.

### Connecting a model in the wizard

After **Create your first agent**, the wizard's next screen is **Connect a model**. Pick a **Model source** tile, then sign in with your subscription or click **Use API key instead** to paste a key.

First-run setup keeps the choice short: it offers **Claude**, **OpenAI** (Codex) and **Grok** tiles, leaving out any an administrator has turned off, plus an **Antigravity** tile when this instance can run Google Antigravity through Paperclip Runner. Want GitHub Copilot or another provider? Finish setup with one of these, then add more agents from the **Agents** page. If none of these tiles is available, the wizard says *"Claude, Codex, Grok, and Antigravity are unavailable on this instance."* Ask an administrator to enable one, or exit setup and choose **New Agent** on the **Agents** page.

Signing in with a subscription happens on the card. Click **Sign in** to open the provider in a new tab. The button then reads **Waiting for code…** for Claude or **Waiting…** for OpenAI, so you can't open a second sign-in by accident. With Claude, copy the authorization code you get back and paste it into the field on the card. Pasting submits it for you; if you type the code instead, press Enter. With OpenAI, enter the code the card shows in the sign-in window. If a sign-in fails or expires, the card says so, adds *Your setup is saved.*, and offers **Retry sign in**.

Some environments can't run a browser sign-in. If yours can't and you don't already have a subscription account connected, the card says *"This environment does not support browser sign-in. Go back to use an API key or choose another model."* and setup won't continue from this screen until you do one of those.

Already run your own model gateway? When you pick **Claude** or **OpenAI** and switch to an API key, open **Advanced** below the key card and click **Use a custom gateway**. It opens **Custom gateway connection**, the same form you'd use from **Plugins**, with the **API format** already set to match — **Anthropic Messages · Claude** for Claude, **OpenAI Responses · Codex** for OpenAI. Fill in your gateway's details and click **Save connection**.

Back on the card, choose a model for your saved connection; you can't click **Connect** until you've picked one. **Connect** then tests the gateway with your agent and finishes setup. Changed your mind? **Use a different API key** takes you back to the plain key field. See [Custom model providers](../../connectors/custom-model-providers.md) for the gateway fields and how to pick the right format.

> **On Paperclip Cloud:** if the wizard can't finish connecting your agent, it says *"Paperclip couldn't finish connecting this agent. Try connecting again."* rather than showing troubleshooting commands. If your environment has an older Claude Code, Paperclip prepares a compatible version for you before the test, so there's nothing to upgrade by hand.

The connection test has a two-minute limit. If it runs out, the wizard says *"The connection test took too long. Try connecting again."* Your saved account stays available for the retry, and if you refresh the page, the wizard picks up your unfinished setup.

Want a different account after you've reached the review screen? Go **Back** to **Connect** and change it. Paperclip checks and saves the new choice on the agent you already have, so you don't end up with a second agent. If the check fails, you stay on **Connect**. One switch isn't possible: an agent already using a connected account can't move to a saved secret. The wizard asks you to choose a connected API account or enter a new key.

### Your first chat

The review screen announces that your agent is ready to work. Click **Get started**, and the wizard opens your [chat](../../experimental/agent-chat.md) with the new agent. It doesn't create a task or a project for you: no work starts until you've agreed what it is.

Once the chat is on screen, your agent welcomes you and a card asks *What would you like to do first?* Pick **Interview me about my goals** (marked **Recommended**), **Tell me what Paperclip can do**, or **Help me accomplish a task** (choosing it opens a box to describe the task), then click **Continue**. The agent doesn't start working until you answer the card or write to it. It already knows your organization's name and any company goals, so you don't have to repeat them. If the welcome can't start, the chat says so and offers **Retry welcome**.

![Saltmarsh Studio's chat with its CEO agent right after setup: the welcome message and the "Choose a starting point" card asking What would you like to do first?, with three options and Cancel and Continue buttons](../../user-guides/screenshots/light/chat/onboarding-welcome.png)

From there, talk it through however suits you:

- **Ask to be interviewed.** The agent offers this, but only starts an interview when you ask. It asks focused questions about your goal, the background, any constraints, and what "done" looks like.
- **Just describe it.** In an ordinary conversation, the agent asks only what it needs to understand the outcome and how you'll know it's finished.

When the goal and the finish line are clear, the agent suggests a task for you to accept. Accepting it creates the task; until then, nothing has been created. If you'd rather skip the suggestion, ask the agent to create the task outright and it will, once any open questions about the scope are answered. Hiring rules and budgets still apply either way, and the chat stays open afterwards for whatever comes next.

Your chat doesn't use up a task number, so the first task you accept is number 1 in your company, such as `ABC-1` with your company's own prefix.

On desktop, optional in-app announcements sit in the sidebar above your account menu, so they never cover the work you're reading.

---

## Set your goal after creating the company

Creating a company no longer asks for a goal up front — you add it afterwards from the **Goals** section, and you can revise it any time.

The goal is the north star that every agent in your company can see. Every task the CEO creates, every strategy it proposes, every decision it makes — it all flows from this goal.

A good goal has two things: **a specific outcome** and **a measurable target**. Vague goals give agents nothing concrete to anchor their work to.

| Instead of… | Write… |
|-------------|--------|
| "Grow the business" | "Reach $10,000/month in recurring revenue by Q3" |
| "Do content marketing" | "Publish 4 high-quality blog posts per week and grow organic traffic to 10,000 monthly visitors by June" |
| "Build an app" | "Ship a working MVP with user authentication, a core feature, and a landing page by May 1st" |

> **Tip:** Include a metric and a timeframe. "Build the #1 AI note-taking app at $1M ARR within 6 months" is a goal an agent can reason about. "Improve the product" is not.

If your priorities change, revise the goal in the **Goals** section and the CEO will factor it into its next strategy cycle.

---

## A note on multiple companies

You can create as many companies as you want in Paperclip. Each is entirely self-contained — separate agents, tasks, goals, and budgets. This is useful if you want to run different AI-powered initiatives in parallel: a development company and a marketing company, for example, with separate teams and budgets for each.

Switch between them using the **organization switcher** in the sidebar.

---

Your company is ready. The next step is hiring your first agent — the one who will read your goal, propose a plan, and start making things happen.

[Hire Your First Agent →](./your-first-agent.md)
