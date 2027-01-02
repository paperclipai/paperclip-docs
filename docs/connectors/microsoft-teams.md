---
paperclip_version: v2026.1221.0
seo_title: Microsoft Teams Connector
seo_description: Let people start Paperclip work from Microsoft Teams. Entra app and Azure Bot setup, tenant admin approval, what the RSC grants expose, and troubleshooting.
---

# Microsoft Teams

People message your agent in Microsoft Teams — in a personal chat, a team channel, or a group chat — and Paperclip starts work.

This is the most involved channel to set up. It needs an Entra application, a single-tenant Azure Bot, a Teams app package, and tenant administrator approval. Budget real time for it, and read the access note below before you install.

> **Warning:** A personal or free Teams account at `teams.live.com` cannot complete this setup. You need a Microsoft 365 work or school organization where you can register an Entra application.

## Before you connect

- **Microsoft Teams Bot** must be switched on for the instance. It is an experimental setting of its own, separate from **Chat connectors**, that an instance administrator turns on under experimental settings. It's off by default, on Paperclip Cloud and on self-hosted instances.
- A Microsoft 365 work or school tenant, and permission to register an Entra application in it.
- A tenant administrator who can grant the application's permissions and allow the Teams app to be installed. If that is not you, involve them before starting — the setup cannot be finished without them.
- **Your Paperclip instance must be reachable from the internet over HTTPS.** Azure delivers every message by calling a Paperclip URL, so an instance with no public base URL configured cannot receive anything. If Paperclip shows no messaging endpoint in step 2, this is why — ask an administrator to configure the instance's public address.
- The agent that will answer.

> **Warning:** This release supports Microsoft 365 commercial cloud tenants only. GCC, GCC High, DoD, and Microsoft 365 operated by 21Vianet are not supported.

## What the installation can read

This matters more here than on the other channels, so decide it before you install.

The Teams app uses three resource-specific consent permissions: **ChannelMessage.Read.Group**, **ChatMessage.Read.Chat**, and **ChannelSettings.Read.Group**, which reads the installed team's channel details.

Tell the people in a team what the app can see before you install it there, and install it only where that is acceptable. A personal chat with the bot exposes only that chat.

## Connect Microsoft Teams

Four portals are involved and the order matters: Paperclip generates the messaging endpoint that Azure needs, so **start in Paperclip** rather than finishing there. The same Application ID is reused in three places.

### 1. Register the Entra application

In the **Microsoft Entra admin center** → **App registrations**, select **New registration** and choose **Accounts in this organizational directory only (Single tenant)**. Register it, then copy:

- **Application (client) ID**
- **Directory (tenant) ID**

Then under **Certificates & secrets** → **Client secrets**, select **New client secret** and copy its **Value** — not its Secret ID. Entra shows the value once.

### 2. Open the setup in Paperclip and copy the messaging endpoint

1. Open **Plugins**, select **Microsoft Teams**, then select **Connect**.
2. On the **Access** step, choose the identity and which agents may use the connection.
3. The setup screen shows a **Paperclip messaging endpoint**. Copy it — Azure needs it in the next step. Leave this screen open; you will come back to it to finish.

### 3. Create the Azure Bot, point it at Paperclip, and add the Teams channel

In **Azure** → **Create Azure Bot**:

1. Set **Microsoft App ID** type to **Single Tenant** and **Creation type** to **Use existing app registration**, then enter the Application ID and Tenant ID from step 1.
2. After creation, open **Settings** → **Configuration** and paste the Paperclip **Messaging endpoint** from step 2.
3. Open **Settings** → **Channels** and enable **Microsoft Teams**.

> **Warning:** Both of those last two are required. Creating the bot is not enough — without the messaging endpoint Azure has nowhere to deliver messages, and without the Teams channel Teams will not route to the bot at all. A setup that skips either looks complete and silently receives nothing.

### 4. Build the Teams app package

