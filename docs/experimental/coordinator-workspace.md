---
paperclip_version: v2026.1221.0
seo_title: Coordinator Workspace
seo_description: The standard Paperclip workspace, built around Chat, Tasks, and Inbox, so a conversation leads straight to assigned tasks and the decisions they raise.
---

# Coordinator workspace

Working with agents usually means hopping between surfaces. You talk a goal through in a chat, jump to the task list to find what got created, then open the Decisions queue to answer a question that one of those tasks raised — and by then the conversation that started it all is three clicks away.

The **Coordinator workspace** is the standard Paperclip experience, and it pulls those surfaces into one path. The sidebar comes down to three places — **Chat**, **Tasks**, and **Inbox** — and each one links back to the others. Tasks you start from a conversation show up in that conversation. Questions those tasks raise show up there too, and in Inbox. Answers leave a small receipt you can follow back to the exact work you reviewed.

It is a different presentation of the same records. Your tasks, conversations, documents, and decisions don't move or change when you switch between Coordinator and the Classic workspace.

## On for everyone

There's nothing to turn on. Coordinator is the workspace everyone gets, on new and existing instances, and [Agent Chat](agent-chat.md) comes with it.

**If you had the old experiment off.** The old **Coordinator workspace** switch is gone, and whatever it was set to no longer counts. You land in Coordinator after upgrading, even if you'd never turned it on or had turned it off again. Agent Chat works the same way: a saved or managed "off" value is ignored. If you want the previous interface, opt in to **Classic workspace** below. Your old setting won't do it for you.

## Use the Classic workspace instead

Prefer the interface you had before? You can opt in, for yourself only.

1. Go to **Settings → Experimental**.
2. Find the **Classic workspace** card below the warning, right after **Legacy UI** and before the instance-wide toggles. It reads *"Use the previous workspace instead of the standard Coordinator workspace. This changes your interface across companies on this instance."*
3. Flip the switch. While it saves you'll see **Saving your workspace…**.

A few things to know about it:

- **It's off by default.** Nobody gets Classic until they turn it on.
- **It's yours alone.** The setting is stored for your account and follows you across every company on this instance. As the card puts it, *"Your work and your teammates’ settings stay the same."* You don't need to be an instance admin to change it.
- **Local instances share one identity.** On a local, single-user instance the card notes *"This local instance uses the shared Local user identity."* — everyone using that local board shares the one preference.
- **Coming back is the same switch.** The card says *"Off by default. Turn it off to return to Coordinator."* Your sidebar, Tasks page, and decision queue change back, and nothing you created in either workspace is lost.

