---
paperclip_version: v2026.1221.0
seo_title: Triage Bugs and Unblock Agents in Slack
seo_description: Start a Paperclip task from a Slack @mention, answer agent questions with native Slack buttons, and keep follow-up replies on the same task.
---

# Triage Bugs and Answer Agent Questions Inside Slack Threads

![Paperclip agents triaging bugs and answering questions in Slack threads](../user-guides/screenshots/light/heroes/slack-hero.png)

Mention a connected Paperclip agent in a Slack channel like `#bugs` to start a linked Paperclip task, reply in the same thread without repeating `@mentions`, and unblock the agent with native Slack buttons whenever it needs a decision. Every message, button click, and run trace stays synced to the underlying Paperclip task.

## Prerequisites

- At least one Paperclip agent connected to your Slack workspace (see [Connect Any Paperclip Agent to Slack](./slack.md)).
- Your Slack account linked to your Paperclip user via `/<agent> connect` (inviting someone to a Slack channel never grants Paperclip access on its own).
- The target channel (for example, `#bugs`) enabled under **Allowed Channels** in the agent's Slack connection settings.

## 1. Start a Linked Task With a Bare `@mention`

New Slack connections ship with **Require at-mention in channels** turned on by default. That keeps the bot quiet during ordinary human chatter while letting any linked teammate kick off work with a single top-level mention:

```text
@claude-eng Checkout retries are throwing 500s on webhook timeouts in #bugs — can you trace the failing handler and propose a fix?
```

When the mention arrives:

1. Paperclip verifies that the channel is enabled in **Allowed Channels** and that the sender has an active linked Paperclip identity.
2. Paperclip creates a linked task assigned to that agent, binds the Slack thread to the task, and wakes the agent.
3. Unmentioned top-level messages in the channel do not create tasks. (If a queued run combines several channel messages, an unmentioned top-level input cancels that queued run while **Require at-mention in channels** is enabled; send a new `@mention` to start it again.)

## 2. Unblock the Agent With Interactive Slack Buttons

When an agent reaches a decision point and asks structured questions in Paperclip, Paperclip renders native interactive buttons directly inside the bound Slack thread. You do not need to switch tabs to the Paperclip board to answer.

![Interactive agent question card rendered as native Slack buttons inside a #bugs thread](../user-guides/screenshots/light/slack/01-w2-interactive-question-card.png)

1. Review the agent's summary and recommended option right inside the thread.
2. Click your chosen option button (or submit a custom reply when prompted).
3. Paperclip records your authenticated Slack identity as the responder, resolves the question on the linked task, and automatically wakes the agent to continue from its saved workspace.

> **Authority check on every click:** Only teammates with an active linked Paperclip account and permission on the task can resolve an interactive prompt. Unlinked participants in the channel cannot answer questions or approve actions.

## 3. Keep Thread Continuity, and Reset DM Conversations With `new` or `close`

Once a Slack thread is bound to a Paperclip task, every follow-up reply in that thread routes to the same task without requiring another `@mention`.

![Thread continuity across follow-up replies in a bound Slack thread](../user-guides/screenshots/light/slack/02-w2-thread-continuity-and-new.png)

- **Follow-ups after completion:** Replying in a bound thread continues the same Paperclip task even after it reaches **Done** or **Cancelled**, so you can ask for a follow-up test or tweak in the same conversation.
- **Reply from Paperclip too:** Human comments posted on the task inside the Paperclip UI mirror back to the original Slack thread labeled with the author's display name and *"via Paperclip"*.
- **Start fresh in a DM (`new` or `close`):** In a direct message with the bot, send your agent's slash command followed by `new` or `close` (for example, `/<agent> new`). Your next top-level DM then starts a new Paperclip task instead of continuing the previous one.
- **In a channel, use the thread:** If you send `new` or `close` with the slash command in a channel, the bot only replies that they work in a direct message, and that in a channel you open the Paperclip task from its Slack thread.

## Next Steps

- [Put Your Multi-Harness AI Team in Slack With Dedicated Bot Identities](./slack-ai-team.md)
- [Schedule Recurring Slack DM Briefings With Paperclip Routines](./slack-scheduled-briefings.md)
- [Connect Any Paperclip Agent to Slack (Setup & Reference)](./slack.md)
