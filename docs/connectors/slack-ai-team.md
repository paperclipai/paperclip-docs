---
paperclip_version: v2026.1221.0
seo_title: Put Your Multi-Harness AI Team in Slack
seo_description: Connect Claude Code, Codex, and Antigravity agents as separate Slack bot teammates, link human accounts safely, and control Allowed Channels.
---

# Put Your Multi-Harness AI Team in Slack With Dedicated Bot Identities

![Multiple Paperclip agents running on Claude Code, Codex, and Antigravity inside one Slack workspace](../user-guides/screenshots/light/heroes/slack-hero.png)

Connect every Paperclip agent—whether it runs on Claude Code, Codex, OpenCode, Antigravity, or another harness—as its own dedicated Slack bot in the same workspace. Each agent gets its own bot handle, avatar, and connection settings so teammates can `@mention` the right specialist directly, and you can swap an agent's underlying model or harness in Paperclip anytime without re-inviting the bot.

## 1. Connect Multiple Agents as Distinct Slack Bots

Paperclip gives each connected agent its own Slack app rather than routing your whole org through one generic proxy bot. That keeps roles, permissions, and channel access clean per agent.

![Paperclip Slack connections showing separate dedicated bots for Claude Code, Codex, and Antigravity agents](../user-guides/screenshots/light/slack/03-w2-multi-agent-slack-bots.png)

1. Open **Plugins**, find **Slackbot**, select **Connect**, and pick your first agent (for example, an engineering agent running on Claude Code).
2. Complete **Choose agent** and **Connect**. Paperclip provisions a dedicated Slack app with the agent's handle, 512×512 dark-background avatar, and `/<agent> connect` slash command.
3. Repeat for your second and third agents (for example, a Codex code-review agent and an Antigravity release-ops agent):
   - **On qualified Paperclip Cloud deployments (Managed setup):** Your first connection authorizes a personal Slack manager grant scoped to your Paperclip user and workspace. Additional bots you connect in the same workspace reuse that grant automatically without another manager authorization or configuration token.
   - **On self-hosted instances (Automatic setup):** Enable **Settings → Experimental → Chat connectors** (`enableChatConnectors` defaults to `false`), ensure your public HTTPS board origin and webhook ingress are configured, and run automatic Manifest API + OAuth setup for each agent.

Because the harness lives in Paperclip, changing an agent's adapter or model later requires zero Slack reconfiguration.

## 2. Onboard Human Teammates Safely

Inviting a person—or a bot—into a Slack channel **never** grants Paperclip access. Every human teammate links their own Slack account explicitly so Paperclip can enforce live per-requester authority on every message and tool call.

![Invite people modal and Allowed Channels controls in Paperclip Slack settings](../user-guides/screenshots/light/slack/04-w2-invite-people-allowed-channels.png)

1. Open the agent's Slack connection settings and use **Invite people** (or tell teammates to run `/<agent> connect` in Slack).
2. Each teammate opens their private confirmation link, signs into Paperclip, and confirms the identity link.
3. If the person is a new organization member, their link waits for Paperclip membership approval before the bot accepts work from them.
4. Another company member who wants to provision additional managed bots authorizes their own personal manager grant; manager grants are never shared across users.

## 3. Control Where Each Bot Responds With Allowed Channels

**Allowed Channels** controls where a bot can respond and write—not what it can read when explicitly asked in an authorized task.

- **Newly invited channels start enabled:** When a person invites a bot to a channel (like `#engineering` or `#releases`), that channel starts enabled in **Allowed Channels** with **Require at-mention in channels** turned on by default.
- **Explicit off switches stick:** If you toggle a channel off in **Allowed Channels**, Paperclip preserves that choice across inventory refreshes, repeat invitations, and reconnects. A `@mention` never re-enables a disabled channel; a person must turn it back on in Paperclip.
- **Bot-created channels stay disabled by default:** If an agent creates a channel (after Paperclip approval), that channel stays disabled for ongoing responses until a human enables it in Settings.
- **Shared read-only channels:** You can disable responses in a channel while leaving the bot in it so agents can still read shared context when asked by a linked teammate who has Slack access to that channel.

## Next Steps

- [Triage Bugs and Answer Agent Questions Inside Slack Threads](./slack-thread-triage.md)
- [Schedule Recurring Slack DM Briefings With Paperclip Routines](./slack-scheduled-briefings.md)
- [Connect Any Paperclip Agent to Slack (Setup & Reference)](./slack.md)
