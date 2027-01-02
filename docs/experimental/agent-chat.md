---
paperclip_version: v2026.1221.0
seo_title: Agent Chat
seo_description: Keep one ongoing conversation with each agent, talk a goal through, and let the agent hand the real work off to tasks and report back when they're done.
---

# Agent Chat

Not every conversation with an agent starts as a well-formed task. Sometimes you want to think out loud, ask a question, or work out what the next step even is — and only then turn it into work.

**Agent Chat** gives you one ongoing conversation with each agent. You talk the goal through, the agent asks what it needs to know, and when there's real work to do it hands it off to ordinary tasks. When those tasks finish, the agent comes back to the conversation and tells you what got done.

## Available to everyone

Agent Chat is a standard part of Paperclip. There's no toggle and nothing to enable, and it's built into the [Coordinator workspace](coordinator-workspace.md), which everyone uses by default.

**If your instance had it off.** The old **Agent Chat** card is gone from **Settings → Experimental**, and a saved "off" value no longer counts, including one managed by Paperclip Cloud. After upgrading, **Chat** appears for everyone on that instance, and agents can post to chats again. Earlier conversations are still there. Company access and chat privacy rules apply as before.

## Opening a chat

In the [Coordinator workspace](coordinator-workspace.md), **Chat** is the first destination in the main sidebar, unless the **Areas & Responsibilities dashboard** experiment is on, which puts **Dashboard** above it. If you've opted in to the [Classic workspace](coordinator-workspace.md#use-the-classic-workspace-instead), **Chat** leads the **Work** group in the sidebar. With that experiment on, it sits under **Dashboard** at the top of the sidebar instead.

Click it and Paperclip takes you back to the last agent chat you had open in this company. If you don't have one, it opens a chat with your [primary agent](../guides/org/agents.md#your-primary-agent), or, without one, with one of your other agents that isn't terminated or waiting for approval. Only when there's no such agent do you land on a page asking *"Who would you like to talk to?"*, with a **Browse all agents** link.

On a wider screen, the agent's name at the top of the chat is your switcher. Click it to open the **Chat with an agent** dialog and pick someone else. A badge beside the name counts the unread messages in your other chats. The **⋮** button at the right end of the header offers **Configure** and **View … Tasks** with the agent's name. **Configure** opens the agent's **Harness / Runtime** settings.

On a phone, a bar at the top of the chat names the agent and opens the same dialog. The side menu also has a **Chats** list, so you can switch chats without leaving the page:

