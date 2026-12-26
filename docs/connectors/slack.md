---
paperclip_version: v2026.1221.0
seo_title: Connect Any Paperclip Agent to Slack
seo_description: Connect Paperclip agents across Claude Code, Codex, OpenCode, and Antigravity as dedicated Slack bots with threads, interactive buttons, and governance.
---

# Slack

![Paperclip agents connected as dedicated Slack bots with welcome DM and account linking](../user-guides/screenshots/light/heroes/slack-hero.png)

Connect any Paperclip agent—running on Claude Code, Codex, OpenCode, Antigravity, or any other Paperclip-supported harness—to Slack as its own dedicated bot teammate. Someone mentions the agent in a channel or sends it a DM, Paperclip turns that into a task, and the reply lands back in the thread with full approvals, per-person permissions, and run traces underneath.

Paperclip's own Slack support comes as two separate entries under **Plugins**, with separate credentials: **Slackbot**, the chat bot, and **Slack**, the agent tool. For most teams, **Slackbot** is the one you want.

> **Note:** On qualified Paperclip Cloud deployments, **Chat connectors** is enabled by default. On self-hosted instances, enable **Settings → Experimental → Chat connectors** first (and configure a public HTTPS address). The separate agent-tool route needs a Slack app you set up for Slack's MCP server.

## Which do you want?

| If you want | Set up | What it gives you |
| --- | --- | --- |
| People to start and continue work by talking to an agent in Slack, and that agent to read and post in Slack while it works | **Slackbot** | A Slack bot for one agent: mentions and DMs become Paperclip tasks, and the agent gets governed Slack tools |
| An agent to use Slack's own hosted MCP server with a personal Slack authorization | **Slack** | Slack's MCP actions, governed by action permissions |

Connecting one does not connect the other. Each entry has its own button: on **Slackbot** it opens the chat bot setup, and on **Slack** it opens the agent-tool setup. **Slackbot** shows up under **Plugins** only when **Chat connectors** is on.

---

## Slack as a channel

People mention the agent in a channel or send it a direct message, and Paperclip creates a task. Replies come back in the thread.

### Before you connect

- **Chat connectors** must be switched on for the instance. It is an experimental setting that an instance administrator turns on under experimental settings. It's on by default on Paperclip Cloud and off by default on self-hosted instances.
- A publicly reachable HTTPS address for the instance. Slack delivers events by calling Paperclip; this route does not use Slack's socket mode. Paperclip Cloud already has one. If you self-host, a private address (for example, a Tailscale Serve URL only your tailnet can reach) is not enough. The wizard shows **Public HTTPS URL required** with a **Learn how to set up HTTPS** link when this is missing.
- Permission to create and install a Slack app in the workspace. If your workspace requires admin approval for new apps, you'll need that approval too.
- A Paperclip account that is a member of the company, so you can link your own Slack account at the end.

### Connect it

Open **Plugins**, find **Slackbot**, and select **Connect**. The first screen asks **Which agent do you want to chat with?** Pick the agent people will talk to. This agent is permanent for the connection; to represent a different agent, connect another Slack app.

Every agent gets its own Slack app, so it shows up in Slack with its own name and avatar. Because the harness lives on the Paperclip side, you can switch an agent's model or harness in Paperclip anytime without touching Slack. How Paperclip creates that app depends on where you run Paperclip:

![Connecting a Paperclip agent to Slack via the guided setup flow](../user-guides/screenshots/light/slack/05-slack-connect-in-paperclip.png)

| Setup | Where you see it | What you do |
| --- | --- | --- |
| **Managed setup** | Paperclip Cloud, when managed Slack setup is available | Click **Continue** on the agent step. Paperclip creates and installs the app for you, and only asks you to choose a workspace if you have authorized more than one. |
| **Automatic setup** | Self-hosted instances, or **Use your own app** on Cloud | Paste a temporary Slack token. Paperclip creates the app, and you approve the install. |
| **Manual setup** | **Advanced** → **Create manually** or **Use an existing app** | Create the app from Paperclip's manifest yourself and paste its credentials. |

