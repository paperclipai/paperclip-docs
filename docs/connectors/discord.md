---
paperclip_version: v2026.1221.0
seo_title: Discord Connector
seo_description: Let people start Paperclip work by mentioning an agent in Discord. Bot setup, required intent and permissions, routing, and fixing a silent bot.
---

# Discord

People mention your agent in a Discord channel, or message it directly, and Paperclip starts work. Each root mention opens a Discord thread, and the reply comes back in that thread.

One connection serves one Discord server and one agent.

## Before you connect

- **Chat connectors** must be switched on for the instance. It is an experimental setting that an instance administrator turns on under experimental settings. It's on by default on Paperclip Cloud and off by default on self-hosted instances. Without it, chat setup is hidden.
- **Manage Server** permission on the Discord server where the bot will live, so you can install it.
- A dedicated Discord application. Use a new one for this connector rather than reusing a bot that already does something else.
- The agent that will answer.

## Connect Discord

Start the Discord connection from **Plugins**. The **Connect Discord** wizard has five steps: **Choose agent**, **Create & install bot**, **Connect account**, **Allowed channels**, and **Try it**.

### 1. Choose the agent

Pick the agent that will answer and select **Continue**. The agent is fixed for this connection. To put a different agent in Discord, create another Discord connection.

### 2. Create and install the bot