In the [Teams Developer Portal](https://dev.teams.microsoft.com/apps) → **Apps**, select **New app**:

1. Under **Configure** → **App features** → **Bot**, add an existing bot using the **same Application ID**, and enable the **Personal**, **Team**, and **Group chat** scopes plus file support.
2. Under **Configure** → **Permissions**, add the two resource-specific consent **Application** permissions. Paperclip shows the exact manifest block to use — enter your Client ID on the Paperclip setup screen first, then use **Copy manifest settings**.
3. Complete the required app details and icons, explain in them that the app can receive every message in an installed team or group chat, then download the app package.

> **Note:** These resource-specific consent permissions bind to the Entra app through the Teams manifest. They are *not* Microsoft Graph permissions, and you will not find them in Entra's API permissions list.

### 5. Install it where mentions should work

In **Teams** → **Apps** → **Manage your apps**, select **Upload an app** → **Upload a custom app**, choose the downloaded package, and install it in each intended personal chat, group chat, or team.

One team installation covers that team's standard channels. If upload is unavailable, a Teams administrator must enable or approve custom apps.

### 6. Finish in Paperclip

Return to the setup screen and paste the **Application / Client ID**, **Directory / Tenant ID**, and **Client secret value**. Choose the agent that will answer, and finish.

Microsoft's own walkthrough is [Create a bot for Teams](https://learn.microsoft.com/en-us/microsoftteams/platform/bots/how-to/create-a-bot-for-teams).

## How a conversation becomes work

| In Teams | In Paperclip |
| --- | --- |
| Someone messages the bot in a personal chat | A task is created for the connected agent |
| A supported message reaches the bot in an installed team channel or group chat | Paperclip applies its trigger and sender-authorization checks before starting agent work |
| The conversation continues | Replies continue the same task |

When a message starts a task, Paperclip takes the bot's @mention out of the text it uses for the task title, also when the bot's name is several words long.

## What the agent can do in Teams

The connected agent also gets a set of Microsoft Teams tools it can use while it works. Ask in plain language, such as "summarize this channel thread and send me the decisions". The agent can:

- **Look around:** list the channels and group chats it can reach, inspect a conversation, list its members, and look up a member.
- **Read:** page through a conversation's history, read a channel thread and its replies, read one message, get a message's link, inspect an attachment's details, and search message history across up to five channels or group chats at once. Search covers a bounded stretch of history, so its results are never exhaustive.
- **Act:** open a 1:1 chat with the person who asked, post a message or a thread reply, edit its own messages, and send a task attachment to that person's 1:1 chat. It can also delete its own messages, but only after the deletion is approved in Paperclip.

You don't switch these on separately. Paperclip sets them up for the agent assigned to the connection, and they show up in its runs once that agent works on a task that qualifies:

- The task is assigned to that agent, on an active Teams connection.
- The person responsible for the task has linked their Microsoft Teams account to this connection.
- That person is an active member of the company and not a viewer.

The agent works on behalf of that person. It can only reach conversations where both the bot and that person are members, and it can't read anyone else's 1:1 chat with the bot. It can't edit or delete messages it didn't post. To change which actions need approval, see [Set action permissions](action-permissions.md).

### What stays where it came from

Group chats, 1:1 chats, and private or shared channels count as private sources. Once the agent has read one on a task, Paperclip only lets it deliver to that same conversation or to a 1:1 chat with the person who asked. A post anywhere else fails with `teams_private_research_boundary`. If the work started in a channel or group chat and the agent tries to read a different private conversation, that fails too; ask for that kind of research in a 1:1 chat with the bot.

A few more limits:

- A 1:1 chat's history comes from the messages Paperclip has received in that chat, not from Teams.
- For SharePoint and OneDrive files in channels and group chats, the agent sees the file's details only, not its contents.
- File uploads only go to the 1:1 chat with the person who asked, as a Teams file-consent card. The file must be an attachment on the task, no larger than 10 MB, or the instance's attachment limit if that's lower.
- Posting needs the destination to be open to the bot on this connection: direct messages allowed, group chats enabled, or the channel enabled under **Allowed Channels**.

### Check the bot's permissions

Open **Teams tools** on the connection's **Settings** tab to see which Teams permissions the bot has. A permission shows **Granted**, **On install** when Paperclip couldn't confirm it, or, for **ChannelMessage.Read.Group** and **ChatMessage.Read.Chat**, **Update app** when the installation Paperclip tested is missing it. You need permission to manage connections to see this list.

If the team or group chat installation Paperclip tests is missing a permission the history and search tools need, you see **Update the Teams app package to unlock history and search tools** with the missing permissions. Messaging still works. Download the latest Teams app package and update or re-upload it in Microsoft Teams.

## Choose access

Reach is decided by where the app is installed, in Teams, not in Paperclip. There is no team or channel picker on the connection.

One team installation covers that team's **standard** channels. **Private and shared channels need their own installation and are not supported in this release** — an agent will not see messages in them, so do not plan work around a private channel.

External installation is not the whole permission boundary. Paperclip also checks the sender's linked identity and membership, or the configured policy for unlinked people. Review these settings and the answering agent on the connection before inviting users. See [How connector access works](access-model.md).

## Try it

Start in a personal chat, which exposes the least:

1. In Teams, open a personal chat with the app and send `hello, can you confirm you are connected?`
2. Expect a reply in that chat within a few moments.
3. Confirm a matching task appears in Paperclip, assigned to the connected agent.

Only after that works, install into a team — and tell its members what the app can read first.

> **Note:** Procedure, not a recorded test result.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| **Microsoft Teams Bot** does not appear in **Plugins** | The **Microsoft Teams Bot** experimental setting is off for the instance | Ask an administrator to enable it |
| The app cannot be registered or installed | The account is a personal or free Teams account | Use a Microsoft 365 work or school tenant |
| Consent cannot be completed | The permissions need tenant administrator approval | Ask a tenant administrator to grant consent |
| Authentication fails after setup | The client secret was copied from the ID field, or has expired | Create a new secret, copy its value, and reconnect |
| The bot replies in personal chats but not a channel | The app is not installed in that team, or the channel is private or shared | Install into the team; private and shared channels are not supported |
| Nothing arrives anywhere, though setup completed | The Azure Bot's messaging endpoint is unset or wrong, or its **Microsoft Teams** channel was never enabled | Check both in Azure under **Settings · Configuration** and **Settings · Channels** |
| Paperclip shows no messaging endpoint to copy | The instance has no public base URL configured | Ask an administrator to configure it; Azure cannot deliver to an unreachable instance |
| Azure reports delivery failures to the endpoint | Paperclip is not reachable from the internet at that URL | Confirm public HTTPS ingress to the instance |
| Messages arrive but no task is created | The connection is unhealthy, or no agent is assigned | Check the connection's status and assigned agent |
| People are surprised the bot sees everything | The RSC grants deliver all messages in the installed team or chat | Explain the access, or uninstall from that team |

Limitations: one tenant and one agent per connection. No private or shared channel support. Microsoft 365 commercial cloud tenants only — not GCC, GCC High, DoD, or 21Vianet. Paperclip cannot narrow what an installed app receives; that is fixed by the Teams permission model.

## Related guides

- [Slack](slack.md), [Discord](discord.md), [Telegram](telegram.md) — other conversation channels.
- [How connector access works](access-model.md)
- [Create a bot for Teams](https://learn.microsoft.com/en-us/microsoftteams/platform/bots/how-to/create-a-bot-for-teams)