On the agent step, **Advanced** shows the **Slack app name**, **Bot display name**, and **Slash command**. Paperclip fills them in from the agent's name, and every later instruction uses whatever you save here. On Cloud, the same **Advanced** section has **Use your own app** if you'd rather skip managed setup.

You can leave any setup with **Save & exit** and come back through **Finish setup** on the connection's row. Your progress is kept.

#### Managed setup (Paperclip Cloud)

Managed setup has two steps: **Choose agent** and **Connect**.

If you operate a Paperclip Cloud instance, managed setup needs no opt-in variable. To turn it off for one instance, set `PAPERCLIP_SLACK_MANAGED_SETUP_ENABLED` to `false`, `0`, `no`, or `off`; new Slack setups then default to automatic setup.

1. On **Connect to Slack**, Paperclip shows which agent it will add to which workspace. If you have authorized more than one workspace, choose it from **Choose a Slack workspace**. To use a workspace you haven't authorized yet, click **Connect another Slack workspace**.
2. With several workspaces, choose one and click **Continue**. With one workspace, or none authorized yet, setup starts by itself when you leave **Choose agent**. The first time, Slack opens in a separate tab or window so you can authorize Paperclip for that workspace, and your setup page stays open. If nothing opens, click **Open sign-in in a new tab**. If you're back on the connect screen afterwards, click **Continue**. Paperclip then creates your agent's app, installs it, uploads the agent's avatar, links your Slack account, and sends you a welcome DM.

If your workspace requires an administrator to approve new apps, Slack's install page opens in a separate tab or window instead. Come back to the saved setup once the app is approved.

#### Automatic setup with your own app

Automatic setup has four steps: **Choose agent**, **App configuration access token**, **Install Slack app**, and **Send a message**.

1. **App configuration access token.** Click **Get your App configuration access token**. In Slack app settings, find **Your App Configuration Tokens**, choose **Generate Token**, and pick the workspace for your bot. Copy the **Access Token** (not the refresh token) and paste it into the field. Click **Create Slack app**. Paperclip uses this token once to create and configure the app, then throws it away.
2. **Install Slack app.** Slack opens in a new tab so you can approve the install. If the tab was blocked or you closed it, click **Install in Slack**. If that's blocked too, click the **Open sign-in in a new tab** link that appears. Use your own Slack account: Paperclip links the account that approves the install to you, and the bot sends you a welcome DM ("Your Slack account is connected to Paperclip").
3. **Send a message to your agent.** Click **Open Slack** and send the bot a message. Paperclip checks for it automatically and shows **Success** when it arrives. Click **Done**. If it keeps waiting, open **Didn't work?** for the **Event Subscriptions** and **Request URL** steps.

After managed or automatic setup, the **Success** screen keeps an **Open Slack** link, so you can jump straight into the conversation. If Paperclip knows your workspace and your DM with the bot, and the linked Slack account is yours, it opens that DM. Otherwise it opens the app's saved Slack link, or Slack itself.

Paperclip uploads the agent's avatar as the app icon. If the upload fails, setup carries on, and you can upload an icon in Slack later.

#### Manual setup or an existing app

On the token step, open **Advanced** and choose **Create manually** to build the app yourself from Paperclip's manifest, or **Use an existing app** to connect an app you already have. The manual path has six steps:

1. **Choose agent.**
2. **Create Slack app.** Click **Create Slack app**: Slack opens in a new tab with Paperclip's manifest already filled in. Pick your workspace, create the app, and install it. If you made the app earlier, use **I already created the app** instead. To inspect the generated configuration, open **View Slack App Manifest**.
3. **Add credentials.** The two secrets live on different Slack screens, and the wizard gives you directions next to each field:
   - **Bot User OAuth Token**, from **OAuth & Permissions**. It starts with `xoxb-`.
   - **Signing Secret**, from **Basic Information**. It has no token prefix. An `xapp-` app token is not the signing secret.

   Click **Connect Slack app**.