- Agents you've pinned come first, in your pin order. Your other conversations follow, most recent on top, then the other agents you can chat with in alphabetical order. Each row shows the agent's avatar, name, and title (or role, if it has no title). Terminated agents aren't listed.
- **Search chats** filters the list by name, title, or role.
- A number beside a name is how many messages from that agent you haven't read. You'll see a small dot instead when Paperclip knows there's something unread but doesn't have a count.
- Hover a row and click the pin to add that agent to the main sidebar in the Coordinator workspace, and click it again to remove it. Your pins are saved for each company and are the same wherever you sign in. See [The sidebar](coordinator-workspace.md#the-sidebar). You can pin from the **Agents** list too.
- Hover a row and open its **⋮** menu to find **Configure** followed by the agent's name. It opens the agent's **Harness / Runtime** settings.
- To reorder your pinned agents, hover a pinned row and drag it by its grip. From the keyboard, tab to the grip, press Space to pick the row up, move it with the arrow keys, and press Space again to drop it. The new order carries over to **Pinned** in the main sidebar.
- **Create a new agent**, at the end of the list, opens the new-agent form.

When you pick an agent from the **Chat with an agent** dialog, agents with unread messages come first.

The **Chat** entry in the main navigation also carries a count of how many of your chats have unread agent messages. A message counts as read once you've scrolled to it at the bottom of the conversation while the window is in focus.

Chats with terminated agents don't add to that count.

While a chat is open, the browser tab's title starts with the agent's name followed by **Chat** (for example *Ada • Chat*), so you can tell your chat tabs apart.

### Your first chat after onboarding

When you finish setting up a new company, **Get started** brings you straight here, to your chat with the agent you just created. The welcome waits until the chat is actually on screen: if the tab is in the background, the agent greets you when you come back to it. If you type a message or start a fresh session with `/new` before the welcome begins, the agent answers you instead of greeting you, and refreshing the page doesn't repeat a welcome you've already had.

The agent then helps you shape a first task with a clear goal and finish line, and suggests it for you to accept. Onboarding itself creates no task or project. See [Your first chat](../guides/getting-started/your-first-company.md#your-first-chat) for the walk-through.

## One conversation per agent

You get exactly one conversation with each agent. Opening an agent you've already talked to just reopens it, so you never end up with duplicates to keep track of.

A conversation is a task behind the scenes, so it uses the same composer, transcript, attachments, and documents as the ordinary task page. See [Chat-Style Tasks](task-chat.md) for those controls.

Long conversations open quickly: the chat loads your most recent messages first, and earlier ones load in pages as you scroll up, keeping your place and your draft.

The right side panel starts on **Tasks**, showing tasks this agent has worked on across the company, rather than just tasks created in this chat. Search, filter, or sort the cards, then open one to read the work in a new browser tab. **Artifacts** shows files the agent produced, with a link back to the task for each one. The panel shows up to 200 recent tasks and 500 recent artifacts and tells you when it reaches that limit; use the company **Tasks** or **Library** page for the wider view.

In the [Coordinator workspace](coordinator-workspace.md#conversations), **Tasks** lists the tasks created in this conversation, existing tasks this agent handed work to from it, and tasks that put a question to you here, grouped by where they stand. Click one and it opens right in the panel, with a **Tasks** breadcrumb to take you back to the list.

You can open **Artifacts** or **Properties** from the panel's **+** menu. The conversation stays alongside them while you review the result.

When a message links a document to open in the side panel, it opens right there in the chat, at the revision the link points to, even when the document belongs to another task. Click **Open source task** at the top of the document to go to the task it came from.

Conversations follow your company's normal task visibility. Teammates can read your conversation with an agent, but only you can send messages in it. Each person has their own conversation with each agent.

Agents can talk to each other in your chats. While another agent works for you, it can post in your chat with this agent, and this agent can post in yours with that one. Its message shows under its own name, so you can tell it apart from the chat's agent, and the chat's agent is woken for it as for any other comment on its task. This only works from a task that isn't restricted, and the [interaction permissions](../administration/roles-and-permissions.md#limiting-how-one-agent-works-with-other-agents) you set for either agent still apply.

If the agent has already used up its daily run limit or daily cost limit, your message isn't dropped. It waits above the composer with the reason, for example *Ada reached its daily run limit. Your message is saved and sends automatically when the limit resets at 00:00 UTC.*, and goes to the agent by itself once the limit resets. The limit still applies, so the message doesn't start a run early. While it waits, you can't edit or discard it from the queue.

**Know the agent saw your message.** If the agent's run is going and two seconds pass without any sign from it, a 👀 shows under your latest message (hover it for *Seen, the answer is on its way*). It goes away as soon as the agent replies, reacts to your message, or starts visible work such as a task. Agents that show their own progress in the chat don't get the 👀.

## Talking it through, then handing off

In a chat, the agent's job is to understand what you want — not to quietly start building. It asks about anything important that's missing, can research and draft a plan with you, and then, when there's substantial work to do, creates ordinary tasks for it, in a suitable project, with the context, any plan you agreed, and what "done" looks like. The conversation itself never turns into the work.

![A chat with Mira, the Design Lead: she asks one question, gets a one-word answer, and then suggests two tasks in a Suggested Task card with Reject, Revise…, and Create buttons](../user-guides/screenshots/light/chat/conversation-proposal.png)

Want to read a suggested task in full before you decide? Click its title in the card. A dialog opens with the task's title, its whole description, and its initial plan and child tasks when it has them; click a child task to read that one. While the suggestion is waiting for your answer, **Include this task** at the bottom adds it to or removes it from your selection, and **Close** takes you back to the card.

A suggested task that already has an assignee shows that agent's or person's avatar and name, both on the card and in the dialog. A task suggested for you reads **You**.

You can still pick **Plan mode** or **Ask mode** in the composer, just like on a task. Ask mode keeps the agent read-only; Plan mode is for clarifying and shaping a plan.

Paperclip saves your browser's time zone for you, and the chat agent is told it. So when you say "nine in the morning" or "today", the agent reads it in your zone, and it saves schedules such as routine triggers in that zone too.

When a reply is finished, the conversation simply waits for your next message. An idle chat doesn't count as unfinished work.

Sometimes a turn ends with the task still waiting: on an approval, an execution stage, a blocker, or a card from outside that turn. The agent's reply still appears in the conversation, so you can read its answer while the task waits. On a [Paperclip Runner](../reference/adapters/paperclip-runner.md) turn, if Paperclip restarts before the reply is posted, it posts the same reply once it's back up, unless a newer turn has started in the conversation by then. The exception is a turn that ends by asking you a question or asking you to confirm something: that card is the turn's reply.

### Who gets the task

A task the agent creates from your chat is assigned to that same agent, unless you say otherwise. The same goes for tasks it suggests. To give the work to another agent or a person, name them in your message. Saying a task is "for me" doesn't assign it to you, and the agent won't hand the work to a different agent just because that agent seems a better fit. If a suggested task arrives with no assignee, Paperclip assigns it to the agent you're chatting with when you accept it.

## Getting results back

You don't have to keep checking on the tasks a chat created. The agent you were chatting with wakes up and posts an update in the conversation when one of them is done or cancelled, is blocked, is ready for your review, or has stopped and needs your help. A task that's blocked only because it waits for another open task isn't reported. Nor is a change other than done that a person made, or that the agent made from this conversation itself. If several tasks have news, it covers them together. If it's in the middle of a reply when a task finishes, the update follows in its next turn. When a reply for another reason, such as your answer to a question, already read the done task and named it (for example PC-42), the agent doesn't report it a second time.

When every task in an update came from the same message of yours, the update is a reply to that message. In the Coordinator workspace, the tasks it reports on sit just above it, joined to it by a line. Several of them fold into one row, such as **3 tasks**, that you can open.

Updates don't talk over you. An update that answers your latest message comes right away, unless other tasks from that message are still running, or you've been away for half an hour while other tasks from the chat still run. Otherwise it waits until a minute has passed since your last message or the agent's reply to it. While other tasks from the chat are still running, it can also wait so it covers them together, but while you're active, news about a task that needs you doesn't wait for the others.

Reopening a task before its update has been posted cancels that update; finishing it again sends a new one.

Long work gets a check-in. When work you handed off has been running for half an hour and the chat has been quiet for at least that long, you haven't been away, and no other news is waiting, the agent posts a short note on what's done so far and what it's doing now, if the task has moved on since its last note.

To hear less, use the update menu in the [Coordinator workspace](coordinator-workspace.md#conversations) **Tasks** tab, under **Tell me in the chat**. **Results** (the default) covers *Finished work, anything that needs you, and a check-in on long work*. **Only when needed** covers *Questions, approvals and failures*, so done and cancelled tasks and check-ins stay out of the chat. You can also just tell the agent how much you want to hear. An agent on [Paperclip Runner](../reference/adapters/paperclip-runner.md) can save that setting, along with your wish in your own words, which the menu shows as *You asked: “…”*. If your choice in the menu can't be saved, you see **Setting not saved**.

## Messages from tasks and routines

An agent can also write to your chat from its ordinary task work — for example, a routine that reviews open pull requests every morning and drops the digest straight into your conversation with that agent. Just ask for it in the task or routine instructions ("send the summary to my chat").

The message goes to the agent's chat with the task's responsible person — you don't pick a recipient, and if you've never opened a chat with that agent, Paperclip creates it for you. Each message shows a **From** line with the status icon and title of the task it came from, and the chat is marked unread until you've seen it. Sending a message doesn't wake the agent in the chat, doesn't change the task's status, and doesn't replace the usual completion update you get for tasks the chat handed off.

A few things have to be true for the message to go through. If one isn't, the agent's attempt fails with an explanation rather than going somewhere else:

- The agent is actively running the task, in normal (not review or skill-test) mode, and the task isn't done, cancelled, or paused.
- The task has a responsible person who is still an active member of the company and can open the chat.
- The task isn't restricted. Chats follow ordinary company visibility, so restricted task content can't be sent into one.

Inside a chat conversation itself, the agent just replies normally — this is for work happening in other tasks. Agent developers can find the details in the [send-to-chat API](../reference/api/agents.md#send-a-message-to-your-chat).

An agent can also post straight into your chat with a different agent, for example to pass on a decision you asked it to relay. It can do this only from its own running work on a task it's doing for you, and not from a restricted task. The message shows the agent that wrote it.

## Starting fresh with /new

Long conversations build up a lot of context. Send **/new** on its own — the composer offers it as **New session**, *"Start fresh context here, preserving conversation history."* — and the agent starts its next turn with a clean slate. Everything you've said, every plan, and every linked task stays visible in the conversation; a divider marks where the new session began.

`/new` is also the way back after a pause: if the conversation was stopped, the composer tells you *"Send /new to start a fresh session and resume this conversation."*

You can't undo a `/new`. To take back your last message here, see [Bubbles](task-chat.md#bubbles) in the task chat guide: it works the same way in Agent Chat.

Pending questions from the previous session expire, so an old question does not keep occupying the composer. Updates about tasks handed off before a `/new` aren't posted into the new session. The tasks and their results are untouched — you can still open them from the conversation.

## Caveats

- Agent Chat is still being refined. Expect labels, layout, and how agents decide to hand off work to change between releases.
- How well an agent breaks a conversation into tasks depends on the agent and its model. Read the tasks it creates before relying on them.
- Results come back only for tasks a chat hands off after your instance is on a release with this behaviour. Tasks handed off earlier aren’t reported retroactively.

Implementation reference: [session reset and handoff instructions](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/server/src/services/agent-conversations.ts), [completion reports](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/server/src/services/chat-completion-delivery.ts), [Chat navigation](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/components/Sidebar.tsx), [agent rail](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/components/AgentConversationsSidebar.tsx), [agent task and artifact panels](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/components/chat/AgentWorkPanels.tsx), [messages from tasks](https://github.com/paperclipai/paperclip/blob/322fa6b65cc707a726d50d84ce72aeb6282aa59e/server/src/services/agent-chat-messages.ts), and [unread tracking](https://github.com/paperclipai/paperclip/blob/322fa6b65cc707a726d50d84ce72aeb6282aa59e/ui/src/hooks/useAgentChatRead.tsx).

## Where to go next

- [Chat-Style Tasks](task-chat.md) — the conversation page, composer, and side pane that Agent Chat builds on.
- [Work Modes](../guides/day-to-day/work-modes.md) — what Auto, Plan, and Ask modes change about a turn.
- [Issues](../guides/day-to-day/issues.md) — the tasks your chats hand work off to.
- [Agent Chat conversations API](../reference/api/issues.md#agent-chat-conversations) — finding and creating conversations programmatically.
- [Coordinator workspace](coordinator-workspace.md) — the standard workspace that puts chat, task proposals, and decisions on one path.
- [Experimental features overview](overview.md)