At the [Discord developer portal](https://discord.com/developers/applications), create an application for the agent (the wizard suggests naming it after the agent). Then fill in the three fields:

- **Application ID**: copy it from **General Information**.
- **Bot token**: on the **Bot** tab, turn on **Message Content Intent** under Privileged Gateway Intents and save. Then select **Reset Token** and copy the token. Without the intent the bot can't read messages.
- **Server ID**: in Discord, turn on **Developer Mode** under **User Settings → Advanced**, right-click your server icon, and choose **Copy Server ID**.

The wizard checks each value as you paste it. It tells you when you've pasted the Public Key instead of the Application ID, the Public Key or OAuth2 Client Secret instead of the Bot token, or an invite or channel URL instead of the Server ID.

Once the Application ID is valid, **Install bot in this server** appears. It opens Discord's install page with the permissions the bot needs already filled in, and it's tied to your server when you've entered a valid Server ID:

**View Channels**, **Send Messages**, **Create Public Threads**, **Send Messages in Threads**, **Read Message History**, **Add Reactions**, **Embed Links**, and **Attach Files**.

Install the bot, then select **Connect bot**.

When you first connect the bot, Paperclip also tries to set the agent's avatar as the bot's avatar. You can redo this later from the connection's settings (see [Change settings after setup](#change-settings-after-setup)).

### 3. Connect your Discord account

Run `/paperclip connect` in any channel of your server, or in a direct message with the bot. This identifies you without starting agent work.

Back in the wizard, your Discord account appears. Select **This is my Discord account** to link it, then **Continue**. Only confirm an account that belongs to you. The bot's reply to `/paperclip connect` also carries a private link that does the same thing.

When you're reconnecting a bot that was already set up, or the connection allows unlinked people, you can select **Skip for now** instead.

### 4. Choose allowed channels

New channels start off. Turn on each server channel where people may mention the agent. The list shows the text channels Paperclip has confirmed the bot can use. If a channel is missing, grant the bot access to it in Discord, then select **Refresh channels**.

**Allow direct messages** on the same step lets linked people message the agent in Discord DMs. It's on for a new connection.

### 5. Try it

This step is optional. Mention the bot in an enabled channel, or send it a direct message. **Copy message** copies a starter message, `@your-bot you there?`. When your Discord account is linked and Paperclip sees the message, the step shows **Message received from your Discord account. Your connection is working.**

Select **Done** to finish. You can finish at any time, before or after the test message.

## How a conversation becomes work

| In Discord | In Paperclip |
| --- | --- |
| Someone mentions the bot in an enabled channel | A task is created for the connected agent, and Paperclip opens a thread on that message |
| Replies inside the thread | Continue the same task, without mentioning the bot again |
| A new root mention elsewhere | Starts a separate task and its own thread |
| Someone sends the bot a direct message | A task is created for the connected agent; later direct messages continue it until the conversation is closed or the task is done or cancelled |

The Paperclip task is authoritative. If a thread and the task ever disagree, the task is the record — useful to know when someone edits or deletes a Discord message mid-conversation.

## Commands

The bot registers one slash command, `/paperclip`, with these subcommands:

| Command | What it does |
| --- | --- |
| `/paperclip connect` | Links your Discord account to Paperclip |
| `/paperclip status` | Shows the current task and its status |
| `/paperclip stop` | Stops active work on the current task |
| `/paperclip new` | In a DM, asks you to send your request to start a new task. In a server channel, tells you to start a new thread by mentioning the agent in a new channel message |
| `/paperclip close` | Closes the chat conversation |

Use `status`, `stop`, and `close` inside a task's thread or in a DM. In a channel outside a thread, the bot points you to the task's thread instead.

On an active task, when `/paperclip stop` stopped something, the bot replies `Stopped active work on <task>.`; when nothing was running, it replies `No active run to stop on <task>.`

Until you finish setup, only `/paperclip connect` works.

## Link people's Discord accounts

Each person links their own account from Discord by running `/paperclip connect`. The bot answers with a private link that only they can see. They open it within 15 minutes and sign in to Paperclip to confirm. If their account is already linked, the bot says so.

To invite someone, open the connection's **Access** tab and select **Invite people**. **Copy invitation** copies ready-made instructions to share.

## Answer the agent's questions

When the agent asks you something with choices, the question arrives in Discord as a card, with buttons for a few options or a dropdown menu for longer lists and multi-answer questions. For a single choice, pick the option. For a question that takes several answers, pick them in the menu, then select the submit button. A question with 26 to 100 options is split into pages, with **← Previous** and **Next →** buttons.

## Choose access

Reach is decided in two places. In Discord, the bot can only see the channels its role can see on the one server you installed it on. In Paperclip, it only takes work in the channels you've turned on under **Allowed Channels**, and in direct messages while **Allow direct messages** is on.

Provider channel or repository access determines where a message can reach the integration; it does not by itself authorize agent work. Paperclip also checks the sender's linked identity and company membership. Linked users must be active non-viewer members. Unlinked senders depend on the connection's **Allow unlinked people** setting, which is off for a new Discord connection, and any sponsor requirements. Review these controls before inviting people to use the agent.

The connection's identity and **Any agent** / **Just agents I pick** settings work as for any connector; see [How connector access works](access-model.md). Note that the answering agent is set on the connection itself.

## Change settings after setup

The connection's **Settings** tab has:

- **Start a conversation in Discord**, with a **Channel starter** mention and the `/paperclip connect` command, each ready to copy.
- **Allowed Channels**, to turn channels on and off.
- **Allow direct messages**. People must also allow direct messages in their Privacy Settings for the shared Discord server.
- **Require at-mention in channels**, which is on for a new Discord connection. In channels, a message must @mention the bot to start a conversation. Replies in existing threads and direct messages never need an @mention.
- **Agent avatar**: **Sync avatar to Discord** sets the agent's current avatar on the bot again, and **Download 512×512 PNG** downloads it.

## What the agent can do in Discord

The connected agent can also get a set of Discord tools for this connection while it works on a task. With them it can:

- **Read:** list channels and threads, inspect a channel, list members, read message history, a thread, or a single message, inspect an attachment, and search recent messages across up to five channels or threads.
- **Act:** open a 1:1 DM with the person who asked, post or edit its messages, upload a task attachment, add or remove its reactions, and pin messages.

It can also delete its own messages and unpin messages, but only after the action is approved in Paperclip. For how approvals work, see [Set action permissions](action-permissions.md).

Pinning and unpinning need the **Manage Messages** permission, which the install link does not grant. Add it to the bot's role in Discord if you want the agent to pin.

### Check the bot's permissions

Open **Discord tools** on the connection's **Settings** tab to see which Discord permissions the bot has. Each permission shows **Granted**, **Missing**, **Optional**, or **Unverified**. The check runs against one channel, which the panel names; permission overwrites in other channels may differ. If the bot lacks permissions the tools need, you see **Update Discord bot permissions to unlock all channel tools** with the list to grant. You need permission to manage connections to see this list.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Discord does not appear in **Plugins** | **Chat connectors** is off for the instance | Ask an administrator to enable it |
| The bot shows online but never replies | The **Message Content** intent is not enabled | Enable it in the developer portal, then reconnect |
| The bot replies in some channels but not others | The channel isn't turned on under **Allowed Channels**, or the bot's role cannot see it or create threads there | Turn the channel on, or grant the listed permissions on the channel |
| A channel is missing from the channel list | The bot's role can't use that channel in Discord | Grant the bot access, then select **Refresh channels** |
| A mention creates no task | The mention was inside an existing thread rather than a root message, or the connection is unhealthy | Mention at channel level; check the connection's status |
| You can't continue past **Connect account** | Your Discord account isn't linked yet | Run `/paperclip connect` in Discord, then select **This is my Discord account** |
| The wrong agent answers | The answering agent is set on the connection | Create a new connection for the other agent |

Limitations: one server and one agent per connection. Private channels the bot's role cannot see are unreachable.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/discord/)
- [Slack](slack.md), [Microsoft Teams](microsoft-teams.md), [Telegram](telegram.md) — other conversation channels.
- [How connector access works](access-model.md)
- [Discord bot getting started](https://discord.com/developers/docs/quick-start/getting-started)