4. **Verify Slack connection.** In your Slack app, choose **Event Subscriptions**. Beside the prefilled **Request URL**, click **Retry** if it isn't verified yet, and save if Slack asks. Paperclip moves on by itself once Slack has verified the connection.
5. **Connect your Slack account.** Copy the command Paperclip shows (your slash command followed by `connect`, for example `/yourbot connect`) and send it in your Slack workspace. It only identifies you; it does not start any agent work. When your Slack account appears in Paperclip, click **This is my Slack account**. Only confirm an account that belongs to you. You'll see **Linked to you**, then **Continue to message test**.
6. **Try it** (optional). Open a channel, invite the bot if needed, and send the suggested message, for example `@yourbot you there?`. Pick the bot from Slack's @mention suggestions so it is really notified. Continue the conversation in the thread. Paperclip checks for your message automatically; finish with **I've sent the test message**.

On the manual path, use the generated manifest rather than configuring scopes by hand. It is the supported configuration, and hand-picked scopes are the most common reason a setup half-works. Upload the app icon yourself in Slack under **Basic Information** → **Display Information**.

> **Danger:** The bot token, signing secret, and configuration token are full credentials. Paste them only into Paperclip. If one leaks, rotate it in Slack and reconnect.

#### If setup is interrupted

| What you see | What to do |
| --- | --- |
| The configuration token expired or was rejected | Generate a new token and try again. Your draft is kept. |
| Paperclip isn't sure whether Slack created the app | Click **Open Slack app settings** and check. If no app exists, tick **I checked Slack and no app was created. Create a new app.** and try again. |
| Your Slack app is saved, but its event settings still need to be applied | Paste a fresh configuration token and click **Retry app configuration**. Paperclip reuses the same app. |
| Your credentials are saved but the connection check failed | Click **Retry connecting**. If Slack access changed, click **Authorize in Slack again**. |
| **Reconnect your Slack workspace to continue setting up this agent.**, or another authorization error beside a **Reconnect Slack workspace** button | Click **Reconnect Slack workspace**. Slack opens its normal authorization, then you return to your saved setup. If setup doesn't continue by itself, click the button shown to carry on. |
| You reopen a saved setup link after setup finished | Click **Done** to open the connection's settings. A paused bot stays paused. |

### How a conversation becomes work

