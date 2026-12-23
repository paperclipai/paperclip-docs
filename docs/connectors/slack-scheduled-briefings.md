---
paperclip_version: v2026.1221.0
seo_title: Schedule Slack DM Briefings With Routines
seo_description: Use ordinary Paperclip Routines with slack_open_dm and slack_post_message to send daily or weekly agent briefings to your Slack DM.
---

# Schedule Recurring Slack DM Briefings With Paperclip Routines

![Scheduled Paperclip Routine delivering a morning agent briefing to a Slack DM](../user-guides/screenshots/light/heroes/slack-hero.png)

Send daily standups, PR queues, or release health summaries straight to your Slack DM by pairing an ordinary Paperclip Routine with a Slack-connected agent. There is no separate Slack scheduler or webhook cron to maintain: the Routine runs on Paperclip's schedule, rechecks your live Slack link and permissions at run time, and sends the briefing explicitly through `slack_open_dm` and `slack_post_message`.

## Prerequisites

- A Paperclip agent with an active Slack connection.
- Your Paperclip user linked to your Slack account on that bot's workspace (via `/<agent> connect`).
- The `im:write` bot token scope enabled on the Slack app. New manifests include `im:write` automatically; if you connected an older app without it, add `im:write` under **OAuth & Permissions → Bot Token Scopes** in Slack and reinstall the app.

## 1. Create a Routine Assigned to Your Slack-Connected Agent

Ordinary Paperclip tasks and routines receive only the active Slack connections assigned to that agent, and they run under the Routine's persisted **responsible user**—never borrowing the connection owner's identity or an earlier Slack sender.

![Creating a recurring weekday morning Paperclip Routine assigned to a Slack-connected agent](../user-guides/screenshots/light/slack/05-w2-routine-cron-schedule.png)

1. Open **Routines** in Paperclip and click **New routine**.
2. Assign the Routine to your Slack-connected agent (for example, `@antigravity-ops` or `@claude-eng`).
3. Confirm **Default responsible user** is set to you (or the linked teammate who should receive the DM).
4. Set your schedule (for example, `0 9 * * 1-5` for 9:00 AM Monday–Friday in your chosen timezone).

## 2. Instruct the Agent to Open Your DM and Send Explicitly

Paperclip Routines do **not** automatically broadcast ordinary task completions to Slack. Tell the agent in the Routine instructions to open your DM with `slack_open_dm` and deliver the briefing with `slack_post_message`:

```markdown
Every weekday at 9:00 AM America/Chicago:
1. Check open critical issues, failing CI runs, and PRs waiting on review.
2. Call `slack_open_dm` to resolve the responsible user's DM channel with this bot.
3. Call `slack_post_message` with a concise Markdown summary (3-5 bullets with links) and a fresh UUID `idempotencyKey`.
4. Confirm in your final task summary whether Slack delivery was confirmed.
```

What Paperclip enforces automatically when the Routine fires:

- **No guessed user or DM IDs:** `slack_open_dm` resolves the bot's DM with the current task's linked responsible user directly on the server. Other people's bot DMs remain inaccessible.
- **Fresh authority check on every run:** Paperclip rechecks your linked Slack identity, channel rules, and permissions when the Routine executes. If your link was revoked or the connection was paused, the send fails closed.
- **Durable delivery receipts:** Every `slack_post_message` call requires a UUID `idempotencyKey` and returns a durable delivery receipt (`slack_delivery`). If a transport outcome is uncertain, the agent inspects the receipt instead of blindly sending a duplicate DM.

## 3. Verify Delivery in Slack and Paperclip

When the Routine runs, the briefing lands directly in your bot DM in Slack while the full execution log, tool calls, and delivery receipt stay recorded on the Paperclip task.

![Morning agent briefing delivered directly to the responsible user's Slack DM](../user-guides/screenshots/light/slack/06-w2-scheduled-dm-briefing.png)

> **Want to send to a team channel instead of a DM?** Specify the target channel in the Routine instructions (the bot must belong to the channel, the channel must be enabled in **Allowed Channels**, and the Routine's responsible user must have access to that channel). Keep private-channel research fenced to its source channel or your DM.

## Next Steps

- [Triage Bugs and Answer Agent Questions Inside Slack Threads](./slack-thread-triage.md)
- [Put Your Multi-Harness AI Team in Slack With Dedicated Bot Identities](./slack-ai-team.md)
- [Connect Any Paperclip Agent to Slack (Setup & Reference)](./slack.md)