Chat is still there in Classic; see [Opening a chat](agent-chat.md#opening-a-chat) for where it sits.

![Larkspoon in the Classic workspace: the sidebar has New Task, Search, Dashboard, and Inbox at the top and the other pages grouped under Work and Org, beside the Dashboard](../user-guides/screenshots/light/coordinator/classic-comparison.png)

Coordinator always uses the chat-style task page and always includes your inbox views in **Tasks**. That means **Separate Inbox + Task List** and **Goals Sidebar Link** on the [Experimental page](overview.md) only make a difference for people in the Classic workspace.

## The sidebar

Your three main destinations sit together in one group, between the **New task** button and **More**:

![The Coordinator sidebar with New task, Chat, Tasks, Inbox, and the pinned Plugins link, the More menu open on the other pages, and Recents listing agents and tasks, with unread tasks in bold](../user-guides/screenshots/light/coordinator/sidebar.png)

- **Chat** opens your conversations with agents. Its badge counts chats with unread agent messages.
- **Tasks** opens the company task list. Hover the row for a **New task** shortcut.
- **Inbox** collects everything waiting on your decision. Its badge counts your open cards in the **Assigned to you** view, the ones meant for you, not everyone's.

Want to hand off work right away? A **New task** button sits at the top, above **Chat**, and opens the usual new-task form.

Looking for something? Click the search icon beside the organization menu, at the very top of the sidebar. It opens the same quick search as ⌘K (Ctrl+K), covering tasks, agents, and projects.

Other pages live under **More**: **Search**, **Dashboard** (unless the **Areas & Responsibilities dashboard** experiment is on), **Projects**, **Routines**, **Library**, **Databases**, **Agents**, **Skills**, **Plugins**, **Audit**, and **Settings**. Hover any of them and click the pin to add it to your pinned links, which sit just after **Inbox** and above **More**. A pinned page leaves the **More** menu, and once every page is pinned, **More** disappears. To take one back off, hover its pinned link and click its unpin icon, and it returns to **More**.

**Plugins** starts out pinned. You can unpin it like any other page.

You can pin agents too, from the chat [contact list](agent-chat.md#opening-a-chat) or the **Agents** list. Pinned agents sit as tiles in a grid at the top of the sidebar, above **New task**. Each tile shows the agent's avatar and name, and a click opens your chat with it. An agent you haven't pinned joins the grid while you have unread messages from it or while its chat is open. Drag a pinned tile to reorder them. Hover a tile for its **⋮** menu, with **Agent profile**, **Agent settings**, and **Pin** or **Unpin**. While the grid is empty, a **Pin agents to top** button lets you pick agents to pin.

Pinned pages keep their own list, in the order you pinned them, and you can drag a row by its grip to reorder it (or use the keyboard on the grip). Your pins are saved on the server for each company, so you see the same pins, in the same order, wherever you sign in. Each company keeps its own list.

If this browser kept your pins itself before they moved to the server, Paperclip copies this browser's pins for a company to the server when it loads your pins there and finds none saved yet. If that copy fails, the sidebar keeps showing this browser's pins with *Couldn’t save this browser’s pinned items, so your other devices don’t show them yet.* Click **Try again** to retry.

Below **More**, **Recents** mixes your recent tasks, your agent conversations, and projects you've opened, newest first. Opening something doesn't reorder the list. A task you open for the first time is placed by when it was last updated, and one that's already listed keeps its place. A project you open for the first time is placed by when you opened it, or by when it was last updated if that's later. This browser remembers the projects you've opened, for you and each company, up to the 50 most recent. What you do on a task's page yourself, such as commenting on it or changing it, moves it to the top. Chats show the agent's avatar and name. The list scrolls on its own, so a long history doesn't crowd the rest of the sidebar. It only appears once it has something to list. To tuck the whole list away, click the arrow beside the **Recents** heading.

Recents lists tasks you've opened or created yourself, and ones you commented on or changed from their page. A task created by a routine you ran by hand shows up too, before you open it. Your Recents tasks are stored on the server for each company, so you see the same list, in the same order, wherever you sign in. A task you archive from your inbox leaves Recents. Done and cancelled tasks stay. When someone else changes a task's title or status, Recents shows the change without moving the task up the list.

If this browser kept your Recents itself before they moved to the server, Paperclip copies up to 200 of the newest to the server the first time it loads your Recents for that company, then removes the copy from the browser. If that copy fails, the browser keeps its list and Paperclip tries again the next time it loads your Recents.

Each task, subtask included, has its own row. A task with something new for you shows its title in bold with a small unread dot.

To keep something from Recents close at hand, pin it. Hover a task, chat, or project row (or move to it with the keyboard) and click its pin button. Pinned tasks and projects join your pinned links above **More**, in the same draggable order as pinned pages.

A pinned item leaves Recents, so it isn't listed twice. Pinning a chat row pins its agent, so while an agent is pinned none of your chats with it show in Recents. Unpin an item and it can show up in Recents again.

Click a project, in Recents or pinned, to open it. That takes you to the [project's chat](../guides/projects-workflow/projects.md#project-chat).

You can pin a project from the **Projects** page too: click the pin button on its row. Click it again to unpin.

On a phone, the bottom bar carries **Chat**, **Tasks**, **Inbox**, and **New task**.

### Open sidebar items with a number key

On a Mac or iPad, the first nine of your own sidebar items each get a number from 1 to 9: the agent tiles at the top first, then your pinned tasks and projects, in sidebar order. Pinned pages such as **Plugins** don't get one. Press **⌘** and the number to open that item, even while you're typing a message. Hold **⌘** for a moment and each item shows its number.

On an iPad, **Ctrl** works as well as **⌘**. In the browser the hints show **⌃** (Ctrl), and in Paperclip added to the home screen they show **⌘**. Press **?** to see the shortcut in the list, as **Open pinned agent, project or task**.

## Conversations

You still get [one conversation per agent](agent-chat.md#one-conversation-per-agent). What changes is how it's laid out.

- To talk to someone else, click the agent's name at the top of the chat and pick them. See [Opening a chat](agent-chat.md#opening-a-chat). Opening a contact doesn't create anything; Paperclip only creates a new chat when you actually send something.
- The side panel starts closed. Open it when you want it, and it remembers the tabs you chose. Whether you leave it open or closed is remembered too, in this browser, for you and each chat separately.
- The panel's **Tasks** tab lists the tasks *created from this conversation* or that the agent sent work to from it, plus the tasks that asked you something in it, newest first, in groups: **Waiting on you**, **Working**, **Idle**, **Not started**, and **Resolved**. **Not started** and **Resolved** start folded. Tasks created from this conversation stay listed even if someone reassigns them. A task that asked you something is a subtask of one of the conversation's tasks, or a task you created outside a chat and assigned to this agent. It's listed while its question waits for you, or if it has asked you something since the conversation started, and it stays listed after you answer. While a question waits for you, the task sits under **Waiting on you**, even if it's done or cancelled.
- Search sits at the top of the tab (*Search tasks or IDs…*), next to the update menu that sets what the agent tells you in the chat, **Results** or **Only when needed**. See [Getting results back](agent-chat.md#getting-results-back).
- Click a task in the tab and it opens right in the panel, with a **Tasks** breadcrumb to take you back to the list.
- A link to another chat in a message shows up as **Chat with** followed by the agent's name, and opens that conversation.

## Turning a conversation into tasks

In the Coordinator workspace, the agent can suggest work before it starts any, so you stay in charge of what gets created. When an agent running on [Paperclip Runner](../reference/adapters/paperclip-runner.md) has a clear outcome and success criteria, it can post a **task proposal**: a **Suggested Task** card with one or more draft tasks. Pick the drafts you want and click **Create**, click **Revise…** to tell the agent what to change, or **Reject** them.

Want to read a draft in full before you decide? Click its title to open it in a dialog with its description, its **Initial plan** when it has one, and its child tasks, which you can click to open in turn. Tick **Include this task** to select it from there, and click **Close** to go back to the card.

![A chat with Mira: after a short exchange, a Suggested Task card lists two draft tasks, both selected, with Reject, Revise…, and Create buttons](../user-guides/screenshots/light/chat/conversation-proposal.png)

A proposal isn't a task. Nothing exists until you accept it. When you do, the card changes in place into compact links to the new tasks, each showing its status, its ID, and **Created**. If you've already told the agent to go ahead and create the task, it can skip the proposal and create it directly. That task shows up as a row with its status icon and title. A row for a task that's running ends in moving dots, and one that's waiting on you says why.

Unless you name someone else, a task created from a conversation is assigned to the agent you're chatting with. See [who gets the task](agent-chat.md#who-gets-the-task).

## Task and decision cards

Decisions follow the task wherever it shows up:

- **Questions in the chat.** When a task created from a conversation, or a subtask directly under one, needs your input, the question appears in that conversation: *"[agent] needs your input on [task]."* You can answer it right there. It's the same question that's in the task and in Inbox, so you only answer it once.
- **Receipts.** Once a decision is recorded, the chat keeps a quiet one-line receipt, such as **Approved**, **Changes requested**, or **Answers recorded**, with the title, the task ID (on wider screens), and how long ago it happened. A request that closed without anyone deciding it, such as one that expired, has its label in italics. Click the line to jump back to the decision in the task, or for an approval, to the approval's own page.
- **Exact review targets.** If you approved a specific revision of a document, the receipt opens that revision rather than the latest one. If that revision can't be found anymore, the task says *"The reviewed revision is unavailable."*

Cards that settle or get accepted animate briefly. If your system asks for reduced motion, they change without the animation.

## Document panels

Documents an agent writes don't take over the thread. A saved plan shows as a compact row with the plan's title, like the [file rows](../guides/day-to-day/artifacts.md#files-in-the-task-thread) in the thread, and clicking it opens the plan in the task's side panel. While the agent is still writing it, a chip reads **Writing** followed by the plan's title instead. Saved plans stay in the conversation in the order they were written. If whoever runs your instance [holds the older cards in place](../guides/day-to-day/artifacts.md#if-your-instance-shows-the-older-cards), a saved plan reads **Open** followed by its title and *in the sidebar* instead.

## The Tasks page

**Tasks** is one place for your own work and the company's. The view menu at the start of the toolbar switches between two groups of views.

![The Tasks view menu open, with the My work views (Mine, Unread, Blocked, Recent, Everything, Archived) above the Organization views (Needs attention, All tasks, Active, Backlog, Done), All tasks checked](../user-guides/screenshots/light/coordinator/tasks-view-menu.png)

**My work** — your personal views. All but **Archived** are the same triage views described in [The Inbox](../guides/day-to-day/issues.md#the-inbox), with their bold unread titles, keyboard shortcuts, grouping, and saved columns. **Archived** uses the same task list as the organization views instead:

- **Mine** — tasks assigned to you or waiting on you. Archive and undo work here, including swipe-to-archive on a phone.
- **Unread** — tasks you touched with new activity. You can archive and undo here too.
- **Blocked** — blocked tasks, grouped by blocker. See [Blocked Inbox](../guides/day-to-day/blocked-inbox.md).
- **Recent** — everything you touched lately.
- **Everything** — tasks, approvals, failed runs, and join requests.
- **Archived** — tasks you archived for yourself. Click **Restore from archive** on a row to bring one back.

**Organization** — the company's task list:

- **Needs attention** — just the tasks that have a decision waiting on you, taken from the same queue as Inbox.
- **All tasks** — every task you can see in the company.
- **Active** — open tasks, running or not.
- **Backlog** — not started yet.
- **Done** — completed and cancelled.

The first time you open **Tasks**, you start on **Mine**, the tasks assigned to you or waiting on you. After that, Paperclip reopens the last view you used in that company. Your choice is saved in this browser, for your account. If you'd picked the older **Inbox** view, it carries over as **Mine**.

A link can choose the view for you. A link that names a view opens that view, and a link that filters the company's tasks opens **All tasks** unless it names an organization view. Either way, that view becomes the one Paperclip remembers. An older link to the Inbox, such as `/inbox/mine` or `/inbox/blocked`, opens the matching view on Tasks and keeps the rest of its address.

In the organization views you can search, filter, and switch between list and board. Paperclip remembers whether you last used list or board, in this browser, for each company and account. The list shows the most recently updated tasks first until you choose another sort, and no column header is highlighted until you do. Status, assignee, and label filters and your sort are kept in the page address, so you can reload or share a filtered list. In **All tasks**, a matching subtask also shows its parent tasks for context once they're loaded. **Needs attention** lists only the tasks with a decision waiting.

Outside **Needs attention**, task rows in the list have an archive button too. It archives the task for you only: the task leaves your Mine and Unread views but stays in **All tasks** and its status views. **Archived** lists the tasks you currently have archived. See [Archive](../guides/day-to-day/issues.md#archive).

The **Assignee** column shows each agent's avatar or person's profile picture beside the name, and unassigned rows have none. Your columns and their order are remembered per person and company.

Every organization view, **Needs attention** included, loads in pages, and so does **Archived**. Click **Load more tasks** to pull in more. The other **My work** views page the same way; see [The Inbox](../guides/day-to-day/issues.md#the-inbox). While you're searching or filtering, more tasks load only when you click the button. If loading more fails, you'll see *"Couldn’t load more tasks."* and **Retry loading tasks**. If a search or filter matches nothing, you'll see *"No tasks match this view"*. **Clear filters** then takes you to **All tasks**, except in **Needs attention** and **Archived**, where it clears the filters and keeps you there.

## Inbox

**Inbox** is where decisions land. It replaces the classic Decisions page while you're in Coordinator. It lives at the same address, `/decisions`, and lists everything waiting on you, from questions and confirmations to agent decisions and reviews.

Coordinator no longer has a separate **Inbox** page under **More**. Those personal views moved into **Tasks**, as described above.

Most items can be resolved right on the card. A task stuck in review with no one to pick it up asks you to **Choose how this task continues**: send it back to work, request changes, or **Mark task done**. Anything that can't be handled in place has an **Open to review** button. Cards tied to a task link back to it.

A card that came from a chat with an agent, such as a question, approval, or decision asked there, links to that chat instead. The link reads **Chat with** and the agent's name, or **Open chat**.

If an agent asks for confirmation more than once on a task, even about different things, you only see the newest ask. Once you answer it, or it expires, the older ones stay hidden, so a card you already approved in chat doesn't come back here. If the newest ask is cancelled or fails instead, the earlier one returns, because nothing was settled. Quality-review confirmations are listed separately.

Three buttons under the toolbar switch what Inbox shows:

- **Needs attention** (where you start) — open requests that are waiting on you.
- **Waiting** — cards you snoozed, and tasks Paperclip will retry on its own after a provider usage limit. Its button shows a count when there's something in it. If **Needs attention** is empty in the **Assigned to you** view but something is waiting, you'll see *"You're caught up."* with how many items are waiting.
- **History** — your [decision history](#decision-history), plus a table of recent failed runs.

Use the toolbar above the queue to narrow it down:

- **Search** your cards.
- Filter by agent (**All agents**) or project (**All projects**).
- Choose whose cards you see (not in **Waiting**). **Assigned to you** shows your own cards, **No owner yet** shows cards nobody has claimed; after a week without an owner they move to **Company alerts**, which also shows company-wide problems. If you can act in the company, you also get **All assignees** and each person by name. Inbox opens on **Assigned to you** until you pick something else.
- Group the cards **By type** (the default, which splits them into **Decisions** and **Problems**), **By task**, **By agent**, or **By project**, or pick **No grouping**.
- Sort the cards **Newest first** or **Oldest first** with the sort button. With [Personalized Decisions Prioritization](../guides/day-to-day/decisions.md#sort-by-what-matters-to-you-experimental) on and a decision model that's enabled, allows background decisions and has a connection, **Needs attention** on **Assigned to you** also offers **Priority** and **Reset learned priorities**. If you haven't picked a sort in this browser, you get **Priority** there. With **Priority** and **No grouping**, cards due for a decision today or overdue come in a **Decide now** shelf, then the rest in a **Prioritized** shelf.
- The **View** menu opens **Archived**, the cards you hid for yourself, and **Decision history**.

Inbox remembers your assignee, agent, project, and grouping choices in this browser, for each company, and opens with them next time. A link that names a view you can open still opens that view. Filters you set in **Waiting** reset when you leave it.

Beside a card's time and **⋯** menu, you can see who it's for: **For you**, **For** and a teammate's name, or **No owner yet**. On a phone, that line sits at the top of the card.

An ownerless request that an agent posted in a task's thread has a **Claim** button, and a card's **Close…** menu (**⋯**) offers whichever of transferring, withdrawing, archiving, or snoozing that card supports. See [Claim, hand off, or withdraw a card](../guides/day-to-day/decisions.md#claim-hand-off-or-withdraw-a-card). On a desktop, when a card points at a document, you can open it beside the queue in a side panel tab.

Once you answer a card, a short receipt replaces it for a moment before it drops off the queue. When someone else handles a card that was meant for you, a note about it shows under **Updates** in **History** while your assignee filter is **Assigned to you**. When your **Assigned to you** queue is empty, with no stale cards, you'll see *"You're caught up."*

### Usage-limit cards

When an agent's provider account hits its usage limit, the repeated attempts don't each get their own card. Paperclip groups them, and the card is labelled **Provider usage limit**:

- Runs on the same account that share a reported reset become one card, such as *"3 tasks paused by the provider usage limit"*. It shows the provider's reset time when one was reported, and when retries are scheduled. Click **View 3 tasks** to see each task, its agent, its retry status, and a **Run log** link.
- Otherwise each task gets one card for its chain of attempts, with its retry status (**Retry scheduled**, **Retry requested**, or **Needs retry**), the number of attempts, and the provider's reset time or *"Reset time unknown"*. When two or more tasks in the same group of the queue have one of these, they're folded under *"N tasks hit usage limits"*. Click it to expand.

While Paperclip still has a retry coming, the card sits in **Waiting**. Once nobody will retry it automatically, it moves to **Needs attention** (a grouped card's title changes to say how many tasks need a retry, such as *"2 tasks need a retry after the usage limit"*). Open the task to retry it; when exactly one task on the card needs a retry, **Open task to retry** takes you there. A usage-limit card clears on its own once its task recovers: a later run for it is running or succeeds, or the task is done or cancelled. Archiving or snoozing the card hides the whole group.

### Decision history

Click **History**, or choose **Decision history** from the **View** menu, to see closed requests, agent decisions, and approvals. It replaces the queue in the main pane, and **Needs attention** takes you back. By default it shows **Handled by me or for me**; pick **Everyone** to include other people's decisions too. You can search it, filter by outcome (**Approved**, **Answered**, **Changes requested**, **Decided**, **Withdrawn**, **Expired**, **Closed with task**, **Cancelled**, or **Handled for me**), agent, or project, group it, and sort it. Each entry links back to its task or approval. Scroll down and click **Load more decisions** to go further back.

History only includes records you're allowed to read. The [Attention API](../reference/api/attention.md#read-decision-history) serves the same list.

Below it, **Recent run history** lists failed runs on tasks you can see, newest first: the task, its ID, what happened afterwards (such as **Task completed** or **Work resumed**) with the reason (**Provider usage limit** or **Failed run**), the agent's run log, and when it was recorded. Click **Show older runs** to go further back. The [Attention API](../reference/api/attention.md#read-recent-failed-runs) serves this list too.

## Caveats

- Coordinator is still being refined, so labels and navigation can change between releases.
- Task proposals depend on the chat agent running on Paperclip Runner. Other agents still hand work off by creating tasks directly.
- Pinned pages, pinned agents, and your last task view are stored in your browser, so they don't follow you to another device.

## Where to go next

- [Agent Chat](agent-chat.md) — the conversations the workspace is built around.
- [Chat-Style Tasks](task-chat.md) — the task page, composer, and side panel.
- [Decisions](../guides/day-to-day/decisions.md) — the decision queue as it appears in the Classic workspace.
- [Attention API](../reference/api/attention.md) — the decision queue, decision history, and your workspace preference over HTTP.
- [Experimental features overview](overview.md)