![Mentioning @claude-eng in #engineering to start a linked Paperclip task](../user-guides/screenshots/light/slack/01-slack-mention-kickoff.png)

| In Slack | In Paperclip |
| --- | --- |
| A linked person mentions the agent in a channel | One task per new mentioned thread |
| A linked person sends the agent a direct message | The agent replies in the DM (when **Allow direct messages** is on). No @mention needed. A new top-level DM starts a new task once the previous one is **Done** or **Cancelled**, or after you send your agent's slash command with `new` or `close` in the DM. |
| The conversation continues in the thread | It continues on the same task, keeping its earlier comments, in channel threads and DM threads alike, even after the task is **Done** or **Cancelled**. A DM thread ended with your agent's slash command plus `new` or `close` starts a new task instead. Replies in an existing thread never need an @mention. |
| The agent has answered and nothing is left to do | The task shows as **Idle** |

Paperclip acknowledges with a reaction so people can see a message was picked up before the agent has finished thinking. This works in direct messages too.

You can forward a Slack message to the agent in a DM or a thread, with or without a note of your own. The task comment then includes the forwarded message after your note: a line starting **Forwarded Slack message** that names its author and source channel when known, followed by its text and a list of its files. Up to 20 forwarded messages come through; more are noted as omitted. The forwarded message's files are attached to the task when the file is shared in the conversation you forwarded into, or in another channel that both the bot and you can read. When that other channel is private, this works only when you forward in your DM with the bot. Otherwise the file is left out, and the text still arrives.

While the agent works, the thread shows what it's actually doing. When an agent running on [Paperclip Runner](../reference/adapters/paperclip-runner.md) writes a short progress note, such as what it's checking or what it found, Paperclip posts the latest one in a single progress message and edits that message as new notes arrive, instead of posting one message per step. The first update waits 10 seconds, and later ones come at most every 30 seconds, so the thread stays short. When the agent finishes, its answer arrives as a new reply, not as an edit of the progress message. Pending updates pick up again after a server restart.

**Require at-mention in channels** is on for new Slack connections. In a channel, a new top-level message has to @mention the bot to start a conversation. Once a conversation is going, you can reply in its thread without mentioning the bot again, and direct messages never need an @mention. Connections made before this setting existed keep their previous behavior.

If you stop the agent's run from the Slack thread, the current response ends. Your next message in the thread starts a fresh turn on the same task.

**Idle** means the agent answered and is waiting for the next message. It is not a request for review, so an answered Slack thread does not clutter your review queue or active work counts. You can still find it under the connection's **Conversations** tab, in search, and in recent tasks. A new message in the thread, or one you send from Paperclip, picks the task straight back up. If delivery failed, a decision is pending, or more work is queued, the task stays active instead.

### Reply from Paperclip

A Slack-linked task shows a **Connected to Slack** banner with an **Open Slack** link. Messages you send on the task, and the agent's replies, are also posted to the Slack thread, labelled with your name. You can also write in the banner's composer and click **Send to channel**: your message is posted to Slack with your name and starts the agent. Your Slack account must be linked to this connection for your messages to go through.

### Answer questions and reviews in Slack

![Clicking an interactive question button in a Slack thread to unblock an agent](../user-guides/screenshots/light/slack/02-slack-interactive-buttons.png)

When the agent needs something from you on a Slack-started task, such as an answer, a decision, or a review, it posts a card in the same thread. The card shows the actual question with its context, help text, and any recommended option marked **(recommended)**, so you can decide without leaving Slack.

Where Slack has a control that fits the request, you answer right on the card:

| The agent asks for | What you see in Slack |
| --- | --- |
| One choice from a short list | A button for each option |
| One choice from a longer list | A searchable **Choose an answer** dropdown |
| One or more choices | Checkboxes (or a **Choose one or more** dropdown for long lists), then **Submit answer** |
| A choice, or your own answer | A button for each option, plus **Other…** to type your own |
| Typed answers or several questions | **Respond**, which opens a Slack form with any starting text already filled in |
| A yes-or-no confirmation | **Accept** and **Reject**, or the labels the agent chose |
| A checklist | **Select checks** checkboxes (a multi-select dropdown when there are more than 10), then **Save checks** (or the agent's label) |
| A verdict on each item in a list | **Review decisions**, which opens a form with a verdict and a reason per item (optional unless the agent requires one for that verdict) |
| Tasks it suggests creating | **Create task** and **Dismiss** for one task. For several, pick them under **Select tasks to create** and click **Create selected**. Either way, **Revise in Paperclip** lets you change them first |
| Access to another service | **Review connection** to open the request in Paperclip, or **Not now** to decline it |

Slack forms remind you that **Your answers will be shared in this Slack conversation.** If an answer doesn't match a required format, the form stays open and asks you to use the format shown.

Some requests can't be answered faithfully in Slack, so the card gives you an **Open in Paperclip** link instead. These include confirmations that need a reason when you reject, ones that approve a tool action, secret, or connection, reviews of a document, item reviews with more than 12 items or with attachments, and requests too long for a Slack message. Granting a connection always happens in Paperclip, too. Answering from Slack never gives anyone extra approval rights.

Once you answer, in Slack or in Paperclip, one response is saved and Paperclip checks again that you're allowed to give it. The card then updates to show the saved answer and its buttons go away. The task picks back up, and the agent's result arrives in the same Slack thread.

### What the agent can do from Slack

![Multiple agents on Claude Code, Codex, and Antigravity collaborating in the same Slack channel](../user-guides/screenshots/light/slack/03-slack-multi-agent-team.png)

The bot connection gives its agent a set of Slack tools. Ask for things in plain language, such as "summarize this thread and create follow-up tasks for the decisions". The agent can:

- Read channels, threads, messages, files and source links, and search available channel history. Forwarded messages and their files are part of what the agent reads.
- Send messages and files, react, pin, bookmark, and work with canvases and lists.

Some actions always need approval through Paperclip first: creating channels, inviting people, deleting the bot's messages, removing bookmarks, and sharing a list with a channel. A message inside Slack that says "approved" does not count. A channel the bot creates stays switched off for replies until a person turns it on.

The agent works with the permissions of the linked person who asked. Only linked people can direct these tools, and the agent can only read channels that both the bot and that person can see. Private-channel material stays in its source channel or in that person's DM with the bot. The bot cannot join channels on its own, invite itself, or read other people's DMs with it.

When Paperclip refuses a Slack write, the agent's failed tool call carries a reason code along with the message. Some of the codes:

| Code | Message |
| --- | --- |
| `slack_write_requires_standard_mode` | *"Slack writes require standard work mode (current task mode: …)"* |
| `slack_approval_required` | *"Slack writes require a governed invocation and any required approval"* |
| `slack_bot_not_in_channel` | *"Invite this bot to the channel before reading it"* |
| `slack_channel_responses_disabled` | *"Responses are disabled in this channel. Enable it in connection Settings first."* |
| `slack_external_channel_not_allowed` | *"Externally shared (Slack Connect) channels are not enabled for bot writes."* |
| `slack_channel_archived` | *"This Slack channel is archived"* |
| `slack_dm_disabled` | *"Direct messages are disabled"* |
| `slack_not_bot_message` | *"Only this bot's own messages can be changed"* |

Open **Slack tools** at the bottom of the connection's **Settings** tab to check whether the app has every permission the tools need. To change which actions need approval, see [Set action permissions](action-permissions.md).

If you connected Slack before these tools existed, **Slack tools** shows **Add permissions to unlock more tools** with the missing scopes. Your connection keeps working. To unlock the rest, open your app in Slack, go to **OAuth & Permissions**, add those Bot Token Scopes, and reinstall the app to your workspace.

The same tools are available to the agent in its ordinary Paperclip tasks and routines, using the bot assigned to that agent and the Slack account linked to the person responsible for the work.

### Send messages later, or on a schedule

![Receiving a direct message engineering summary from @antigravity-ops in Slack](../user-guides/screenshots/light/slack/04-slack-agent-dm.png)

You can ask the agent for a Slack message from any of its tasks: "send me a Slack message when the report is ready". It opens its DM with you (the task's responsible person) and posts there. You need a linked Slack account for this to work.

For something like "every weekday at 10am, post the standup summary in #team", use an ordinary [routine](../guides/projects-workflow/routines.md) assigned to the agent. Put the time, timezone, and destination channel in the routine's instructions. There is no separate Slack scheduler. Each run uses the routine's responsible person and checks their Slack link, channel access, and permissions again when it fires. Routine results only reach Slack when the agent sends them explicitly, so say where the message should go.

> **Note:** Sending DMs needs the `im:write` scope. If your app was created before this was added, reinstall it with the updated manifest.

### Settings and access

The connection's page has **Settings**, **Access**, **Conversations**, and **Activity** tabs. Once setup is finished, **Open Slack** at the top follows the same rule as the **Success** screen: your DM with the bot when Paperclip can open it, otherwise Slack. **Open Slack configuration** takes you straight to the app in Slack's settings.

- **Send me a test message** checks the bot from Paperclip. It sends a DM to your linked Slack account, so **Allow direct messages** must be on. If your account isn't linked yet, pick it from the list and Paperclip sends you a connection invitation in Slack first; open it to link your account, and the test message follows.
- **Settings** lists **Allowed Channels** (every channel the bot is in), the **Allow direct messages** and **Require at-mention in channels** toggles, **Additional communication instructions**, and the **Slack tools** summary.
- **Access** holds linked people, **Invite people**, and two optional sections: **Guest access** and **Personal Slack search**.

**Task defaults**, also on **Settings**, chooses the **Project** and **Workspace** for new conversations. Existing tasks keep their files and project. Paperclip checks project and workspace access for each task, and a shared folder must also be allowed by the agent's execution policy.

**Allowed Channels** controls where the agent replies and writes, not what it can read. To add a channel, invite the bot to it in Slack. Channels you invite the bot to start enabled, and the list refreshes by itself while you have it open. If you switch one off, it stays off until someone turns it back on in Paperclip; a new mention or invitation does not re-enable it.

By default, the agent replies conversationally in Slack: answer first, short paragraphs or short lists, with bigger deliverables attached or linked. Use **Additional communication instructions** (up to 4,000 characters) to add your own guidance, such as product names or audience. It applies when new tasks start, and does not grant any extra permissions.

### Access

Provider channel access determines where a message can reach the integration; it does not by itself authorize agent work. Paperclip also checks the sender's linked identity and company membership. Linked users must be active non-viewer members, and their messages run with their own Paperclip permissions.

To let a teammate use the agent, click **Invite people** on the **Access** tab and use **Copy invitation** to share the instructions:

1. They send the connect command (your slash command followed by `connect`) in your Slack workspace.
2. The bot sends them a private link. They open it, sign in to Paperclip, and confirm their Slack account. The link expires in 15 minutes and works once.
3. If they aren't a member of the organization yet, they request access, and an admin approves the request before they can link.

Nobody needs to create another Slack app or share credentials. Inviting someone to a Slack channel does not give them Paperclip access. The agent knows this flow too: if a teammate asks it in Slack how to connect, it gives them the right command.

**Allow unlinked people**, under **Guest access**, is off for new connections. When on, people without linked accounts can start isolated tasks. They cannot approve actions, spend, or manage access, and their requests are refused when isolation is unavailable.

### Optional: personal Slack search

On the **Access** tab, **Personal Slack search** → **Your Slack search access** lets each linked person authorize private search with **Connect Slack search**. Basic channel reading works without it. A connection manager first sets up the Slack app's **Client ID** and **Client Secret** under **OAuth app configuration for connection managers**, registering the shown redirect URL and the user scopes `search:read.public`, `search:read.private` and `search:read.files` in Slack.

> **Note:** Slack's real-time search is not enabled on current runtimes, even when a personal grant is connected. Paperclip shows this limitation on the same screen. Agents use bounded channel-history search instead and report what they covered.

---

## Slack as an agent tool

This route connects an agent to Slack's own hosted MCP server, using a personal Slack authorization instead of a bot.

To set it up, open **Plugins**, find **Slack**, and select **Connect**. This route needs a Slack OAuth app you create yourself, on Paperclip Cloud as well as on your own instance. On Paperclip Cloud, new Slack setup stays on this native route by default instead of moving to an MCP aggregator, whether or not **Chat connectors** is on.

If what you want is an agent that reads and posts in Slack, the chat connection above already gives its agent governed Slack tools. You don't need this route as well for that.

### Set up your Slack app for the tool route

Slack's hosted MCP server signs in a person, not a bot, so this route uses Slack's user-token OAuth endpoints (`https://slack.com/oauth/v2_user/authorize` and `https://slack.com/api/oauth.v2.user.access`). Earlier releases sent this route through Slack's bot install endpoints instead. You need an OAuth app of your own, created in [Slack app settings](https://api.slack.com/apps).

Before you sign in, set up the app in Slack:

1. Under **OAuth & Permissions**, add the **Paperclip callback URL** that the setup screen shows. It must match exactly.
2. Add the scopes Paperclip requests under **User Token Scopes**, not Bot Token Scopes.
3. Under **Features → Agents & AI Apps**, turn on **Model Context Protocol**.

The setup screen repeats these steps next to the **Client ID** and **Client secret** fields. If Slack refuses the sign-in, the screen says why, for example *"The provider rejected the requested permissions. Check your OAuth app’s configured scopes and try again."* when Slack rejects the requested scopes. If MCP access is off for the app, you see *"Slack MCP access is disabled for this app. Ask the Slack app owner to enable Model Context Protocol under Features → Agents & AI Apps, then try again."* See [Authorization never completes](verify-and-troubleshoot.md#authorization-never-completes) for the other messages.

### Access and actions

Channel reach is Slack's decision: the authorized token sees what its scopes and the workspace allow, and private channels require the authorizing user to be a member. Paperclip does not have a channel picker on this route, so narrow access on the Slack side.

Slack's server supplies the action list. Posting is classified as a write, so leave it on **Ask first** unless you want an agent posting to a shared workspace unprompted. Open the connection's **Permissions** tab for the live list. See [Set action permissions](action-permissions.md).

### Try it

```txt
Search Slack for the most recent message mentioning "deploy" and tell me which channel it was in. Do not post anything.
```

A read confirms the credential without putting a message in front of colleagues.

> **Note:** Illustrative task, not a recorded test result.

---

## Troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| **Slackbot** isn't listed under **Plugins** | **Chat connectors** is off for the instance | Ask an administrator to enable it |
| **Public HTTPS URL required** appears | Slack can't reach the instance | Put the instance behind a public HTTPS address, then continue |
| Slack refuses to install the app | The workspace restricts app installation or requires approval | Ask a workspace administrator, then resume with **Finish setup** |
| **Managed Slack setup is unavailable. Try again later.** | Managed setup isn't available on this instance right now | Click **Retry**, or open **Advanced** → **Use your own app** on the agent step |
| The configuration token is rejected | App configuration tokens are short-lived and tied to one workspace | Generate a new token for the right workspace and paste the **Access Token**, not the refresh token |
| Paperclip warns about the signing secret | You pasted a bot or app token into **Signing Secret** | Copy **Signing Secret** from **Basic Information** |
| **Verify Slack connection** keeps waiting | Slack hasn't re-checked the Request URL since you saved credentials | In **Event Subscriptions**, click **Retry** beside the Request URL |
| Your account never appears after the connect command | The command went to a different workspace or app | Send your app's exact slash command plus `connect` in the workspace where you installed it |
| A mention in a channel does nothing | The bot isn't in the channel, the channel is off in **Allowed Channels**, or the bot was typed as plain text | Invite the bot, enable the channel, and pick the bot from @mention suggestions |
| A new message in a channel doesn't reach the agent | **Require at-mention in channels** is on, so a new channel message starts a conversation only when it @mentions the bot | @mention the bot to start the conversation, or turn **Require at-mention in channels** off in **Settings** |
| The agent reads a channel but won't reply there | The channel is off in **Allowed Channels** | Enable it in **Settings** |
| **Settings** shows **Add permissions to unlock more tools** | The app predates the newer Slack tools | Add the listed Bot Token Scopes in Slack and reinstall the app |
| A question card only offers **Open in Paperclip** | The request needs Paperclip's full review screen, such as a rejection reason, an approval with side effects, or a very long request | Click **Open in Paperclip** and answer there. The Slack card updates and the result still arrives in the thread |
| A scheduled or requested DM doesn't arrive | The responsible person has no linked Slack account, or the app lacks `im:write` | Link the account from **Access**, or reinstall with the updated manifest |
| Signature verification failures | The signing secret does not match the installed app | Copy the current signing secret and reconnect |
| Agent-tool route: "Slack MCP access is disabled for this app" | **Model Context Protocol** is switched off in the Slack app's settings; signing in doesn't turn it on | Ask the Slack app owner to enable it under **Features → Agents & AI Apps**, then try again |
| Agent-tool route: *"The provider rejected the requested permissions."* | Slack rejected the scopes your OAuth app requests | Check that the scopes are listed under **User Token Scopes** in Slack, then sign in again |
| The tool route asks for a client ID and secret | Expected — Slack requires your own OAuth app on this route | Register the app in Slack's console |

## Limitations

- One workspace per connection on either route.
- The chat route needs public ingress and does not support socket mode.
- The bot cannot join channels by itself; people invite it. Private channels require explicit membership.
- Search inside Slack-origin work is a bounded history scan, not workspace-wide search, and doesn't read thread replies unless it fetches them.
- Removing the connection in Paperclip does not uninstall the Slack app. The app and its bot stay in your workspace until you remove them in Slack.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/slack/)

- [Discord](discord.md), [Microsoft Teams](microsoft-teams.md), [Telegram](telegram.md) — other conversation channels.
- [GitHub](github.md) — the other mixed-purpose connector, with the same tool-versus-channel split.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Routines](../guides/projects-workflow/routines.md) — schedule recurring work, including Slack messages.
- [Wire Slack/Discord notifications](../how-to/wire-slack-discord-notifications.md) — a webhook-based alternative for board alerts.
- [Slack app quickstart](https://api.slack.com/start/quickstart)
