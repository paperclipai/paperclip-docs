---
paperclip_version: v2026.1221.0
seo_title: Paperclip Connectors
seo_description: Every service Paperclip can connect, grouped by what it is for, with the access model, action permissions, and a setup guide behind each one.
---

# Connectors

A **connector** is a saved connection to an outside service: a Gmail mailbox, a GitHub organization, a Notion workspace, a PostHog project. You set one up once, decide who and what it is for, and Paperclip carries that decision into every run.

> **Note:** Available methods depend on your installed version, instance configuration, and provider approval. A catalog listing does not by itself establish that provider sign-in is available.

> **Warning:** **Google verification pending.** Paperclip has not yet completed Google app verification. You may see an unverified-app warning during authorization. If Google offers an **Advanced** option to continue to Paperclip, you can choose to proceed after reviewing the requested access. This option is not available for every account; Workspace administrator restrictions and other Google access requirements still apply. Contact [support@paperclip.ing](mailto:support@paperclip.ing) if you cannot connect.

> **Note:** The built-in Google Workspace connector is [off by default](connectors/google-workspace.md#turn-on-the-built-in-connector). While it's off, Google apps are offered through Composio and Arcade instead. With it on, new Google accounts connect through the single [Google Workspace](connectors/google-workspace.md) connector, where you choose Gmail, Drive, and Calendar access in one setup. The nine single-service Google connectors are no longer listed for new setup. Each one still appears on the **Plugins** page when you have a saved connection to it, and those connections keep running with their access and permissions. An agent that needs one of those services can still ask you for it with a connection card on its task.

## Start here

- [Connect your first connector](connectors/first-connector.md) — a worked setup, end to end, finishing with one read-only task an agent actually runs.
- [How connector access works](connectors/access-model.md) — identities, grants, agent selection, and what "effective policy" means.

## Where connectors live in Paperclip

To find, add, or manage a connector, open **Plugins** in the sidebar (in the Coordinator workspace, it's under **More**). **Connect apps**, just above your account menu at the bottom of the sidebar, opens the same page.

The top of the page has a **Reviews** shortcut and an **Add** menu. **Reviews** opens the queue of [actions waiting for your OK](connectors/review-requests.md). When requests are waiting, the shortcut shows how many, such as **3 to review**, next to the logos of the plugins they came from. **Add** is for connections that aren't in the catalog: **MCP server URL**, **Paste a config**, and **Assistant connection**.

Below that, use **Search plugins** to find an app by name. The tabs narrow the list. **All** shows everything, **Composio** and **Arcade** show the apps you'd connect through those providers (and those you already have accounts for there), and **Installed** shows apps you have saved accounts for. On **Installed**, the search also matches account names.

On **All**, with nothing in the search box, the page is a marketplace:

- **Most used** and **New and noteworthy** shelves come first.
- After them comes one shelf per category, with its plugin count. When a category has more plugins than its shelf shows, **See all** opens that category's own page.
- A **Categories** list at the bottom opens each category's page. The categories are **Productivity**, **Developer tools**, **Communication**, **AI models & agents**, **Data**, **Analytics**, **Content**, **Commerce**, and **Other**. A category with no plugins isn't listed.

The marketplace's categories don't always match the headings in [the catalog](#the-catalog) below, which groups connectors the way these guides do.

Each tile shows the app's name and a short description. A check mark means it's connected, and a warning sign means one of its accounts needs you. Select the tile to open the plugin's own page.

### A plugin's page

A plugin's page lives under `/apps/plugin/`. Its header shows the app, what kind of plugin it is (for example *Connector · Developer tools*), and **Connect** if you haven't connected it yet. Below the header:

- **Accounts** lists every saved account for the app. When you can add another, a button at the bottom of the list does it.
- **Connector** shows the server the app talks to and how it signs in.
- **Skills** lists skills that come with the app, when it has any.
- **Tool permissions** shows the action settings for one of its tool accounts, with a menu to switch accounts when there are several.
- **Information** lists the category, sign-in kind, server, and the provider's docs link, when the catalog has them.

Each tool account's row, other than one managed by Composio, Arcade, or Executor, shows its status and who it belongs to, then at most one button:

- **Settings** opens the account's connection page.
- **Reconnect** or **Retry access** replaces **Settings** when the account needs attention.
- **Finish setup** appears instead when setup wasn't finished.

When setup for the connector is turned off on your instance, an account that needs attention shows **Settings** instead, and an account whose setup wasn't finished has no button.

The **⋯** menu on the row has **Permissions** and **Remove connection**. A chat channel's row is different: it shows **Finish setup** only while setup is unfinished, and its **⋯** menu has **Manage** and **Remove connection**.

### A connection's page

A saved connection's page, other than a chat channel's, has a back link at the top to the plugin it belongs to, or to **Plugins** when it has no plugin page. Its breadcrumbs read **Plugins**, then the plugin when it has a page, then the account. Two tabs sit under its header:

- **Permissions** holds who can use the connection and the [action settings](connectors/action-permissions.md).
- **Review** holds the connection's own [review requests](connectors/review-requests.md). It shows a count while anything is waiting.

## What you can connect

The **Plugins** page holds three main kinds of connection. They look alike, but you set them up differently and different people use them.

**App integrations** let agents work with information and actions inside an app you already use: read a Notion page, open a Linear issue, look at a Sentry error, search a Drive folder. Setup ends in a list of individual actions you switch on or off. The agent starts the work.

Some app integrations give you more than an action list. An app can draw its results as interactive cards in the task chat, as [Circleback](connectors/circleback.md#meetings-as-cards-in-task-chat) does for meetings, and an app can publish skills that you approve on the **Skills** page before agents use them. See [Cards and skills from MCP servers](connectors/custom-mcp-servers.md#cards-and-skills-from-mcp-servers). While an app works on a call, the task chat can also show its progress and ask you its questions. See [While an app works on a call](connectors/custom-mcp-servers.md#while-an-app-works-on-a-call).

**Model providers** supply the credential Paperclip uses to run models. Setup ends in a stored key or subscription, and there is no action list, because nothing here is a tool an agent can call. Paperclip uses it on the agent's behalf whenever the agent thinks. If you have ever wondered why your Anthropic connection has no permissions to set, this is why.

**Chat channels — Experimental** let people talk to your agents from a messaging app. Except for AgentMail, the GitHub Code Review Bot, and Speko, they need the **Chat connectors** setting, which is on by default on Paperclip Cloud. On a self-hosted instance it's off by default, and an administrator turns it on. Setup connects a provider app or bot to Paperclip; eligible messages can start or continue agent tasks.

One service can have more than one catalog entry. For Slack, **Slack** is the app integration agents use, and **Slackbot** is the experimental chat channel; you set them up separately, with separate credentials. Google Chat is an app integration only: agents read and post in it, and it has no chat channel entry. **GitHub** for repository tools and **GitHub Code Review Bot** for the review bot are separate entries, both under Developer tools. The review bot is not experimental and needs no setting: it's available on every instance, whether **Chat connectors** is on or off.

## Connection methods

Every row in the catalog lists the methods that connector supports. The names mean the same thing everywhere:

| Method | What it means |
| --- | --- |
| Connect with Paperclip (Paperclip-managed sign-in for Google) | Paperclip holds the OAuth client and you approve access in the provider's own consent screen. Works only on instances enrolled with Paperclip Cloud; for Google, only on Paperclip Cloud itself. |
| Sign in with the provider | Paperclip registers itself with the provider's authorization server at connect time, then you approve access there. Nothing to create first. |
| Your own OAuth app | You register an OAuth client with the provider and add Paperclip's callback URI before connecting. Use this when the provider does not support automatic registration, or when you want the client to be yours. |
| API key | You generate a key or token in the provider's console and paste it into Paperclip. |
| Provider app registration | You create an app or bot in the provider's developer console, give it the documented permissions and events, and connect its credentials. Provider-specific channel guides describe exceptions, such as managed inboxes. |
| No credential | Nothing to sign in to. You identify the target — a store domain, a generated URL, a shared file — and that is the whole setup. |

Which methods you actually see depends on your instance. **Connect with Paperclip** works only when your instance is enrolled with Paperclip Cloud and Cloud advertises a profile for that connector. Google connectors offer it only on Paperclip Cloud: on your own Paperclip server, you connect Google with your own Google OAuth app. Every chat channel is behind the **Chat connectors** instance setting (on by default on Paperclip Cloud, off by default on self-hosted instances), except three that are available on every instance: the GitHub Code Review Bot, AgentMail's email inboxes, and Speko voice. The [memory providers](#memory-experimental) are behind a separate **Memory connectors** setting, which is off by default. Each connector page lists its own prerequisites.

### What setup looks like

Connecting a catalog app is one screen. Paperclip picks the recommended method for you and asks for what proves who you are: a provider sign-in, a key, or an address. Start from the plugin's page and select **Connect**, or select the **+** on its tile. Hover over the **+** to see what comes next: on a connector you haven't set up yet, it usually reads *Connect*, or *Add key* when you will paste a key. Once you have an account there, it usually reads *Add account*, or *Add connection* for a chat channel.

When an app you haven't connected yet offers only one way to connect, and that way is a provider sign-in with no fields to fill in, the tile's **+** can open the provider's sign-in right away and skip the setup screen. This doesn't apply to Google Workspace, or to GitHub, Railway, and Circleback, whose sign-in screen carries warnings you should read first.

A provider sign-in opens in its own tab or window, and your setup page stays open behind it, so you keep your place. Finish signing in there and Paperclip carries on. If your browser blocks the new window, use the sign-in link on the setup page, usually **Open sign-in in a new tab**, and carry on in the tab it opens. See [Authorization never completes](connectors/verify-and-troubleshoot.md#authorization-never-completes) if it doesn't finish.

Above the main button, one line states the access Paperclip will use, such as *"Connects for everyone in your organization, available to all agents."* When an agent asked for the connection from a task, it reads *"available to the agent that asked for it"* instead. Select **Change** to pick a different identity, narrow the agents, or choose another method or capability; everything there can also be changed afterwards. Individual actions are set on the **Permissions** tab once you are connected — see [Set action permissions](connectors/action-permissions.md).

## The catalog

Find an app and open its setup guide.

### Google Workspace

Start with **Google Workspace** for a new Google account if [your instance has turned it on](connectors/google-workspace.md#turn-on-the-built-in-connector); otherwise connect the Google app you need through Composio or Arcade. The single-service connectors below it are listed for connections you already have; they no longer appear on the **Plugins** page for new setup.

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Google Workspace](connectors/google-workspace.md) | One Google account for Gmail, Drive (including Docs, Sheets, and Slides), and Calendar. You choose which services to connect and whether each is read-only or read and write before you sign in, and agents get only the actions you picked and Google granted. This is the built-in Google connector for new setup, and it's off until an administrator turns it on. | Paperclip-managed sign-in · Your own OAuth app |
| [Gmail](connectors/gmail.md) | Google's email service. Agents search and read mail; on a draft connection they create drafts for you to review, and on an opt-in archive connection they remove the Inbox label from threads. Sending, deleting, and other label changes are never enabled. | Paperclip-managed sign-in · Your own OAuth app |
| [Google Calendar](connectors/google-calendar.md) | Google's calendar. Agents read calendars, and on a write connection create and change events. | Paperclip-managed sign-in · Your own OAuth app |
| [Google Chat](connectors/google-chat.md) | Google Workspace's team messaging. Agents search and read conversations, and on a write connection post messages. This is an agent tool, not a way for people to talk to an agent. | Your own OAuth app |
| [Google Docs](connectors/google-docs.md) | Google's word processor. Agents read documents, and on a write connection edit them. | Paperclip-managed sign-in · Your own OAuth app |
| [Google Drive](connectors/google-drive.md) | Google's file storage. Agents search and read files, and on a write connection create and copy them. | Paperclip-managed sign-in · Your own OAuth app |
| [Google People](connectors/google-people.md) | The contacts and directory behind a Google account. Agents look up people and profiles. Read-only; there is no write connection. | Your own OAuth app |
| [Google Sheets](connectors/google-sheets.md) | Google's spreadsheets. Agents read sheets, and on a write connection update them. A third path shares individual spreadsheets with a Paperclip robot account instead of connecting a Google identity at all. | Paperclip-managed sign-in · Your own OAuth app · No credential |
| [Google Slides](connectors/google-slides.md) | Google's presentations. Agents read decks, and on a write connection edit them. | Paperclip-managed sign-in · Your own OAuth app |
| [Google Workspace Search](connectors/google-workspace-search.md) | One read-only search that spans Gmail, Drive, Calendar, and Chat in a single Google account. Use it when an agent needs to find something without knowing which app holds it. | Your own OAuth app |

> **Note:** Google app verification is pending. See [Google setup requirements](connectors/google-setup.md) for unverified-app warnings, account restrictions, and the separate Developer Preview prerequisites.

### Productivity and collaboration

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Activepieces](connectors/activepieces.md) | Workflow automation. Agents use the Activepieces workflows and connected app tools your signed-in workspace authorizes. | Sign in with Activepieces |
| [Arcade](connectors/arcade.md) | Tool gateway combining the tools you select from several servers behind one URL. Agents use the exposed tools; authentication follows your gateway settings. Setup is unverified. | Gateway URL · Browser sign-in or token/headers |
| [Asana](connectors/asana.md) | Work management for team projects, tasks, and goals. Agents work with the projects and tasks the authorizing Asana account can reach. | Connect with Paperclip · Your own OAuth app |
| [Basecamp](connectors/basecamp.md) | Projects, to-dos, messages, Campfire chats, schedules, and documents in Basecamp. | Sign in with Basecamp |
| [Cal.com](connectors/cal-com.md) | Event types, availability schedules, and bookings. Agents can create, reschedule, and cancel bookings. | Sign in with Cal.com |
| [Calendly](connectors/calendly.md) | Scheduling links and bookings. Agents review event types and availability, and where you allow it, use Calendly's scheduling actions. The sign-in grants read and write together, so set booking actions to **Ask first**. | Sign in with Calendly |
| [Canny](connectors/canny.md) | Customer feedback boards. Agents read posts, comments, and votes, add posts, comments, and votes, and change a post's status. | API key |
| [Capsule CRM](connectors/capsule-crm.md) | CRM contacts, organisations, opportunities, tasks, and projects. Agents search and read them, and create contacts, organisations, and tasks. | Personal access token |
| [Circleback](connectors/circleback.md) | Meeting notes, transcripts, action items, calendar events, and connected email the signed-in user can see. Agents can show meetings as cards in the task chat. Set share and delete actions to **Ask first**. | Sign in with Circleback |
| [Clockify](connectors/clockify.md) | Time tracking. Agents read workspaces, projects, tags, and time entries, log time, and create projects. | API key |
| [Coda](connectors/coda.md) | Docs, pages, tables, and comments. Agents search, read, and update them. | Sign in with Coda · MCP API token |
| [Composio](connectors/composio.md) | App discovery and execution through Composio Connect or a configured session. Upstream app authorization happens in Composio; broad execution actions need separate review. Setup is unverified. | Composio Connect sign-in · Configured session URL and headers |
| [DocuSeal](connectors/docuseal.md) | E-signature templates, submissions, and signers. Agents create and archive submissions. | API key |
| [Dovetail](connectors/dovetail.md) | Customer research: projects, channels, highlights, docs, and insights. Agents search and read them, and create docs, highlights, and tags. | API key |
| [Dropbox](connectors/dropbox.md) | File storage and sharing. Agents browse, search, move, and rename files and folders and create shared links. | Access token |
| [Eventbrite](connectors/eventbrite.md) | Organizations, events, venues, orders, and attendees. Agents create and publish events. | Private token |
| [Executor](connectors/executor.md) | One remote endpoint for configured integrations. Agents use its exposed actions within Executor's upstream policies. Setup is unverified. | Deployment URL · Browser sign-in or token/headers |
| [Featurebase](connectors/featurebase.md) | Customer feedback and support. Agents work with feedback posts, boards, and comments, help center articles, and changelogs. | Sign in with Featurebase |
| [Fibery](connectors/fibery.md) | Workspace databases and entities. Agents inspect database schemas, query entities, and create and update them. | API token |
| [Fillout](connectors/fillout.md) | Fillout and Zite workspaces, tables, records, apps, and automations. Agents query records, run read-only SQL, build apps, and run automations. | Sign in with Fillout · API key |
| [Fireflies](connectors/fireflies.md) — **Live exception; not yet stable** | Meeting transcripts, summaries, and action items the connected account can access. Setup is unverified. | Sign in with Fireflies · API key |
| [Granola](connectors/granola.md) | Meeting notes, AI summaries, transcripts, and folders. Agents search and read meetings, and organize and update notes. | Sign in with Granola |
| [Harvest](connectors/harvest.md) | Time tracking. Agents read clients, projects, tasks, and time entries, create time entries, and stop timers. | Personal access token |
| [Jira](connectors/jira.md) | Atlassian's issue tracker for software teams. Agents work with the issues on the Jira site you connect. | Sign in with Jira |
| [Jotform](connectors/jotform.md) | Forms, questions, and submissions. Agents read forms and submissions and create submissions. | API key |
| [Linear](connectors/linear.md) | Issue tracking for product and engineering teams. Agents create, update, and read issues across whatever the authorizing Linear account can reach. A Read-only API key gives a read-only connection. | Sign in with Linear · API key |
| [Make](connectors/make.md) | Automation scenarios you expose to MCP in Make. Agents look up organizations and teams and run scenarios; set scenario runs to **Ask first**. | Sign in with Make · MCP token |
| [Miro](connectors/miro.md) | Shared online whiteboards for diagrams, planning, and workshops. Agents work with the boards your Miro account can reach. | Sign in with Miro |
| [monday.com](connectors/monday.md) | Boards and items such as CRM deals and contacts. Agents read boards, items, and updates, search items by column value, create items, update column values, post updates, and archive items. | API token · Sign in with monday.com (MCP) |
| [Notion](connectors/notion.md) | Workspace for notes, documents, and databases. Agents read and update content accessible to the Notion account you authorize. Paperclip does not add a page-level filter. | Sign in with Notion |
| [Otter.ai](connectors/otter-ai.md) | Meeting notes. Agents search and read conversations, transcripts, summaries, and action items. | Sign in with Otter.ai |
| [PandaDoc](connectors/pandadoc.md) | Documents, templates, contacts, and folders. Agents create documents from templates and send them. | API key |
| [PDF4me](connectors/pdf4me.md) | PDF tools. Agents read PDF metadata, extract text, convert documents to PDF, and compress and merge PDFs. | API key |
| [SavvyCal](connectors/savvycal.md) | Scheduling links and meetings. Agents read links and events and book events. | Personal access token |
| [Softr](connectors/softr.md) | Softr apps, databases, tables, records, and workflows. Agents build and publish apps, manage records, and edit workflows. | Personal access token |
| [Tally](connectors/tally.md) | Forms, submissions, and webhooks. Agents create, edit, and publish forms and read submissions. | Sign in with Tally · API key |
| [TickTick](connectors/ticktick.md) | Tasks, projects, and lists. Agents search, create, update, and complete tasks. | Sign in with TickTick |
| [Todoist](connectors/todoist.md) | Tasks, projects, sections, labels, comments, and reminders. Agents search, create, update, reschedule, and complete tasks. | Sign in with Todoist · API token |
| [Toggl Track](connectors/toggl.md) | Organizations, workspaces, projects, tags, and clients in Toggl Track. Agents create projects and tags. | API token |
| [Trello](connectors/trello.md) | Boards, lists, and cards. Agents read boards and create, update, move, and comment on cards. | Power-Up API key and token |
| [Typeform](connectors/typeform.md) | Forms, workspaces, webhooks, and responses. Agents read forms and responses and create forms and workspaces. | Personal access token |
| [Zapier](connectors/zapier.md) | Automation service that wires thousands of apps together. You choose the actions in Zapier and paste one generated URL, so the agent gets the actions you put in it. Treat that URL as a secret — its token is part of the address. | Generated MCP URL |

### MCP aggregators

Services that connect to many apps for you and hand them to Paperclip through one MCP server. Use one for an app that has no native connector here. See [Connect apps through an MCP aggregator](connectors/mcp-aggregators.md) for setup and for how an agent asks you to pick one.

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Arcade](connectors/mcp-aggregators.md) | Use the tools exposed by an Arcade MCP gateway you set up. | Connect MCP server |
| [Composio](connectors/mcp-aggregators.md) | Discover and use connected apps through Composio Connect. | Composio Connect |
| [Executor](connectors/mcp-aggregators.md) | Use the tools exposed by your Executor workspace. | Connect MCP server |
| [Zapier](connectors/zapier.md) | The actions you put on a Zapier MCP server. Also listed under Productivity. | Generated MCP URL |

### Communication

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [ActiveCampaign](connectors/activecampaign.md) | Email marketing and CRM: contacts, lists, tags, campaigns, automations, and deals. Agents create and update contacts, deals, and campaigns, and create lists. | Sign in with ActiveCampaign |
| [AgentMail](connectors/agentmail.md) | Email inboxes built for software agents. Gives an agent its own inbox and turns each email conversation into a Paperclip task. Available on every instance; no experimental setting needed. | API key |
| [Brevo](connectors/brevo.md) | Email marketing and CRM: contacts, lists, campaigns, transactional templates, and deals. | Sign in with Brevo · MCP key |
| [Buttondown](connectors/buttondown.md) | Newsletters, subscribers, tags, and emails. Agents add subscribers and draft newsletter issues. | API key |
| [Courier](connectors/courier.md) | Notification templates, delivery logs, recipient profiles, and lists. Agents send notifications and update profiles. | API key |
| [Customer.io](connectors/customer-io.md) | Customer messaging. Agents inspect and manage people, segments, campaigns, and broadcasts; set changes to **Ask first**. | Sign in with Customer.io |
| [EmailOctopus](connectors/emailoctopus.md) | Email lists, contacts, tags, and campaigns. Agents add and update contacts. | API key |
| [Hunter](connectors/hunter.md) | Find and verify professional email addresses, enrich companies and people, and manage leads and outreach sequences. | Sign in with Hunter · API key |
| [Instantly](connectors/instantly.md) | Cold outreach: campaigns, email accounts, lead lists, and analytics. | API key |
| [Kickbox](connectors/kickbox.md) | Email verification. Agents verify addresses, check batch verification jobs, and check whether a domain is disposable. | API key |
| [Kit](connectors/kit.md) | Kit (ConvertKit) subscribers, tags, forms, sequences, and broadcasts. Agents add and tag subscribers. | API key |
| [Knock](connectors/knock.md) | Notification workflows, recipients, templates, environments, and message delivery. Agents read messages and delivery logs, and read and write through Knock's management API. | Sign in with Knock |
| [LinkedIn](connectors/linkedin.md) | Publish and delete posts on your personal LinkedIn profile. Posts are public by default. | Connect with Paperclip · Your own OAuth app |
| [Loops](connectors/loops.md) | Mailing lists, contacts, contact properties, and transactional emails. Agents create and update contacts and send events. | API key |
| [Mailboxlayer](connectors/mailboxlayer.md) | Email verification: syntax, MX records, SMTP deliverability, disposable domains, and quality scores, for one address or a batch. | API access key |
| [Mailchimp](connectors/mailchimp.md) | Audiences, subscribers, and campaigns. Agents manage subscriber tags and draft campaigns. | API key |
| [MailerLite](connectors/mailerlite.md) | Subscribers, groups, campaigns, fields, and automations. Agents add subscribers and manage group membership. | API token |
| [Novu](connectors/novu.md) | Subscribers, workflows, topics, and notification activity. Agents create subscribers and trigger workflows. | API key |
| [ntfy](connectors/ntfy.md) | Push notifications over ntfy.sh topics. Agents publish messages and poll cached ones. | No credential |
| [OneSignal](connectors/onesignal.md) | Apps, notifications, segments, templates, and outcomes. Agents send and cancel notifications. | REST API key |
| [Plain](connectors/plain.md) | Customer support threads, customers, companies, labels, and help center content. | Sign in with Plain |
| [Resend](connectors/resend.md) | Transactional email delivery for developers. Agents work with the sending domains and delivery records of the Resend team you sign in to. The grant is full access, including sending and deletion, so set actions deliberately. | Sign in with Resend |
| [Slack](connectors/slack.md#slack-as-an-agent-tool) | Team messaging. Agents read and post within the access of the Slack account that signs in. To let people talk to an agent from Slack, use [Slackbot](#chat-channels) under Chat channels instead. | Your own OAuth app |
| [Smartlead](connectors/smartlead.md) | Cold email campaigns, leads, mailboxes, deliverability checks, and inbox replies. | API key |
| [Typebot](connectors/typebot.md) | Chatbot workspaces, typebots, results, and analytics. Agents create and publish typebots. | API token |

### Developer tools

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [1Password](connectors/1password.md) | Read and manage items and secrets in the vaults a service account can reach. Item reads return secret values to the agent; archive and delete are destructive. | API key |
| [21st Dev](connectors/21st-dev.md) | UI components. Agents search components, retrieve their code, and generate designs. Generation needs AI access and credits on the account. | API key |
| [Algolia](connectors/algolia.md) | Read-only search and inspection of Algolia applications, indices, and records. | Sign in with Algolia |
| [Appwrite](connectors/appwrite.md) | Projects, databases, tables, rows, users, teams, storage, functions, and sites. Agents look up Appwrite operations and run them; changes go through a separate action marked destructive. | Sign in with Appwrite |
| [Auth0](connectors/auth0.md) | Users, tenant logs, applications, and roles. Agents update users and create roles. | Machine-to-machine app credentials |
| [AWS](connectors/aws.md) | Work in an AWS account through AWS's hosted server, with short-lived credentials made for each connection. **Read only** by default. | Access key · AWS role (no stored keys) |
| [Axiom](connectors/axiom.md) | Logs, datasets, monitors, and dashboards. Agents query data and create dashboards and monitors. | Sign in with Axiom |
| [Better Stack](connectors/better-stack.md) | Uptime monitors, SLA availability, status pages, and incidents. Agents acknowledge and resolve incidents. | Uptime API token |
| [Braintrust](connectors/braintrust.md) | AI evaluation and observability. Agents query traces, manage datasets and scorers, and run evaluations, in the US or EU region. Dataset row edits and automation activation are destructive, and evaluations can use credits. | Sign in with Braintrust · API key |
| [Browserless](connectors/browserless.md) | Headless Chromium. Agents render JavaScript-heavy pages, scrape elements, and capture screenshots and PDFs. | API token |
| [Browser Use Cloud](connectors/browser-use-cloud.md) | Run browser tasks in Browser Use Cloud, open a live browser session from the task, and reuse a browser profile. | API key |
| [Browserbase](connectors/browserbase.md) | Projects, usage, and headless browser sessions. Agents launch and release remote browser sessions. | API key |
| [Bugsnag](connectors/bugsnag.md) | Organizations, projects, errors, and releases. Agents update errors and comment on them. | Personal auth token |
| [Buildkite](connectors/buildkite.md) | Pipelines, builds, jobs, logs, clusters, artifacts, and test runs. | Sign in with Buildkite · API token |
| [Bunny.net](connectors/bunny-net.md) | CDN pull zones, storage zones, DNS zones, and regions. Agents purge cached files. | API key |
| [Checkly](connectors/checkly.md) | Synthetic API and browser checks, their results, alert channels, groups, and dashboards. Agents create API checks and update checks. | Account ID and API key |
| [Clerk](connectors/clerk.md) | Instances, domains, users, organizations, and invitations. Agents create invitations. | Secret key |
| [CloudConvert](connectors/cloudconvert.md) | File conversion. Agents read jobs, tasks, and supported formats, run conversion jobs, and cancel tasks. | API key |
| [Cloudflare](connectors/cloudflare.md) | DNS, CDN, and edge compute. Agents work with the account your Cloudflare sign-in can reach. | Sign in with Cloudflare · API key |
| [Context7](connectors/context7.md) | Up-to-date public library documentation and code examples. Read-only and keyless; anonymous rate limits apply, and private repositories are out of reach. | No credential |
| [ConvertAPI](connectors/convertapi.md) | Document conversion. Agents read converters, convert files, turn web pages into PDFs, and extract PDF text. | API token |
| [Convex](connectors/convex.md) | Tables, schemas, functions, and environment variables of a Convex deployment. Agents run queries, mutations, and actions. | Deploy key |
| [Cronitor](connectors/cronitor.md) | Cron job, heartbeat, and uptime monitors, and their issues. Agents create, update, pause, and delete monitors. | API key |
| [cron-job.org](connectors/cron-job-org.md) | Scheduled HTTP cron jobs and their history. Agents create, update, and delete jobs. | API key |
| [Crowdin](connectors/crowdin.md) | Localization projects, language progress, files, strings, and translations. Agents add strings, translations, and comments. | Personal access token |
| [Datadog](connectors/datadog.md) | Dashboards, monitors, metrics, events, logs, and hosts. Agents create and mute monitors. | API and application keys |
| [Daytona](connectors/daytona.md) | Manage your own Daytona account: sandboxes, files, commands, Git, snapshots, and volumes, across 274 actions. Separate from the Daytona sandbox provider that runs agents. Gate deletions and commands. | API key |
| [Descope](connectors/descope.md) | Users, tenants, roles, and permissions. Agents create users and tenants. | Project ID and management key |
| [E2B](connectors/e2b.md) | Cloud sandboxes and templates. Agents launch sandboxes, set their timeout, and terminate them. | API key |
| [Flagsmith](connectors/flagsmith.md) | Organisations, projects, environments, feature flags, and segments. Agents create flags and update flag states. | Organisation admin API key |
| [GitHub](connectors/github.md) | Code hosting. Agents work with repositories, issues, and pull requests within the connection's permissions. When you connect with Paperclip, shell Git and `gh` also get this identity for the run, and per-action **Ask first** controls don't limit them. | Connect with Paperclip · Personal access token |
| [GitHub Code Review Bot](connectors/github-review-bot-setup.md) | Have an agent review pull requests and answer mentions in GitHub under its own GitHub App. Available on every instance, without **Chat connectors**. | Provider app registration |
| [Grafana](connectors/grafana.md) | Dashboards, folders, data sources, annotations, and alerts in Grafana Cloud. Agents save dashboards and create folders and annotations. | Service account token |
| [Greptile](connectors/greptile.md) | AI code review. Agents find repositories, start Greptile reviews of a diff, two pushed commits, or an open pull request, and read the results and findings. Connecting over MCP, by signing in or with an organization API key, also reaches review comments, custom rules, and knowledge bases. | API key · Sign in with Greptile |
| [GrowthBook](connectors/growthbook.md) | Feature flags, experiments, and metrics. Agents read them through GrowthBook's API; changes go through a separate action marked destructive. | Sign in with GrowthBook · API key |
| [Healthchecks.io](connectors/healthchecks.md) | Checks for cron jobs and background tasks, with pings, status flips, badges, and notification channels. Agents create, pause, and resume checks. | API key |
| [Honeycomb](connectors/honeycomb.md) | Traces, datasets, SLOs, triggers, and boards. Agents run queries. | Sign in with Honeycomb |
| [Inngest](connectors/inngest.md) | Events, function runs, and bulk cancellations. Agents cancel runs and create and delete cancellations. | Signing key |
| [Instatus](connectors/instatus.md) | Status pages, components, incidents, and maintenances. Agents create incidents, post incident updates, and change component status. | API key |
| [Jam](connectors/jam-dev.md) | Bug reports with recordings, console logs, network requests, and user events. Agents search and read them, and manage comments and folders. | Sign in with Jam · Personal access token |
| [Kernel](connectors/kernel.md) | Cloud browsers, profiles, apps, and Playwright sessions. | Sign in with Kernel · API key |
| [LaunchDarkly](connectors/launch-darkly.md) | Feature flags, projects, environments, targeting rules, and observability. | Sign in with LaunchDarkly |
| [Liveblocks](connectors/liveblocks.md) | Collaboration rooms, active users, and comment threads. Agents create and update rooms. | Secret key |
| [Lovable](connectors/lovable.md) | Build and deploy Lovable apps. Agents inspect workspaces and projects, create and remix apps, send build messages, work with Lovable Cloud databases, and deploy projects. Building and deploying can spend Lovable credits and publish live URLs; write and destructive actions start on **Ask first**. | Sign in with Lovable |
| [Mapbox](connectors/mapbox.md) | Place search and geocoding, routes, isochrones, travel matrices, elevation, spatial geometry, and map rendering. | Sign in with Mapbox · Access token |
| [Meilisearch](connectors/meilisearch.md) | Indexes, documents, and tasks in Meilisearch Cloud. Agents search, create indexes, and add documents. | API key |
| [Mermaid Chart](connectors/mermaid-chart.md) | Mermaid diagrams and projects. Agents create, validate, render, update, and repair diagrams. | Sign in with Mermaid Chart |
| [Mintlify](connectors/mintlify.md) | Documentation sites: pages, navigation, configuration, analytics, and members. Agents edit pages and publish. | Sign in with Mintlify |
| [Netlify](connectors/netlify.md) | Teams, projects, deploys, logs, and extensions. Agents can trigger builds and manage site settings. | Sign in with Netlify · Personal access token |
| [New Relic](connectors/new-relic.md) | Run NRQL queries, search entities, and manage alert policies and tags. | User API key |
| [ngrok](connectors/ngrok.md) | Reserved domains, endpoints, tunnels, and tunnel sessions. Agents manage IP policies. | API key |
| [Nhost](connectors/nhost.md) | The Hasura GraphQL schema and tracked Postgres tables. Agents run GraphQL queries and mutations and reload metadata. | Hasura admin secret |
| [npm Registry](connectors/npm-registry.md) | Public npm packages. Agents search packages and read versions, dist-tags, and download counts. | No credential |
| [Oh Dear](connectors/oh-dear.md) | Website monitors: uptime, downtime, SSL certificates, broken links, and status pages. Agents request check runs and snooze checks. | API token |
| [Olostep](connectors/olostep.md) | Web scraping. Agents scrape pages, map a site's URLs, and start and read crawls. | API key |
| [PagerDuty](connectors/pagerduty.md) | On-call scheduling and incident response. Agents work with the incidents, services, and schedules your token can reach. Choose the US or EU service region when you connect. | API key |
| [Postman](connectors/postman.md) | API development and testing workspace. Agents work with the collections and APIs your Postman account can reach. Choose a toolset: Minimal, Code, or Full. Minimal is not read-only; set action permissions separately. | Sign in with Postman · API key |
| [Prisma](connectors/prisma.md) | Prisma Postgres databases, backups, connection strings, and Prisma Console workspaces. | Sign in with Prisma |
| [Pusher](connectors/pusher.md) | Pusher Channels. Agents check channels and their users, and trigger events. | Channels app URL |
| [Railway](connectors/railway.md) | Infrastructure work in consented workspaces, including service, deployment, and bounded log actions when API access is accepted. Live qualification is pending; container commands require separate SSH setup. | Sign in with Railway |
| [Render](connectors/render.md) | Workspaces, web services, static sites, Postgres databases, logs, metrics, deploys, and workflows. | API key |
| [Replit](connectors/replit.md) | Full-stack Replit apps. Agents ask questions about an app, and create or change apps from a prompt through Replit Agent, which can use account credits. | Sign in with Replit |
| [Retool](connectors/retool.md) | Apps, workflows, resources, and organization details. | Sign in with Retool |
| [Rollbar](connectors/rollbar.md) | Error items, occurrences, deploys, and environments. Agents update items. | Project access token |
| [Rootly](connectors/rootly.md) | Incidents, alerts, on-call schedules, services, and retrospectives. | Sign in with Rootly |
| [ScreenshotOne](connectors/screenshotone.md) | Website screenshots and PDFs, page metadata, and Markdown. Agents also check usage. | Access key |
| [Sentry](connectors/sentry.md) | Error and performance monitoring. Agents investigate errors, releases, and production issues. | Sign in with Sentry · User auth token |
| [Shodan](connectors/shodan.md) | Internet host intelligence. Agents look up hosts, resolve DNS and reverse DNS, list crawled ports and protocols, and check API credits. | API key |
| [Shortcut](connectors/shortcut.md) | Stories, epics, iterations, objectives, and docs. Agents search, create, and update them. | Sign in with Shortcut · API token |
| [Statsig](connectors/statsig.md) | Feature gates, experiments, dynamic configs, and segments. Agents create and update feature gates. | Console API key |
| [Stytch](connectors/stytch.md) | B2B organizations and members. Agents search them and create organizations and members. | Project ID and secret |
| [Supabase](connectors/supabase.md) | Deploy Edge Functions and configure Auth and the Data API for a Supabase project. Also listed under Data and analytics. | Sign in with Supabase · Personal access token · Deploy and configure with an access token |
| [Superagent](connectors/superagent.md) | Security platform. Agents review security findings, start red-team reports, and score content and packages. Some actions use credits or delete permanently, so gate them. | API key |
| [Svix](connectors/svix.md) | Webhook applications, endpoints, event types, and messages. Agents create applications and messages. | API token |
| [Trigger.dev](connectors/trigger-dev.md) | Trigger background tasks, inspect runs, replay or cancel them, and view schedules and queues. | Secret API key |
| [Unikraft](connectors/unikraft.md) | Manage your Unikraft Cloud organization: instances, services, autoscaling, volumes, images, certificates, and sandbox commands and files, across 105 actions in five metros. Gate deletions and sandbox commands. | API key |
| [Upstash](connectors/upstash.md) | Redis databases, Vector indexes, Search databases, QStash, Workflows, Boxes, and Blob storage. | Sign in with Upstash |
| [UptimeRobot](connectors/uptimerobot.md) | Uptime monitors, alert contacts, and status pages. Agents create, edit, and delete monitors. | Main API key |
| [urlscan.io](connectors/urlscan.md) | Web page scans. Agents search past scans, read results, and submit URLs for scanning. | API key |
| [Vercel](connectors/vercel.md) | Website hosting and deploys. Agents deploy projects and manage build settings, environment variables, and domains in one Vercel team. Deploys are previews unless production is requested; gate deploys and deletions. | Access token |
| [WorkOS](connectors/workos.md) | Organizations, AuthKit users, SSO connections, and directories. Agents create and update organizations and send invitations. | API key |
| [Zeplin](connectors/zeplin.md) | Design projects, screens, components, and styleguides. Agents post screen notes. | Personal access token |

### Data and analytics

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Abstract API](connectors/abstractapi.md) | Email reputation. Agents check an address's deliverability, sender, domain, and risk. | API key |
| [Adspirer](connectors/adspirer.md) | Paid ads on Google, Meta, LinkedIn, TikTok, and Amazon. Agents analyze campaign performance and wasted spend, research keywords, and create and update campaigns and budgets. Needs an Adspirer account with linked ad platforms. | Sign in with Adspirer |
| [Airtable](connectors/airtable.md) | Spreadsheet-database hybrid for structured team data. Agents work with the bases your Airtable sign-in or personal access token can reach. | Sign in with Airtable · Personal access token |
| [Alpha Vantage](connectors/alpha-vantage.md) | Stock quotes, daily price series, company overviews, FX rates, market status, and news sentiment. | API key |
| [Amplitude](connectors/amplitude.md) | Product analytics: events, charts, funnels, cohorts, dashboards, and experiments. | Sign in with Amplitude |
| [Apify](connectors/apify.md) | Run Apify Store scrapers and automation Actors, read their datasets and key-value stores, and search and fetch web pages. | API token |
| [Apollo](connectors/apollo.md) | B2B contact and company data. Agents search and enrich contacts and companies, manage accounts and lists, and inspect sequences. | API key · Sign in with Apollo |
| [Attio](connectors/attio.md) | CRM. Agents search and manage records, companies, people, deals, lists, and notes. | Sign in with Attio |
| [Baserow](connectors/baserow.md) | Database tables. Agents read fields and rows and create, update, and delete rows. | Database token |
| [Bitly](connectors/bitly.md) | Link shortening and click analytics. Agents read links, QR codes, and click data. The grant covers Bitly's full tool list, including permanent link deletion and Sites publishing, so keep writes and deletes Off. | Sign in with Bitly · API key |
| [Brandfetch](connectors/brandfetch.md) | Brand logos, colors, fonts, and company details. Agents search brands and look them up by domain or ticker. | API key |
| [ChartMogul](connectors/chartmogul.md) | SaaS revenue metrics such as MRR, ARR, churn, and LTV, plus customers, plans, and data sources. Agents create and tag customers. | API key |
| [Clay](connectors/clay.md) | Search and enrich people and companies, query workspace tables, and run Clay workflows. Enrichment and workflows use Clay credits. | Sign in with Clay |
| [ClickHouse](connectors/clickhouse.md) | Columnar database built for analytical queries over very large datasets. Agents query the ClickHouse Cloud service you name. | Sign in with ClickHouse |
| [ClinicalTrials.gov](connectors/clinicaltrials-gov.md) | The clinical studies registry. Agents search studies and read protocols, posted results, and registry statistics. | No credential |
| [CoinGecko](connectors/coingecko.md) | Crypto prices, market data, trending coins, and global market stats. | No credential · Demo API key |
| [CoinMarketCap](connectors/coinmarketcap.md) | Crypto listings, quotes, metadata, global market metrics, and price conversion. | API key |
| [Copper](connectors/copper.md) | CRM for Google Workspace teams. Agents search companies, people, opportunities, and tasks, and create companies and tasks. | Email and API key |
| [Crossref](connectors/crossref.md) | Scholarly works, journals, and funders. | No credential |
| [CurrencyFreaks](connectors/currencyfreaks.md) | Live fiat and crypto exchange rates, currency conversion, and supported currencies. | API key |
| [DataForSEO](connectors/dataforseo.md) | Live Google search rankings, Google Ads search volumes, domain technology stacks, and account balance. | API login and password |
| [Deepnote](connectors/deepnote.md) | Notebooks, blocks, projects, files, schedules, and data apps. Agents read, edit, and run notebooks. | Sign in with Deepnote · API key |
| [Diffbot](connectors/diffbot.md) | Knowledge Graph search, organization and person enrichment, and structured extraction from web pages. | API token |
| [Dreamdata](connectors/dreamdata.md) — **Experimental** | B2B analytics in Dreamdata's Analytics Hub. Agents run saved reports, query audiences, inspect company journeys, and save new reports, audiences, and dashboards. Hidden until the **Dreamdata connector** experimental setting is turned on; it's off by default. | Connect with Paperclip · Sign in with Dreamdata (local OAuth) |
| [Dub](connectors/dub.md) | Short links, domains, analytics, tags, folders, customers, and partner programs. Agents create links and manage partners and commissions. | API key |
| [Enterpret](connectors/enterpret.md) | Customer feedback analysis. Agents ask about feedback themes and pull verbatim quotes with citations, through Enterpret's read-only server. Graph queries start on **Ask first**. | API key (auth token) · Sign in with Enterpret |
| [Figshare](connectors/figshare.md) | Public research articles, collections, and categories. | No credential |
| [Finnhub](connectors/finnhub.md) | Stock quotes, company profiles, symbol search, market status, news, and analyst recommendations. | API key |
| [Folk](connectors/folk.md) | CRM groups, people, companies, and notes. Agents create people and notes. | API key |
| [Gauge](connectors/gauge.md) | AI-answer visibility and content workflows. Agents read brand mentions, SEO, and traffic data for one Gauge organization. Content tools can publish live to your CMS; set publish actions to **Ask first**. | Sign in with Gauge · API key |
| [Geoapify](connectors/geoapify.md) | Geocoding, reverse geocoding, autocomplete, nearby place search, and IP geolocation. | API key |
| [GNews](connectors/gnews.md) | News article search and top headlines. | API key |
| [GSC Wizard](connectors/gsc-wizard.md) | Search performance from Google Search Console, Bing Webmaster, and analytics for the properties you connected in GSC Wizard. Some tools submit URLs for indexing; review those separately. | Sign in with GSC Wizard · MCP key |
| [Hightouch](connectors/hightouch.md) | Reverse ETL. Agents read syncs, sync runs, models, destinations, and sources, and trigger sync runs. | API key |
| [HubSpot](connectors/hubspot.md) | CRM and marketing email. Agents work with contacts, companies, deals, notes, and CRM lists, log email engagements, send single-send marketing emails, and read email statistics, email events, and behavioral events. | Service Key or private app token |
| [IPGeolocation](connectors/ipgeolocation.md) | IP geolocation, time zones, sunrise and sunset data, and User-Agent parsing. | API key |
| [IPinfo](connectors/ipinfo.md) | IP geolocation, hostnames, and ASN details, for one address or a batch. | API token |
| [ipstack](connectors/ipstack.md) | IP geolocation, for one address or in bulk. | API access key |
| [Jina AI](connectors/jina.md) | Read web pages and PDFs as Markdown, search the web, arXiv, and SSRN, and rerank and deduplicate text. | API key |
| [Local Falcon](connectors/local-falcon.md) | Local SEO grid scans, saved locations, campaigns, Falcon Guard monitoring, competitor and trend reports, and Google Business Profiles. | Sign in with Local Falcon · API key |
| [Lusha](connectors/lusha.md) | Search and enrich B2B contacts and companies, check buying signals, and manage prospecting tables. | Sign in with Lusha · API key |
| [Microlink](connectors/microlink.md) | Link previews and page metadata, screenshots, PDFs, HTTP headers, and technology insights for public URLs. | No credential · Pro API key |
| [Mixpanel](connectors/mixpanel.md) | Product analytics for user and event behaviour. Agents work with the events and reports your Mixpanel account can reach. | Sign in with Mixpanel |
| [Neon](connectors/neon.md) | Serverless Postgres with branching. Agents manage projects and branches, run SQL, and inspect schemas, optionally pinned to one project. Use a development project. | Sign in with Neon · API key |
| [NocoDB](connectors/nocodb.md) | Workspaces, bases, and tables. Agents read records and create, update, and delete them. | API token |
| [Numverify](connectors/apilayer-numverify.md) | Phone number validation with carrier and line type, plus supported countries. | API access key |
| [Okara](connectors/okara.md) | SEO and AI visibility audits, Reddit threads, and drafted posts and campaigns across your Okara projects. Sign-in leaves out publishing and ad spend, and write and destructive actions start on **Ask first**. | Sign in with Okara |
| [OpenAlex](connectors/openalex.md) | Scholarly works, authors, institutions, and topics. | No credential |
| [OpenCage](connectors/opencage.md) | Forward and reverse geocoding, plus rate-limit status. | API key |
| [Open Library](connectors/open-library.md) | Books, authors, works, and subjects, plus ISBN lookup. | No credential |
| [Open-Meteo](connectors/open-meteo.md) | Weather forecasts, place geocoding, air quality, and historical weather. | No credential |
| [Open PageRank](connectors/open-pagerank.md) | Domain rank scores, for one domain or many. | API key |
| [People Data Labs](connectors/peopledatalabs.md) | Person, company, and job title enrichment, plus autocomplete and cleaning for companies, locations, and schools. | API key |
| [Pinecone](connectors/pinecone.md) | Vector indexes. Agents query and fetch vectors, check index stats, and upsert or update vectors. | API key |
| [Plausible](connectors/plausible.md) | Website traffic: aggregates, realtime visitors, timeseries, and breakdowns. Read-only. | Stats API key |
| [Polygon.io](connectors/polygon-io.md) | Market status and holidays, price bars, tickers, company details, and news. | API key |
| [Positionstack](connectors/positionstack.md) | Forward and reverse geocoding. | API key |
| [PostHog](connectors/posthog.md) | Product analytics with session replay, feature flags, and experiments. Agents analyse product usage, errors, flags, and experiments. | Sign in with PostHog · API key |
| [Prospeo](connectors/prospeo.md) | Person and company enrichment and search, plus account credits. | API key |
| [PubMed](connectors/pubmed.md) | Biomedical literature. Agents search articles, read summaries and abstracts, and find related papers. | No credential · NCBI API key |
| [Refiner](connectors/refiner.md) | In-product surveys, responses, contacts, segments, and team stats. Agents identify users and track events. | API key |
| [RocketReach](connectors/rocket-reach.md) | Search people and companies, look up their contact details, and check the account. | API key |
| [ScrapingAnt](connectors/scrapingant.md) | Scrape public pages as Markdown or HTML, extract structured fields, and check credit usage. | API key |
| [ScrapingBee](connectors/scrapingbee.md) | Scrape pages as Markdown, text, or HTML, extract fields with CSS or XPath rules, run Google searches, and check credit usage. | API key |
| [SEC EDGAR](connectors/sec-edgar.md) | US public company filings. Agents look up companies, read filings and XBRL financial facts, and search filings. | No credential |
| [Semantic Scholar](connectors/semantic-scholar.md) | Papers, authors, citations, references, and paper recommendations. | No credential · API key |
| [Serper](connectors/serper.md) | Google web, news, image, places, Scholar, and shopping results, plus remaining credits. | API key |
| [SpreadJam](connectors/spreadjam.md) | AI search visibility: analytics, tracked prompts and answers, and opportunities. Some actions publish content or spend credits; write and destructive actions start on **Ask first**. | Sign in with SpreadJam · API key |
| [Supabase](connectors/supabase.md) | Hosted Postgres with authentication, storage, and edge functions. Agents create projects, run database work, deploy Edge Functions, and configure Auth and the Data API, organization-wide or pinned to one project. Use a development project. Also listed under Developer tools. | Sign in with Supabase · Personal access token · Deploy and configure with an access token |
| [Supermetrics](connectors/supermetrics.md) | Marketing and advertising analytics from the data sources linked to your Supermetrics account. Agents discover sources, accounts, and fields, run queries, and manage campaigns, dashboards, and business context. | Sign in with Supermetrics · API key |
| [SurveyMonkey](connectors/survey-monkey.md) | Surveys, questions, collectors, and responses. Agents create surveys and collectors. | Access token |
| [Survicate](connectors/survicate.md) | Surveys, questions, responses, and respondent attributes. | Data Export API key |
| [Turso](connectors/turso.md) | Organizations, groups, libSQL databases, usage, and locations. Agents create and delete databases. | Platform API token |
| [Twelve Data](connectors/twelve-data.md) | Stock, ETF, forex, and crypto quotes and prices, time series, symbol search, market state, and API usage. | API key |
| [Twenty](connectors/twenty.md) | CRM companies, people, opportunities, views, dashboards, and workflows. | API key |
| [vidIQ](connectors/vidiq.md) | YouTube, TikTok, and Instagram research: trends, outlier videos, keywords, transcripts, similar channels, and your connected channel's analytics. Tool calls use your vidIQ AI credits. | Sign in with vidIQ |
| [Visualping](connectors/visualping.md) | Web page change monitoring. Agents read jobs and reports, and create, update, and run jobs. | API key |
| [WeatherAPI](connectors/weatherapi.md) | Current weather, forecasts with alerts, astronomy, time zones, and location search. | API key |
| [WhoisXML API](connectors/whoisxml.md) | WHOIS records, DNS records, domain availability, and credit balance. | API key |
| [Windsor.ai](connectors/windsor-ai.md) | Marketing, analytics, CRM, and warehouse data across the sources you linked in Windsor.ai. Sign-in always includes the provider's delete scope, and some tools change campaigns or budgets. | Sign in with Windsor.ai · API key |
| [World Bank](connectors/world-bank.md) | Country development indicators and country data. | No credential |
| [Zenodo](connectors/zenodo.md) | Open research records, communities, and licenses. Agents search and read them. | No credential · Personal access token |
| [ZeroBounce](connectors/zerobounce.md) | Validate and score email addresses, guess a domain's email format, check inbox activity, and see credits and API usage. | API key |

Google Sheets is the other common home for tabular data; it sits under [Google Workspace](#google-workspace) with the rest of the suite.

### Content and design

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Adobe Creative Cloud](connectors/adobe-creative-cloud.md) | Creative Cloud assets and brand kits. Agents search assets, upload and organize files, license Adobe Stock, create Firefly boards, and render layouts. Stock licensing and generative tools can use plan credits. | Sign in with Adobe |
| [Box](connectors/box.md) | Enterprise file storage and sharing. Agents work with the files and folders your Box integration can reach. | Your own OAuth app |
| [Buffer](connectors/buffer.md) | Social media scheduling. Agents inspect connected channels, draft and schedule posts, capture ideas, and review post performance. A post can go out immediately and deletes can't be undone, so set those actions to **Ask first**. | API key |
| [Canva](connectors/canva.md) | Designs, folders, and assets. Agents search, create, export, and comment on designs. | Sign in with Canva |
| [Cloudinary](connectors/cloudinary.md) | Image and video hosting with on-the-fly transformation. Agents work with the assets your Cloudinary roles allow. | Sign in with Cloudinary |
| [Creative Claw](connectors/creative-claw.md) | AI media. Agents generate and edit images, video, and audio, and manage characters, themes, films, and library assets. Generation spends Creative Claw credits; buying credits and deleting assets, characters, or themes are marked destructive. | Sign in with Creative Claw |
| [Descript](connectors/descript.md) | Video and audio editing. Agents search drives and projects, import media, prompt Underlord to edit compositions, and export or publish projects. Imports, Underlord edits, and publishing can use transcription or AI minutes and create public share links. | Sign in with Descript |
| [DEV.to](connectors/dev-to.md) | Articles, tags, user profiles, comments, and podcast episodes. Agents read them. | No credential · API key |
| [Ditto](connectors/ditto.md) | Product copy and style guides. Agents search approved text, check wording against your style guide, and create, edit, and translate text. Deletes are permanent, so set them to **Ask first**. | Sign in with Ditto · API key |
| [Figma](connectors/figma.md) | Design files. Agents inspect files, nodes, versions, rendered images, and comments, and post comments. | Personal access token |
| [Framer](connectors/framer.md) | Workspaces and projects. Agents list, open, and create projects. | Sign in with Framer |
| [Gamma](connectors/gamma.md) | AI presentations, documents, webpages, and social posts. Agents search decks, themes, and folders, and generate, edit, and export them. Generating, editing, and exporting spend workspace AI credits; an API key needs a Pro or Ultra plan. | Sign in with Gamma · API key |
| [GIPHY](connectors/giphy.md) | Search and browse GIFs, stickers, categories, and trending searches. | API key |
| [Hacker News](connectors/hacker-news.md) | Search stories and comments, and read the front page, items, and user profiles. | No credential |
| [Hashnode](connectors/hashnode.md) | Publications, posts, drafts, series, and comments. Agents create, update, and publish posts and drafts. | Sign in with Hashnode |
| [HTML/CSS to Image](connectors/htmlcss-to-image.md) | Render HTML and CSS into images, manage templates, check usage, and delete images. | User ID and API key |
| [Hygraph](connectors/hygraph.md) | Headless CMS. Agents read the schema, query content and assets, and run mutations. | Permanent auth token |
| [ImgBB](connectors/imgbb.md) | Image hosting. Agents upload images from a URL or as base64 data. | API key |
| [Kitful](connectors/kitful.md) | SEO articles for your sites. Agents read sites, articles, and Google Search Console data and save drafts. Writing an article spends credits and publishing puts it live; both start on **Ask first**. | Sign in with Kitful |
| [MagicPath](connectors/magicpath.md) | Interactive React and TypeScript UI designs. | Sign in with MagicPath |
| [Mediastack](connectors/mediastack.md) | News article search and news sources. | API access key |
| [Mux](connectors/mux.md) | Video assets, live streams, direct uploads, and playback analytics. Agents create assets and live streams. | Access token |
| [NewsData.io](connectors/newsdata-io.md) | Search latest, crypto, and market news, and list sources. | API key |
| [Orshot](connectors/orshot.md) | Brand colors, brand images, and Studio templates. Agents render templates and add brand colors. | API key |
| [Paperclip Notebook](connectors/paperclip-notebook.md) | Publish, find, and share reports, files, and interactive pages with your Paperclip Cloud account. | Sign in with provider |
| [Pixabay](connectors/pixabay.md) | Search and fetch royalty-free photos and videos. | API key |
| [Prismic](connectors/prismic.md) | Headless CMS repositories, custom types, slices, documents, and releases. Agents create and update documents and publish releases. | Sign in with Prismic |
| [Rebrandly](connectors/rebrandly.md) | Branded short links, domains, and workspaces. Agents create and update links. | API key |
| [Sanity](connectors/sanity.md) | Query, create, edit, and publish documents, and work with schemas, datasets, and releases. | Sign in with Sanity · API token |
| [Short.io](connectors/short-io.md) | Branded short links and domains. Agents create, update, and archive links. | Secret API key |
| [Slite](connectors/slite.md) | Knowledge-base docs, channels, collections, and comment threads. Agents search, read, create, and edit docs. | Sign in with Slite · API key |
| [Storyblok](connectors/storyblok.md) | Spaces, stories, components, and assets. Agents create and update stories. | Personal access token |
| [Suno](connectors/suno.md) | Music generation. Agents search and download from your Suno library and generate songs, covers, extensions, stems, lyrics, and remasters. Generation uses credits from your Suno plan. | Sign in with Suno |
| [Templated](connectors/templated.md) | Templates, layers, folders, and renders. Agents create image or PDF renders and delete templates. | API key |
| [TinyURL](connectors/tinyurl.md) | Short links. Agents create, update, redirect, and archive links. | API token |
| [TMDB](connectors/tmdb.md) | Movies, TV shows, and people, plus trending titles. | Read access token |
| [Typefully](connectors/typefully.md) | Social media drafts, queues, tags, comments, and engagements. Agents create and edit drafts and set the queue schedule. | API key |
| [Unsplash](connectors/unsplash.md) | Stock photos, collections, topics, and photographer portfolios. | Access key |
| [Urlbox](connectors/urlbox.md) | Screenshots, PDFs, Markdown, and HTML of public web pages. | Secret API key |
| [Vimeo](connectors/vimeo.md) | Videos, folders, showcases, transcripts, captions, and analytics. Agents read them; changes go through a separate action marked destructive. | Access token |
| [Webflow](connectors/webflow.md) | Visual website builder with a CMS behind it. Agents work with the sites and collections your Webflow roles allow. | Sign in with Webflow |
| [Wikipedia](connectors/wikipedia.md) | Search English Wikipedia, read page summaries and extracts, and browse On This Day. | No credential |
| [Wistia](connectors/wistia.md) | Video projects, media, and account stats. Agents create projects and update media details. | API token |
| [Wix](connectors/wix.md) | Website builder and hosting. Agents work with the sites your Wix account can reach. | Sign in with Wix |

### Commerce and finance

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [AfterShip](connectors/aftership.md) | Shipment tracking. Agents read trackings and carriers, and create, update, and delete trackings. | API key |
| [ExchangeRate-API](connectors/exchangerate-api.md) | Exchange rates, currency conversion, supported currencies, and quota. | API key |
| [Fixer](connectors/fixer.md) | Latest and historical exchange rates, currency conversion, and supported currencies. | API access key |
| [Frankfurter](connectors/frankfurter.md) | Current and historical exchange reference rates and currency conversion. | No credential |
| [Gumroad](connectors/gumroad.md) | Products, offer codes, subscribers, and sales. Agents enable and disable products. | Access token |
| [Marketstack](connectors/marketstack.md) | End-of-day stock prices, tickers, and exchanges. | API access key |
| [Printify](connectors/printify.md) | Print-on-demand shops, products, orders, print providers, and blueprints. Agents create and publish products. | Personal access token |
| [Salesflare](connectors/salesflare.md) | CRM accounts, contacts, opportunities, tasks, and pipelines. Agents create accounts and tasks. | API key |
| [Shippo](connectors/shippo.md) | Addresses, shipments, labels, carrier accounts, and tracking. Agents create addresses and shipments. | API token |
| [Shopify](connectors/shopify.md) | E-commerce platform for online stores. Agents search a store's products and policies and manage shopping carts. You give a store domain; there is no sign-in, and no access to the store's admin. | No credential |
| [Stripe](connectors/stripe.md) | Payments, invoicing, and billing. Agents read customers, invoices, and payouts in the account you connect. | Sign in with Stripe · API key |
| [Ticket Tailor](connectors/ticket-tailor.md) | Events, ticket types, orders, issued tickets, and check-ins. | Sign in with Ticket Tailor |

### AI tools

Services whose subject matter is machine learning, plus the web search and page-reading services agents use to look things up. They are ordinary app integrations with action lists, which is what separates them from the [model providers](#model-providers) below.

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Deepgram](connectors/deepgram.md) | Transcribe audio from a URL, analyse text for summaries, sentiment, topics, and intents, and inspect projects, models, usage, and balances. | API key |
| [Exa](connectors/exa.md) | Public web search and page reading through Exa's keyless server. Two read-only actions; no account or key. | No credential |
| [Firecrawl](connectors/firecrawl.md) | Search, scrape, and parse public web pages. Keyless access offers three read actions; an account adds crawl and research jobs that spend team credits. | Try keyless access · Sign in with Firecrawl · API key |
| [Hugging Face](connectors/hugging-face.md) | Public hub for open machine-learning models, datasets, and demos. Agents search models, datasets, and documentation. The public Hub method needs no account or key, which makes it the shortest connector to try first; sign-in adds private repositories plus repository and job access, so switch its writes off while you learn. | No credential (public Hub) · Sign in with Hugging Face |
| [Parallel Search](connectors/parallel-search.md) | Public web search and page extraction through Parallel's keyless server. Two read-only actions; no account or key. | No credential |
| [Replicate](connectors/replicate.md) | Find AI models, inspect hardware and collections, and run, monitor, or cancel predictions. | API token |
| [Tavily](connectors/tavily.md) | Web search and page extraction using your Tavily account's credits. Read-only. Sign-in needs a public HTTPS Paperclip address. | Sign in with Tavily |
| [Telem.AI](connectors/telem.md) | Web search and page reading across many search providers with one API key. Optional routing, tier, and provider lists. Usage bills to your Telem account. | API key |
| [TinyFish](connectors/tinyfish.md) | Live web search, page fetching, deep research, datasets, webpage monitors, and browser automations. Web automations, deep research, dataset population, and wallet top-ups use TinyFish credits; web automations, dataset population, wallet top-ups, cancellations, and dataset deletion are marked destructive. | Sign in with TinyFish · API key |
| [Weaviate Cloud](connectors/weaviate.md) | Vector database. Agents read cluster metadata, collections, and objects, and create collections and objects. | API key |
| [You.com](connectors/youcom.md) | Hosted web intelligence. The free profile has a reduced read-only tool set; provider limits apply. Setup is unverified. | Sign in with You.com · API key · No credential (free profile) |

<span id="memory-experimental"></span>

### Memory — Experimental

Long-term memory services that agents can store to and recall from across runs. Setup for all of them is hidden until an administrator turns on **Memory connectors** in the instance's experimental settings; the setting is off by default. Turning it off again hides setup only — existing connections keep running.

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Mem0](connectors/mem0.md) | Hosted long-term memory for AI applications. Agents store and recall facts across runs in your Mem0 project. | API key |
| [Zep](connectors/zep.md) | Retrieve temporal graph memory and authorized business context. Needs a Zep project with Memory MCP enabled; project API keys do not work here. | Sign in with Zep |
| [Supermemory](connectors/supermemory.md) | Search and save shared memories, documents, and profiles. You choose which spaces the connection may use. | Sign in with Supermemory |
| [Cognee](connectors/cognee.md) | Build and recall shared graph memory from documents and conversations, using your Cognee Cloud tenant. It runs Cognee's MCP client on Paperclip's runtime host, so a public deployment needs a trusted MCP runtime host. | API key |
| [Honcho](connectors/honcho.md) | Remember conversations and retrieve context about peers. | API key |

See [Memory connectors](connectors/memory-connectors.md) for the experimental gate, provider differences, and what is shared through a connection.

### Model providers

These hold the credential Paperclip uses to run models. They publish no actions and appear in no permission list. See [Agent adapters](guides/org/agent-adapters.md) for which adapter uses which provider.

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Anthropic](connectors/anthropic.md) | Run Claude models. A subscription signs in with your Claude plan; an API key can be scoped and rotated separately. | Claude subscription · API key |
| [Boundless](connectors/boundless.md) | Run abliterated models like DeepSeek Abliterated across Claude, Codex, OpenCode, and Hermes to red-team your own architecture. | Boundless account · US/EU origin |
| Boundless | Run open and frontier models through one API key. Choose the US or EU region when you connect. | API key |
| [GitHub Copilot](connectors/github-copilot.md) | Run agents on your Copilot plan through Paperclip Runner. Model access only, with its own card separate from **GitHub**. | Personal access token |
| [Grok](connectors/xai.md) | Run xAI's Grok models. | Grok subscription · API key |
| [Microsoft Foundry](connectors/microsoft-foundry.md) | Connect an Azure Microsoft Foundry project for model inference, hosted agent sandboxes (BYO AKS), and discovering deployed Foundry agents. | Microsoft Foundry credentials |
| [OpenAI](connectors/openai.md) | Run OpenAI models. | OpenAI subscription · API key |
| [OpenRouter](connectors/openrouter.md) | Run models from many vendors through one credential and one bill. | API key |
| [You.com Inference Router](connectors/youcom-inference.md) | Run models available to your You.com account through the Inference Router. | You.com Inference Router API key |
| [Custom model providers](connectors/custom-model-providers.md) | Use a compatible custom or local endpoint through a supported agent harness. Compatibility depends on the API route. | API key · Endpoint URL |

[Check AI usage](connectors/ai-usage.md) explains provider-supported usage snapshots and reconnect messages. These credentials are separate from [assistant connections (MCP)](experimental/assistant-connections.md), which let an external assistant sign in as a person and work with Paperclip.

<span id="chat-channels"></span>

### Chat channels — Experimental

These give people a place to talk to an agent. They require the **Chat connectors** setting in the instance's experimental settings. It's on by default on Paperclip Cloud; on a self-hosted instance it's off by default, and an administrator turns it on. The GitHub Code Review Bot and Speko are the exceptions: they're available on every instance, with no setting to turn on. Setup connects the provider's app, bot, or voice agent to Paperclip; one connection carries one agent.

| Connector | What you can do | Connection methods |
| --- | --- | --- |
| [Discord](connectors/discord.md) | Mention the agent in a server channel and Paperclip opens a thread, keeping it tied to one task. | Provider app registration |
| [iMessage Photon](connectors/imessage-photon.md) | Message the agent from Apple Messages through a Photon Cloud project. Shared Pro lines carry direct messages; a dedicated line also carries groups you enable. | Provider app registration |
| [Microsoft Teams](connectors/microsoft-teams.md) | Message the agent in a chat, a team channel, or a group chat. Needs a work or school Microsoft 365 organization; personal Teams accounts cannot complete the setup. | Provider app registration |
| [Slackbot](connectors/slack.md#slack-as-a-channel) | Message the agent directly, or mention it in a channel to start a task from that thread. A separate entry from the **Slack** agent tool, with its own credentials. | Provider app registration |
| [Speko](connectors/speko.md) | Talk to an agent by voice from a task, and optionally by phone. Available on every instance, without **Chat connectors**. | Provider API key |
| [Telegram](connectors/telegram.md) | Message the agent through a bot you create with BotFather. | Provider app registration |

## Can't find your app?

The catalog above describes the documented connectors for this release. If the service you want is not in it, these are the paths that exist.

**Check your own instance first.** Your installed version may offer a different catalog, and the methods it offers you depend on whether the instance is enrolled with Paperclip Cloud and whether chat channels are switched on. What the **Plugins** page shows you is authoritative; this page is not.

**Ask for it.** When a search on **Plugins** matches nothing, select **Request plugin/tool** next to **Clear search**. The name you searched for is filled in, and you can add the website. Select **Submit request**, and Paperclip saves the request as a backlog task in your company, titled *Request plugin/tool:* followed by the name, and shows you the task's identifier.

Want to hear back? Tick **Email me when this integration is available** before you submit; the name is then required. There's no address field: Paperclip uses a verified email address it has for you. The confirmation tells you how it went. It says *We’ll email you when this integration is available* when you're signed up, or *Email updates weren’t enabled. A verified email is required.* when Paperclip has no verified address for you. Either way, the request itself is saved.

**Connect it as a custom server.** If the service publishes its own remote MCP server, you can connect it directly without waiting for a catalog entry. It gets the same identity, grant, agent-selection, and per-action controls as a catalog connector. See [Connect a custom MCP server](connectors/custom-mcp-servers.md) for the compatibility requirements and the two ways to supply a URL.

**Add it with a plugin.** Paperclip's [plugin system](administration/plugins.md) is a separate thing from the **Plugins** page in the sidebar. An administrator installs plugins on the instance, and a plugin can add its own connector types to the catalog. Once the plugin is installed and ready, its connectors appear on the **Plugins** page next to the built-in ones. You set them up like any other connector, with the same agent access and action permissions. Each one is filed under the first category it declares; tools from an older plugin that registers them directly go under **Other**. See [Plugins that add connectors](administration/plugins.md#plugins-that-add-connectors), and [Plugin connectors](reference/plugins/sdk.md#plugin-connectors) if you are building one.

**Reach it through an MCP aggregator.** [Arcade, Composio, Executor, and Zapier](connectors/mcp-aggregators.md) each connect to many apps on your behalf. You do not always have to go looking: when an agent needs an app with no native connector, it asks you which of these providers to use, or **None for now**. With Zapier you pick the actions on Zapier's side, which also means the agent cannot exceed them.

**Give the agent a workspace instead.** Some work does not need a connector at all. Anything an agent can do with a shell and a CLI belongs in an execution workspace — see [Connect an agent to a GitHub repo](how-to/connect-agent-to-github.md) for the pattern, and [Add an MCP server to an agent](how-to/add-mcp-server-to-agent.md) for the adapter-level route.

**If the provider gates access.** A few providers review and approve MCP clients before an independently registered one will work. Nothing you do in Paperclip changes that, and the approval has to come from the provider. [Providers Paperclip recognizes but does not list](connectors/recognized-providers.md) names the ones in this snapshot and what each is waiting on.

## What a connection does not grant

Two things surprise people, and both are worth knowing before you connect anything.

**A connector is not a permission.** Connecting Notion does not let every agent edit your Notion. The connection holds the credential; a separate set of choices decides which humans it belongs to, which agents may use it, and which individual actions those agents may call. [How connector access works](connectors/access-model.md) is the short version, and [Set action permissions](connectors/action-permissions.md) is the control itself.

**Most action lists come from the provider, not from Paperclip.** For a connector that talks to a provider-hosted server, the provider publishes the tools. Paperclip reads that list, classifies each entry as read, write, or destructive, and lets you set each one to **Allowed**, **Ask first**, or **Off**. When the provider changes its server, your list changes with it — so the authoritative list of what a connector can do is the one in your own instance, not the one on its page here.

## Shared guides

Use these guides for the controls your connector exposes. Action permissions and review requests apply to agent-tool connections; model credentials and chat channels have different controls.

| Guide | Use it when |
| --- | --- |
| [Share a connector with people and agents](connectors/share-access.md) | Deciding who the credential belongs to and which agents may use it. |
| [Use separate accounts for people and agents](connectors/separate-accounts.md) | One agent needs its own account rather than borrowing a person's. |
| [Set action permissions](connectors/action-permissions.md) | Turning individual actions to Allowed, Ask first, or Off. |
| [Answer a connector review request](connectors/review-requests.md) | An agent is waiting on your OK for an Ask-first action. |
| [Verify a connector and fix a broken one](connectors/verify-and-troubleshoot.md) | Checking a new connection, or a working one has stopped. |
| [Reauthorize, revoke, or disconnect](connectors/reauthorize-and-disconnect.md) | Rotating a credential, removing one person's access, or deleting the connection. |
| [Connect a custom MCP server](connectors/custom-mcp-servers.md) | The service is not in the catalog, or you have a URL or config to paste. |
| [Connect apps through an MCP aggregator](connectors/mcp-aggregators.md) | The app has no native connector, or an agent asked you to pick an external provider. |
| [Connection instructions](connectors/connection-instructions.md) | Saving service-specific instructions an agent should receive with a connection. |

## Related

- [Tool Gateway](reference/api/tool-gateway.md) — what sits between an agent's tool call and the outside service.
- [Providers Paperclip recognizes but does not list](connectors/recognized-providers.md) — the withheld and provider-gated inventory in this snapshot.
- [Add an MCP server to an agent](how-to/add-mcp-server-to-agent.md) — the adapter-level path, which is separate from connectors.
- [Connect an agent to a GitHub repo](how-to/connect-agent-to-github.md) — git and `gh` inside a workspace, which is not the same thing as the GitHub connector.
- [Connections v3 (Apps)](experimental/connections-apps.md) — the storage and authorization foundation these connectors are built on.

## Related guides

- [Connectors catalog on paperclip.ing](https://paperclip.ing/product/connectors/)
