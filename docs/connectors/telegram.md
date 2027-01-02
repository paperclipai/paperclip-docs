---
paperclip_version: v2026.1221.0
seo_title: Telegram Connector
seo_description: Let people start Paperclip work by messaging a Telegram bot. BotFather setup, the public webhook requirement, agent routing, and fixing a silent bot.
---

# Telegram

People message your Telegram bot, and Paperclip starts work. Replies come back in the same Telegram conversation, and people can answer the agent's questions, check on the task, or stop a run without leaving Telegram.

One connection serves one bot and one agent.

> **Note:** Paperclip receives Telegram messages in one of two ways. If `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` (or, when that is unset, the instance's public URL) is an HTTPS address on port **443, 80, 88, or 8443**, Telegram delivers messages to Paperclip's webhook. Paperclip uses Telegram long-polling with no public URL, with a local address such as `http://localhost:3100`, or when `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` is unset and the instance's public URL isn't HTTPS on one of those ports.

## Before you connect

- **Telegram Bot** must be switched on for the instance. It's an experimental setting of its own, separate from **Chat connectors**, that an instance administrator turns on under experimental settings. Until an administrator sets it, it follows the **Chat connectors** setting saved for the instance.
- If an administrator sets `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL`, it must be HTTPS on one of Telegram's permitted ports. Without it, Paperclip uses the instance's public URL for webhooks when that qualifies, and long-polling when it doesn't.
- A Telegram account, to talk to BotFather.
- An active agent that will answer.

## Connect Telegram

Open **Plugins**, find **Telegram**, and select **Connect** (or **Add connection** if you already have one). Setup has five steps: **Choose agent**, **Create bot & connect**, **Bot avatar**, **Connect your Telegram account**, and **Try it**. When Paperclip has already given the bot its avatar, the **Bot avatar** step is left out. **Save & exit** keeps your progress, and **Continue setup** on the connection picks it up again.

### 1. Choose the agent

Pick an active agent and select **Continue**. The agent is permanent for this bot connection; to put a different agent on Telegram, create another Telegram connection.

### 2. Create the bot and connect it

1. Open [@BotFather](https://t.me/BotFather) in Telegram and send `/newbot`.
2. Enter the agent's name as the bot display name, and choose an available username ending in `bot`.
3. Copy the **HTTP API token** BotFather replies with. It looks like `123456789:ABCdef...`.
4. Paste it into **Bot token** and select **Connect bot**.

Not sure where the token is? The help icon next to **Bot token** reminds you: in @BotFather, run `/newbot` (or `/mybots` → **API Token**) and copy the token.

Paperclip checks the token's shape as you paste. If you paste a Slack token, the bot's @username, or a `t.me` link, it tells you so and **Connect bot** stays disabled.

Create a dedicated bot for this connection rather than reusing one that another tool already uses. Connecting takes over the bot's updates: Paperclip registers its own webhook, or, in long-polling mode, deletes the bot's existing webhook. On a first connection, messages already waiting for the bot are discarded.

> **Danger:** The bot token is a full credential for the bot. Never paste it into a chat, an issue, or a screenshot. If it leaks, use BotFather's `/revoke` to rotate it and reconnect.

In webhook mode, Paperclip registers the webhook with Telegram for you, using a generated secret so it can reject forged deliveries. There is no URL for you to paste into BotFather. Paperclip also sets the bot's command menu.

On a first connection, Paperclip also tries to upload the agent's Paperclip avatar as the bot's profile photo. When that works, setup skips the **Bot avatar** step. It can't when the agent uses a custom uploaded avatar, or when Telegram doesn't accept the upload; setup then shows the **Bot avatar** step so you can set it yourself.

This step tells you when Paperclip will use long-polling, or when it cannot use the configured URL. When Paperclip will poll, a note says it will connect over **Telegram long-polling**. When `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` is set to an HTTPS URL on a port Telegram does not permit, you see **Unsupported public webhook URL** and **Connect bot** stays disabled until an administrator changes or unsets it.

### 3. Set the bot's avatar (optional)

Give the bot the agent's Paperclip avatar so people recognise it in Telegram:

1. Select **Download avatar** to save the avatar as a 512 × 512 PNG.
2. Open @BotFather, send `/setuserpic`, and choose your bot.
3. Send the PNG as a photo (not as a file).

Select **Continue**, or **Skip for now**. You can do this later under **Bot avatar** in the connection's settings, where **Sync avatar to Telegram** uploads the avatar for you and **Synced to Telegram** shows once it has been.

### 4. Connect your Telegram account

This links your Telegram account to your Paperclip account, so your messages run with your Paperclip permissions. It does not start agent work.

1. Select **Open @your_bot in Telegram** and tap **Start**, or send `/connect` to the bot.
2. Back in Paperclip, your Telegram account appears in the list. Select **This is my Telegram account**. Only confirm an account that belongs to you.
3. When it shows **Linked to you**, select **Continue to message test**.

Reconnecting a bot that was already set up, and your own Telegram account isn't linked to it? Select **Skip for reconnect** to move on without linking. The next step then can't watch for your test message, and says so; you can still finish setup.

### 5. Try it

1. Open the bot in Telegram and send the suggested message, `Hi <agent name>, can you confirm you received this?` (**Copy message** copies it).
2. When Paperclip sees it, the step shows **Message received from your Telegram account. Your connection is working.**
3. Select **Finish setup**. You can finish at any time, before or after the test message.

Later, **Send me a test message** in the connection's settings has the bot send you a direct message: `Hi from <agent name> — your Telegram connection to Paperclip is working.` It needs direct messages allowed on the connection and your own Telegram account linked to it, and a connection sends at most five test messages a minute.

## How a conversation becomes work

| In Telegram | In Paperclip |
| --- | --- |
| Someone sends the bot a direct message | A task is created for the connected agent |
| In an enabled group, someone sends `/task@your_bot <request>` | A task is created for the connected agent |
| They keep replying | The conversation continues on the same task |
| The agent responds | The reply arrives in the Telegram conversation |

## Link people's Telegram accounts

Everyone who messages the bot and is an active member of the company can link their own Telegram account to their Paperclip account. They do it from Telegram:

- In a direct message, `/connect` (or tapping **Start** from the link `https://t.me/your_bot?start=connect`) gets a private confirmation link. They open it, sign in to Paperclip, and confirm. The link expires in 15 minutes and works once.
- In a group, the bot does not post that link. It asks them to open a direct message with the bot instead.
- If the account is already linked, the bot says so.
- If Paperclip has no public address to put in the link, the bot asks them to confirm in the Paperclip setup wizard instead.

To invite someone, open the connection's **Access** tab and select **Invite people**. **Copy invitation** copies ready-made instructions; **Copy link** copies just the `?start=connect` link. The **People** list on the same tab shows each account, and **Disconnect** removes a link.

## Commands

The bot's command menu lists `/connect`, `/task`, `/status`, `/stop`, `/new`, and `/close`. Paperclip also recognises `/start`.

| Command | What it does |
| --- | --- |
| `/connect` | Links your Telegram account to Paperclip (see above) |
| `/task <request>` | Starts or continues a task. In a group, address the bot: `/task@your_bot <request>` |
| `/status` | Shows the active task and its status, or says no task is active |
| `/stop` | Stops the agent's running and queued work on the active task |
| `/new` | Asks you to send your request to start a new task |
| `/close` | Closes the chat conversation; your next message starts a new task |
| `/start` | Explains how to start work and lists the commands |

`/stop` needs a linked account that can see the task. When work was stopped the bot replies `Stopped active work on <task>.`; when nothing was running it replies `No active run to stop on <task>.` A command Paperclip does not recognise gets the list of available commands.

## Use the bot in groups and forum topics

1. Add the bot to the group or forum.
2. In the connection's settings, enable the chat under **Allowed Chats & Groups**.
3. Start work with `/task@your_bot <request>`, or reply directly to one of the bot's messages to continue.

A group message that @mentions the bot (`@your_bot`) also counts as addressed to it, the same as `/task@your_bot`. The connection's settings tell you whether that works for your bot: with Group Privacy disabled, they say `@your_bot` mentions work directly in groups; otherwise they suggest `/task@your_bot`, a reply to a bot message, or disabling Group Privacy in @BotFather (or making the bot a group admin).

In a forum, each topic stays bound to one task. `/new` in a topic tells you to open a new forum topic for a new task, and after `/close` a later message in the topic continues the same task.

## When a file doesn't get through

If someone sends the bot only a file, with no text, and Paperclip can't import it, no agent work starts. The bot replies that Paperclip could not safely import the file and asks them to resend it as a supported file under the size limit it names, or to include text describing the request.

Files going the other way can fail too. When Telegram rejects a file the agent sends while the conversation is still open, the bot posts `Paperclip could not send an attachment. The file remains on its Paperclip task for an operator to retry.` instead. A long reply whose Markdown Paperclip can't split safely across Telegram messages goes out as an attachment; if Telegram rejects that too while the conversation is still open, the notice reads `Paperclip could not send the response attachment. The complete response remains on its Paperclip task for an operator to retry.` Either notice ends with an `Open task:` link when Paperclip has a task address to give.

## Answer the agent's questions

When the agent asks you something, the question arrives in Telegram as a message with buttons:

- For a single choice, tap the option.
- For a question that takes several answers, options show ☐ and ☑. Tap to toggle them, then tap **Submit answer**. Paperclip submits only the choices the card in Telegram showed as checked. If the card could not be updated, you see `Could not update the card in Telegram. Please try again.`
- With more than eight options, the card shows six at a time, with previous and next buttons that show the page number.
- For a typed answer, reply directly to the question message. If the answer does not fit the requested format, the bot tells you why and asks you to reply to the question message again.

Answering a question, by tapping a button or by typing, needs your Telegram account linked to Paperclip. If you type an answer in a direct message without a linked account, the bot asks you to link it with `/connect` first.

## Reply from Paperclip

A task that started in Telegram shows a **Connected to Telegram** banner on the task, with an **Open Telegram** link when Paperclip has a link to the conversation. To write to the Telegram conversation from Paperclip, select **Send to channel**, type your message under **Task update**, and select **Send to channel** again. It's posted in Telegram under your name, marked `(via Paperclip)`, and starts the agent. Your Telegram account must be linked to this connection for your message to go through.

## What the agent can do from Telegram

The connection also gives its agent a set of Telegram tools, along with a bundled `telegram` skill that explains them. Ask in plain language, such as "summarize what this group discussed today". The agent can:

- List the chats, groups, and forum topics where the bot is present, and look up a chat, a member, or a group's administrators.
- Read and search the Telegram messages Paperclip has received, and read their attachments. It reads only what reached Paperclip, not the chat's full history.
- Send and edit the bot's messages, react, upload a task attachment, and create a forum topic. It can also pin and unpin messages and delete the bot's own messages, but only after the action is approved in Paperclip.

The agent works for the person responsible for the task. That person must have linked their Telegram account to this connection and be an active company member who isn't a viewer. In a group, both the bot and that person must be members for the agent to read or post there. The agent posts only to chats enabled under **Allowed Chats & Groups**, or to that person's own direct message with the bot.

Once the agent has read from a private chat (a direct message, or a group without a public @username), it can post on that task only back to that chat, if it's the only private chat it has read, or to the person's direct message with the bot. A task that started in a group can't read a different private chat.

The same tools are available to the agent in its other Paperclip tasks and routines, using the Telegram bot assigned to that agent.

## Choose access

Two different controls apply here, on two different sides, and conflating them is the mistake worth avoiding.

**On Telegram's side there is no sender allowlist.** Anyone who can find the bot can message it. Do not treat the bot's username as a secret — treat it as public, and share it only with the people you intend to serve.

**On Paperclip's side there is a control.** The connection's **Access** tab has a **Guest access** section with an **Allow unlinked people** toggle:

| Setting | What happens when an unrecognized person messages the bot |
| --- | --- |
| **On** | They can start isolated tasks, and Paperclip refuses the request when isolation is unavailable. When Paperclip recorded who set up the connection, that person must still be an active company member who isn't a viewer. They cannot approve actions, spend, or manage access |
| **Off** (the default for a new Telegram connection) | They cannot start work at all. Only senders linked to a Paperclip person get through |

So "anyone can message the bot" is true, and "anyone can make an agent do arbitrary work" is not. Decide which of those two settings you want **before** you publish the username; the restrictions on a guest are real but they are not the same as refusing them.

In groups, Telegram's default privacy mode means a bot only receives messages that address it directly. Turning that off in BotFather would give the bot every group message; leave it alone unless you have decided you want that.

The answering agent is chosen when you create the connection and cannot be changed afterwards.

## Try it

1. Open your bot in Telegram and send `hello, can you confirm you are connected?`
2. Expect a reply in the conversation within a few moments.
3. Confirm a matching task appears in Paperclip, assigned to the connected agent.

Message the bot from your own account first. That checks that messages reach Paperclip, get routed to the agent, and create a task, without involving anyone else.

> **Note:** Procedure, not a recorded test result.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Telegram does not appear in **Plugins** | **Telegram Bot** is off for the instance | Ask an administrator to enable it |
| Setup shows **Unsupported public webhook URL** | `PAPERCLIP_CHAT_WEBHOOK_PUBLIC_URL` is not HTTPS on a permitted port | An administrator must set it to HTTPS on 443, 80, 88, or 8443, or unset it so Paperclip falls back to long-polling when the instance's public URL doesn't qualify |
| The bot exists and accepts messages but never replies | In webhook mode, Telegram cannot reach the instance; or another tool is using the same bot | Reconnect the connection. In webhook mode that registers Paperclip's webhook again; in long-polling mode it deletes the bot's webhook so Paperclip can poll |
| The bot worked and went silent | The token was revoked, or another tool is using the same bot | Rotate the token if needed and reconnect; use a dedicated bot |
| The bot ignores messages in a group | The chat is not enabled, or the message did not use `/task@your_bot` | Enable the chat under **Allowed Chats & Groups**, then start with `/task@your_bot <request>` or reply to one of the bot's messages |
| The wrong agent answers | The agent is fixed when the connection is created | Create another Telegram connection for the agent you want |

Limitations: one bot and one agent per connection. No sender allowlist. Connecting takes over the bot's updates, so don't share the bot with another integration.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/telegram/)
- [Discord](discord.md), [Slack](slack.md), [Microsoft Teams](microsoft-teams.md) — other conversation channels.
- [How connector access works](access-model.md)
- [Telegram bot tutorial](https://core.telegram.org/bots/tutorial)
