---
paperclip_version: v2026.1207.0
seo_title: Telegram Connector
seo_description: Let people start Paperclip work by messaging a Telegram bot. BotFather setup, the public webhook requirement, agent routing, and fixing a silent bot.
---

# Telegram

People message your Telegram bot, and Paperclip starts work. Replies come back in the same Telegram conversation.

One connection serves one bot and one agent.

> **Note:** Paperclip receives Telegram messages in one of two ways. If an administrator has set `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` to an HTTPS address on port **443, 80, 88, or 8443**, Telegram delivers messages to Paperclip's webhook. If neither that variable nor the instance's public URL is set, or the public URL is a local address such as `http://localhost:3100`, Paperclip uses Telegram long-polling instead, so a local instance works without a tunnel.

## Before you connect

- **Chat connectors** must be switched on for the instance. It is an experimental setting that an instance administrator turns on under experimental settings. It's on by default on Paperclip Cloud and off by default on self-hosted instances.
- Either no public URL at all or a local `http://localhost` address (Paperclip uses long-polling), or `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` (or, when that is unset, the instance's public URL) on HTTPS on one of Telegram's permitted ports.
- A Telegram account, to talk to BotFather.
- An active agent that will answer.

## Connect Telegram

Open **Plugins**, find **Telegram**, and select **Connect**. Setup has five steps: **Choose agent**, **Create bot & connect**, **Bot avatar**, **Connect your Telegram account**, and **Try it**. **Save & exit** keeps your progress, and **Continue setup** on the connection picks it up again.

### 1. Choose the agent

Pick an active agent and select **Continue**. The agent is permanent for this bot connection; to put a different agent on Telegram, create another Telegram connection.

### 2. Create the bot and connect it

1. Open [@BotFather](https://t.me/BotFather) in Telegram and send `/newbot`.
2. Enter the agent's name as the bot display name, and choose an available username ending in `bot`.
3. Copy the **HTTP API token** BotFather replies with. It looks like `123456789:ABCdef...`.
4. Paste it into **Bot token** and select **Connect bot**.

Paperclip checks the token's shape as you paste. If you paste a Slack token, the bot's @username, or a `t.me` link, it tells you so and **Connect bot** stays disabled.

Create a dedicated bot for this connection rather than reusing one that another tool already uses. Connecting takes over the bot's updates: Paperclip registers its own webhook, or, in long-polling mode, deletes the bot's existing webhook. On a first connection, messages already waiting for the bot are discarded.

> **Danger:** The bot token is a full credential for the bot. Never paste it into a chat, an issue, or a screenshot. If it leaks, use BotFather's `/revoke` to rotate it and reconnect.

In webhook mode, Paperclip registers the webhook with Telegram for you, using a generated secret so it can reject forged deliveries. There is no URL for you to paste into BotFather. Paperclip also sets the bot's command menu.

This step tells you when Paperclip will use long-polling, or when it cannot use the configured URL. With no public URL, a note says Paperclip will connect over **Telegram long-polling**. With a URL that is neither HTTPS on a permitted port nor a local `http://localhost` address, you see **Unsupported public webhook URL** and **Connect bot** stays disabled until an administrator fixes it.

### 3. Set the bot's avatar (optional)

Give the bot the agent's Paperclip avatar so people recognise it in Telegram:

1. Select **Download avatar** to save the avatar as a 512 × 512 PNG.
2. Open @BotFather, send `/setuserpic`, and choose your bot.
3. Send the PNG as a photo (not as a file).

Select **Continue**, or **Skip for now**. You can do this later under **Bot avatar** in the connection's settings.

### 4. Connect your Telegram account

This links your Telegram account to your Paperclip account, so your messages run with your Paperclip permissions. It does not start agent work.

1. Select **Open @your_bot in Telegram** and tap **Start**, or send `/connect` to the bot.
2. Back in Paperclip, your Telegram account appears in the list. Select **This is my Telegram account**. Only confirm an account that belongs to you.
3. When it shows **Linked to you**, select **Continue to message test**.

### 5. Try it

1. Open the bot in Telegram and send the suggested message, `Hi <agent name>, can you confirm you received this?` (**Copy message** copies it).
2. When Paperclip sees it, the step shows **Message received from your Telegram account. Your connection is working.**
3. Select **Finish setup**. You can finish at any time, before or after the test message.

## How a conversation becomes work

| In Telegram | In Paperclip |
| --- | --- |
| Someone sends the bot a direct message | A task is created for the connected agent |
| They keep replying | The conversation continues on the same task |
| The agent responds | The reply arrives in the Telegram conversation |

## Choose access

Two different controls apply here, on two different sides, and conflating them is the mistake worth avoiding.

**On Telegram's side there is no sender allowlist.** Anyone who can find the bot can message it. Do not treat the bot's username as a secret — treat it as public, and share it only with the people you intend to serve.

**On Paperclip's side there is a control.** The connection's **Access** tab has a **Guest access** section with an **Allow unlinked people** toggle:

| Setting | What happens when an unrecognized person messages the bot |
| --- | --- |
| **On** (the default) | They are a restricted guest. Their tasks run only with an isolated workspace and sandbox environment, and Paperclip refuses the request if that is unavailable. Guests cannot approve, hire, spend, manage access, or reassign agents |
| **Off** | They cannot start work at all. Only senders linked to a Paperclip person get through |

So "anyone can message the bot" is true, and "anyone can make an agent do arbitrary work" is not. Decide which of those two settings you want **before** you publish the username; the restrictions on a guest are real but they are not the same as refusing them.

In groups, Telegram's default privacy mode means a bot only receives messages that address it directly. Turning that off in BotFather would give the bot every group message; leave it alone unless you have decided you want that.

The connection's identity and agent settings work as for any connector; see [How connector access works](access-model.md). The answering agent is chosen when you create the connection and cannot be changed afterwards.

## Try it

1. Open your bot in Telegram and send `hello, can you confirm you are connected?`
2. Expect a reply in the conversation within a few moments.
3. Confirm a matching task appears in Paperclip, assigned to the connected agent.

Message the bot from your own account first. That exercises webhook delivery, routing, and task creation without involving anyone else.

> **Note:** Procedure, not a recorded test result.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Telegram does not appear in **Plugins** | **Chat connectors** is off for the instance | Ask an administrator to enable it |
| Setup shows **Unsupported public webhook URL** | The public URL Paperclip would give Telegram (`PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL`, or the instance's public URL when that is unset) is not HTTPS on a permitted port | An administrator must set `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` to HTTPS on 443, 80, 88, or 8443 |
| The bot exists and accepts messages but never replies | Telegram cannot reach the instance, or another system replaced the webhook | Reconnect the connection, which re-registers the webhook |
| The bot worked and went silent | The token was revoked, or another tool called `setWebhook` on the same bot | Rotate the token if needed and reconnect; use a dedicated bot |
| The bot ignores messages in a group | Telegram privacy mode delivers only messages addressing the bot | Address the bot directly, or reconsider whether a group is the right entry point |
| The wrong agent answers | The agent is fixed when the connection is created | Create another Telegram connection for the agent you want |

Limitations: one bot and one agent per connection. No sender allowlist. A Telegram bot has a single webhook, so the bot cannot be shared with another integration.

## Related guides

- [Discord](discord.md), [Slack](slack.md), [Microsoft Teams](microsoft-teams.md) — other conversation channels.
- [How connector access works](access-model.md)
- [Telegram bot tutorial](https://core.telegram.org/bots/tutorial)
