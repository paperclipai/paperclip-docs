---
paperclip_version: v2026.1221.0
seo_title: Chat-Style Tasks
seo_description: Read what an agent said and what it actually did in one stream — thinking, commands, and diffs inline, instead of a comment thread beside a transcript.
---

# Chat-Style Tasks

Watching an agent work on a task usually means reading two things at once: the comment thread for what it *said*, and the transcript for what it actually *did*. The interesting part — the thinking, the commands, the diffs — sits off to one side, and once the run finishes you scroll past a wall of it to find the reply.

**Chat-Style Tasks** turns the task detail page into a single live conversation. People and agents get chat bubbles. Everything an agent does between two replies streams inline as it happens — thinking, tool calls, file diffs — and then folds itself away into a one-line summary the moment the turn is done. Properties, the plan, and the task's artifacts move into a side pane you can widen or maximize.

## It's on by default

Chat-Style Tasks started life as an experimental toggle. It's now simply how the task page works — there's nothing to switch on.

If you'd rather have the old page back, go to **Settings → Experimental** and, under **Legacy** (*"These features are going to be removed."*), turn on **Classic Task Interface**. It restores the previous task detail page — the page-level header, the plain comment thread, and the fixed Properties sidebar — and the chat-only features described below aren't available there. The card notes that *"Switching takes effect immediately. No task data is affected."* Like every flag on that page, it's instance-wide. It only restores the old page for people in the [Classic workspace](coordinator-workspace.md#use-the-classic-workspace-instead): the standard Coordinator workspace always uses the chat-style page, though the toggle does change its properties panel.

<a id="an-optional-combined-task-list"></a>

## Inbox and Tasks in one list

In the [Classic workspace](coordinator-workspace.md#use-the-classic-workspace-instead), your inbox now lives inside **Tasks** by default, just as the standard Coordinator workspace [always includes these views in Tasks](coordinator-workspace.md#the-tasks-page). To get the separate Inbox back for everyone on the instance, turn on **Separate Inbox + Task List** under **Legacy** in **Settings → Experimental**. The card reads *"Restore the separate Inbox navigation item and pages in the Classic workspace instead of folding Inbox into Tasks."* It's the same `enableCombinedInboxTasks` setting as before, turned around: turning the card on sets it to `false`.

With the combined list, **Tasks** carries the unread and failed-run badge, and the separate **Inbox** sidebar row disappears. Use the view menu at the top of Tasks (its button shows the current view, such as **All tasks**) to switch between **Mine**, **Unread**, **Blocked**, **Recent**, **Everything**, and **Archived**, or the organization views **All tasks**, **Active**, **Backlog**, and **Done**. Inbox links such as `/inbox/mine` or `/inbox/blocked` take you to the matching view in Tasks.

See the [view registry](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/lib/task-views.ts) and [sidebar behavior](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/components/Sidebar.tsx) for the current mapping.

## What changes on the task page

The thread *is* the page. Open any task and you'll notice:

- The **Chat / Activity / Related work** tab strip is gone. Chat is the only surface, and it fills the center column with its own scroll viewport.
- The breadcrumb, title, and header badges scroll away with the messages instead of staying pinned above them.
- The description, sub-tasks table, Documents, work products, attachments, and workspace sections no longer sit in the center column — the plan and the artifacts live in the side pane instead.
- The work-mode badge disappears from the header. Mode is now something you pick per message in the composer, so a task-wide badge would be misleading.

Everything is still there. It just moved.

## Reading the thread

### Bubbles

Your own messages sit on the right in a solid accent bubble. Everyone else sits on the left with an author header. For an agent that's its icon and its name. For another person it's their name and profile picture, or their initials. So when a teammate comments on the same task, their message looks like theirs, not yours. Want to talk to an agent? On a task, click its name or icon to open your [chat](agent-chat.md) with that agent. In an Agent Chat conversation, the same click opens the agent's overview page instead. The name at the top of a turn works the same way. System notices are quiet. Once a message is sent, its bubble shows its timestamp underneath.

Want to reuse something you wrote? On your own messages, a row under the bubble holds the time, followed by the message's tools: **Reply**, **Add reaction**, and **Copy message**. The row appears when you hover over or tab to the message, and stays visible on touch screens. **Copy message** copies the message's original Markdown.

**Reply to one message in particular.** Click **Reply** on a message, yours or an agent's. The composer shows **Replying to** and the author's name (or *yourself*) with the start of that message, and **Cancel reply** drops it. Your sent message then shows a line with the author's name and the start of the message you replied to. Click the line to jump back to that message.

**React with an emoji.** **Add reaction** offers eight quick reactions: 👍 ❤️ 🎉 😄 👀 ✅ 🙏 👎. Reactions sit under the message as small pills, with a count when more than one person or agent chose the same one. On your own text messages, the pills overlap the bubble's lower edge. Hover a pill to see who reacted, and click it to add or take back your own. If a reaction can't be saved, you see **Reaction not saved**.

Sent something too soon? You can take back your last message. While it's the latest message a person has sent in the thread, an **Undo to this point** icon sits in that row, just before **Reply**. Click it, then click **Undo** in the **Undo to this point?** dialog. Your message goes back into the composer with its attached files, ahead of anything you'd already typed there, and replies to it are removed from the conversation. If the agent is still working, the dialog warns you that it will be stopped first, and Paperclip stops it before undoing. As the dialog says, *"Only the conversation is undone. Files, tasks and anything else the agent changed stay as they are."*

The icon doesn't appear while your message is still sending or queued, for a `/new` command, for a message that came in from a chat channel, or once someone has answered a question or card in the thread since you sent it. It's also on your messages in [Agent Chat](agent-chat.md), and it isn't on the classic task page.

Links stay easy to scan. A pasted GitHub pull request, issue, or repository link shows a short label such as `owner/repo#123` with its own icon, and the full address is in the tooltip. A link you've given your own text keeps that text. A link to one of the task's documents inside a sentence sits in the line as a small chip.

A Mermaid diagram in a message shows as a drawing. Click it to open it in a larger viewer, where you can zoom in and drag it around.

Images stay where they were written. When a message has an image between two paragraphs, the bubble shows it in place, and clicking it opens the gallery. Images that only come at the end of a message, such as screenshots you attached, show in a row under the text instead. A Claude Code agent on [Paperclip Runner](../reference/adapters/paperclip-runner.md) that returns a PNG, JPEG, WebP, or GIF image in its reply gets that image saved to the task's attachments and shown in its message.

An agent's message can contain a Paperclip link on a host the agent invented, such as `https://paperclip/…`, `https://paperclip.local/…`, or `http://localhost/…`. That address wouldn't open for you. So when an agent posts a message on a task, Paperclip turns links like these into relative links when they point at a known Paperclip page or an `/api` path, so they open on the same address as the page you're viewing. The made-up hosts it recognizes are `paperclip` on its own and `paperclip.local`, `paperclip.localhost`, `paperclip.internal`, `paperclip.test`, `paperclip.example`, `paperclip.invalid`, or `paperclip.lan`, along with any subdomain of those dotted names (such as `app.paperclip.local`). Any other loopback link (`localhost` or a name ending in `.localhost`, `127.…`, `0.0.0.0`, or `[::1]`) might be a real app the agent is running, so it only changes when it points at a page under your own company's prefix, never at an `/api` path. Paperclip doesn't change links to other sites, links to your instance's own public address, or links inside code.

Want to know where a pull request stands without leaving the task? Hover a GitHub pull request link for a moment, or tab to it, and a small card opens under it. The card shows the `owner/repo#123` label, a status (**Open**, **Draft**, **Queued**, **Merged**, **Closed**, **Merge conflicts**, or **Status unknown**), the pull request's title, its author, how long ago it was updated, and the pull request's address. **Queued**, in amber, means an open pull request that isn't a draft is waiting in GitHub's merge queue. Paperclip checks the merge queue only when it reads GitHub with a token (see where that comes from below), so without one a queued pull request shows its other status. While the details load, it reads *Loading pull request…*. Once the status is known, the link's icon changes to match it, and open, queued, merged, and conflicting pull requests get their own colour. Every mention of the same pull request on the page shares that status, and Paperclip remembers it for you, so it's there straight away the next time the link shows up, on this task or any other. The link itself still goes to the exact address that was written.

You don't have to hover to get the icons. As links appear on the page, Paperclip fills in the statuses it already saved for you. Once the page has finished loading and gone quiet for a moment, it quietly looks up the missing and out-of-date ones in the background, a few at a time, for up to 200 different links per page. Links past that still work when you hover them. A status stays current for at least a minute. After that, the card keeps showing the last known status until a newer one arrives. Nothing refreshes on a timer. To check a link again once its status is out of date, hover or focus it, or reload the page. What Paperclip saves is kept for you alone, in this company. To read GitHub, Paperclip uses your own [GitHub connection](../connectors/github.md) if you've set one up. The agent working on the task doesn't lend it a GitHub identity. If your company has no GitHub connection set up, it falls back to a company secret named `GITHUB_TOKEN`, `GH_TOKEN`, or `PAPERCLIP_GITHUB_TOKEN`, then to the server's own `GITHUB_TOKEN` or `GH_TOKEN`, which only reads public repositories, and finally to GitHub without a token. If your connection is set up but can't supply access right now, or GitHub doesn't answer, the card keeps the last status Paperclip saved for that link. With nothing saved yet, it just shows the label and address, and the link works as a normal link.

With fast responses on, a short acknowledgement can appear from the agent right after you send, while the agent gets started. If a drafted acknowledgement starts to answer for the agent, for example with a yes or no, a recommendation, a claim about access, or a promise to send something, Paperclip posts *I'll look into this and reply here.* instead. See [Fast responses](../guides/day-to-day/costs.md#fast-responses).

When the agent's answer from the run that picked up your message comes straight after the acknowledgement, the two show as one message, with the agent's work details below the answer. Copying that message copies both. An info button (**Message details**) explains *Paperclip generated the opening acknowledgement while the agent prepared a reply.*

A message you just sent shows as **Sending…** (or **Queued**) until the server confirms it.

When you open a task with a long history, Paperclip shows the original request and the most recent exchange first, so you can start reading straight away. Earlier messages and older run activity sit behind a **More messages** button and load only when you click it. A fresh task with nothing hidden doesn't show the button. New messages that arrive while you have the task open stay in view.

### Turns

Everything an agent does between two replies is grouped into one **turn**. While the run is live the turn is open and streaming — you watch thinking, tool calls, and diffs land in order.

When the run finishes the turn folds itself shut and leaves a single line behind:

> ✓ Worked · 38s · 3 tools · +34 −3 · 12.3k tokens

Parts you don't have data for are simply left out. A run that ended badly reads **Stopped** instead of **Worked**. Click the line to unfold the whole turn again; click it once more to fold it back.

The fold is animated when it happens in front of you, and instant for turns that were already finished when you opened the page — so history loads compact and only live work expands.

### Thinking

An agent's reasoning renders as a quiet block against a left rail. While it streams the header shimmers **Thinking…**; when it settles it becomes **Thought for 12s** and collapses. Click the header to read it again.

When the agent's harness writes short headlines for its reasoning, as Codex does, each one shows as a bullet.

### Tool calls and diffs

Each tool call is one compact row: an icon for the kind of tool, what it did, and the thing it acted on in monospace. A command shows as `$ pnpm test`, and a call about another task names that task by its identifier rather than an internal ID. Paperclip recognises the common families — terminal, search, read, edit, web, delegation, and MCP tools — and gives each its own glyph; genuinely unknown tools get a wrench.

The row also tells you how it went. A command carries an exit chip, grey for `exit 0` and red for anything else, and a row shows how long the call took when the harness reports it. A call that a policy or rule refused reads **Blocked** and gives the reason in red.

Click a row to expand its result. If the call edited a file, the row carries a `+34 −3` count and expands to the diff for that edit, with added lines in green and removed lines in red. A long diff shows **Show 12 more lines**. When a turn's edits ran with diffs like these, the turn ends with a **Changed in this turn** card listing each file and its counts. Open a file there to read its diff, or use **Expand all** when there are several.

Long lines in a diff stay on one line, and you scroll sideways to read them. Click **Wrap** above the diff to wrap them instead, and click it again to turn wrapping off. The same **Wrap** button sits on a routine's **Instructions diff**. Your choice applies to every diff with a **Wrap** button and is remembered in this browser.

Where an agent had to ask permission for a call, the expanded row shows the outcome, such as **Permission allowed**.

### Other activity in a turn

Tool calls aren't the only thing a run does. These get rows of their own, so you can follow along without opening the run log. Most of them come from agents on the [Paperclip Runner](../reference/adapters/paperclip-runner.md), and each appears only when the agent's harness reports it, so other agents may show simpler rows.

- **Web searches** read **Searched the web** with the query in quotes, and the source sites appear underneath as small links. Expand the row for the full results.
- **Model switches** read **Switched models** and name the model it moved from and to.
- **Waits** read **Waiting 30s** with a live countdown such as *12s left*, then **Waited 30s**.
- **Verification checks** read **Check passed**, **Check failed**, or **Check not run**, with the check and its outcome.
- **Subagents** each get a card with their type, description, tool count, and elapsed time. Expand one to read its prompt, tool rows, and result. Subagents started together share a tree with a line like **Running 3 subagents · 1 done**.
- **Hooks and automatic reviews** appear as small rows, so automatic decisions stay auditable: **PreToolUse hook ran**, **Auto-review approved**. A row that stopped the agent is tinted and gives its reason underneath, such as **Auto-review denied** or **PreToolUse hook blocked Bash**. An automatic approval of a tool you can already see folds into that tool's row as an **auto-approved** badge.

### Status chips

A harness also reports on itself: it compacts its context, retries a failed request, or falls back to another model. Those reports stay out of the agent's answer and show as small chips between the activity rows, such as **Compacting context**, **Context compacted**, **Retrying (attempt 2 of 5)**, **Reconnecting**, and **Fell back to** a named model. A retry fades to **Recovered after retry** once the run moves on. Click a chip to read the full message. A provider error that won't be retried shows as a red **Provider error** row with the provider's own message.

If an MCP server can't start, a warning sits at the top of that run, naming the server and the reason — for example **github MCP server failed to start**. Expand it to read *"The agent ran without these tools. Fix the server's command or credentials, then try again."* That's usually the explanation when an agent says it can't reach its tools.

### The live status line

While a run is in flight, the turn's header reads **Working** with a ticking elapsed time, and for an agent on the Paperclip Runner, until the turn shows any activity, its bottom reads **Thinking**. A run that hasn't started yet, with no named reason to wait, shows **Working** for its first 30 seconds and then reads **Waiting to start** instead. When the agent is already running as many tasks as it's allowed, the line says so instead, for example *Waiting for Ada · 3 slots max · 2 of 7 in line · Configure*, and **Configure** opens the agent's settings where that limit lives. A task from a routine reads *Waiting for PAP-5656 to finish* while the routine's earlier task is still open with its run, or *Waiting for another task in this routine to finish* when that task is private. Each of these waits is named once, in the turn's header. If an instance admin has paused new work for maintenance, the turn reads **Waiting for maintenance** instead and starts on its own as soon as the maintenance pause ends or expires — you don't need to retry. If the server is starting up, recovering, or shutting down for a restart, the turn reads **Waiting for server restart** and likewise starts on its own when that's done. The message that started the turn stays in the conversation while it waits.

For an agent on the Paperclip Runner, before the agent itself starts working, that bottom line names the step the run is on instead of **Thinking**. A queued run reads **Getting ready** unless it's waiting for one of the reasons above. Once the run starts, the line can move through **Getting ready**, **Waking up**, **Preparing workspace**, **Restoring session**, **Connecting tools**, and **Starting agent**, with **Resuming session** in place of **Starting agent** when the agent picks up a saved session. A step only shows if it lasts long enough to read, so quick steps are skipped. When the agent's turn begins, the line goes back to **Thinking**.

When the run ends, that line is replaced in place by the folded turn summary — the same spot, so your eye doesn't have to move.

Some states get more than a line. An agent waiting on your approval elevates into a card with the actual choices as buttons, and interruptions, refusals, and truncated runs each get their own marked state.

### Usage

Where the adapter reports it, a second-tier readout shows concrete progress rather than a spinner: context used out of context size with a percentage and a small fill bar, input and output tokens, and cost in dollars. It's deliberately understated so it never competes with the conversation.

### Cards and markers

Plan confirmations, questions, and suggested-task cards stay inline in the thread, in the place in the conversation where they happened, with their accept and reject buttons intact. A confirmation that has since expired demotes to a plain divider — superseded asks are history, not something to act on.

![A question card on LAR-24, the first of three questions: Monthly price for the Family plan, with three price options, $11.99 badged Recommended, and Cancel and Next buttons](../user-guides/screenshots/light/task-chat/question-card.png)

Confirmation prompts render as Markdown, so links, emphasis, code, lists, and paragraph breaks come through as written, and you can click straight through to whatever you're being asked to review. That applies to the card above the composer, the cards on the classic task page, checkbox confirmations, and receipts you can expand afterwards on the chat-style task page. An image in a prompt shows as a text reference (*Image:* followed by its name and address) rather than the picture itself, and a diagram shows as its source text.

When a plan document is written or revised, a divider marks the spot: **Plan created**, or **Plan updated · rev 3 — see the Plan tab**.

Other documents get a card in the thread for each revision that's created, updated, or restored, showing its revision number. Click it to open that revision. Several saves in the same run, or by the same person within a minute, share one card for the last of them.

When an agent on the Paperclip Runner proposes a plan from its harness's own planning step, you get to decide on it. A **Writing plan** card streams while the plan is drafted, and a one-line **Proposed a plan** row stays in the turn. Paperclip saves the plan as the task's Plan document and shows a *Review plan revision 1* card asking *Do you accept this plan?* with **Approve plan** and **Request changes**. Approving wakes the agent to carry on. Requesting changes needs a reason, and the agent receives it. The reject button on any plan confirmation, such as **Request changes**, opens a revision note too, even on one an agent wrote itself without asking for a reason. There the note is optional, so you can always send a plan back and say what to change. Afterwards a receipt records **Approved Plan v1** or **Requested changes to Plan v1**, with your reason. If a newer revision is saved before you decide, the old approval and its pending count disappear from the composer, so you can't approve an out-of-date plan.

The same card appears when a Plan-mode agent saves its plan another way, for example by writing the Plan document with a tool. When the run finishes successfully and no card or open question covers the agent's latest revision yet, Paperclip opens the card itself, with the same **Approve plan** and **Request changes** choices. A waiting card for an older revision is withdrawn at the same time, and your other pending cards stay answerable. See [Work modes](../guides/day-to-day/work-modes.md#how-it-behaves).

Several images from the same run share a compact thumbnail grid instead of one full-width card each, and new images join the grid as they arrive. Click a thumbnail to open the gallery.

When an agent saves a new company skill during the task, a **Skill created** card marks the spot with the skill's name and description. Click it to open the skill in its own side-pane tab — see [Skills your agents create during a task](../guides/org/skills.md#skills-your-agents-create-during-a-task).

If you answer a card while the agent is still mid-run, your response waits in the queue above the composer until the run ends — or until you **Steer** or **Interrupt** to deliver it sooner. See [Answering a card while the agent is still working](../guides/day-to-day/issues.md#answering-a-card-while-the-agent-is-still-working).

### Timers

An agent can set a timer to come back to the task or chat later, for example to check on a deploy in an hour. A task can have several timers at once. When a timer's time comes and the task is assigned to an agent, Paperclip wakes that agent with the note the timer carries.

Each timer leaves a quiet line in the thread at the point it was set: **Scheduled**, the time it fires, and its name. Use **Reschedule** to pick a new time (it has to be in the future, or you see *Pick a future time.*) or **Cancel** to call it off. Once it has gone off, the line reads **Done** with its time, or **Cancelled**.

While any timer is waiting, a small clock with a count sits at the top of the page. Click it for **Scheduled timers**, where each one has **Run now**, **Reschedule**, and **Cancel timer**. The same list appears as **Scheduled** in the task's properties. In a chat, only you and the chat's agent (or the agent it's assigned to) can see and change its timers. Agents and scripts can manage timers through the [timers API](../reference/api/issues.md#task-timers).

### Scrolling

The thread follows new content while you're at the bottom, and stops following the moment you scroll up. Instead of yanking you back down it shows a small round **Scroll to latest** button; click it and the thread glides back to the bottom and resumes following. Scrolling during that glide cancels it and leaves you where you are.

## The composer

The composer sits pinned at the bottom of the thread: a text box over a row of controls.

On a task page, an empty composer can shrink to a single line: the **+** button, a text box that reads *Send a message*, and an avatar for the assignee. Click or tab into the text box and it opens up to its full size. It shrinks back when you press **Escape** or move focus out of it with nothing typed. It stays full-size while you have a draft, Plan or Ask mode is picked, you're editing a queued message, the task is paused, or an error is showing. **New Task** always uses the full-size composer.

**Pick a mode per message.** Messages run in **Auto mode** — the agent makes changes and runs the work — unless you choose otherwise. Click the **+** button on the left to open the **Add** menu, where you'll find two other modes:

| Mode | What it does |
| --- | --- |
| **Plan mode** | Plan before acting |
| **Ask mode** | Answer without changes |

Pick one and a tinted chip appears next to the **+**, so you can see what this message will do. Plan and Ask can't both be on — picking one replaces the other. Click the chip to remove it and go back to Auto mode. If you'd rather stay on the keyboard, press **⌘+.** (Ctrl+. on Windows and Linux) or **Shift+Tab** in the text box to cycle through the three modes.

The placeholder text follows your choice, so you can tell at a glance what will happen — *"Work with Ada"*, *"Plan with Ada — shapes the plan doc, no code changes…"*, or *"Ask Ada a question — read-only, nothing runs…"* (shorter on a phone). The mode is applied when you send, not when you pick it.

**Attach files** with **Files and images** in the same **Add** menu, by pasting them, or by dropping them anywhere on the screen. As you drag, an overlay says **Drop files to attach**. A dialog open on top takes the drop if it has a composer, so a new-task dialog over a task page gets the file, not the task behind it. A markdown editor, attachment area, or the Artifacts panel keeps any file you drop directly on it. The overlay doesn't appear while the task is paused, a queued message is being edited, or the composer is sending or disabled. Each file becomes a chip that reads *Uploading…* and then *Attached*, with a thumbnail for images, and a link to it is added to your message. When the agent's runner supports it, the menu also offers **Goal** (*"Keep pursuing"*) to give the agent a goal to keep working toward.

Click an attached image's thumbnail in the composer to see it larger before you send.

**Choose who answers, and how hard they think.** The selection control on the right has separate targets: click the agent name to choose the assignee, or the model label to choose the model and effort. These settings apply when you send this message. When an agent has handed the task to you, the assignee starts on the agent that most recently assigned it to you, so your reply goes back to it.

- **The assignee.** Click the name to search your agents by name, role, or harness (Claude Code, Codex, and so on), or choose **No assignee**. Picking someone else hands the task to them along with your message. Sending to an agent on a task that's `done`, `cancelled`, or `blocked` reopens it.
- **Model.** Choose the exact model for this message from the list, or type in **Search or paste a model ID** to use one that isn't listed. Leave it on the harness default if you don't mind which.
- **Effort.** A slider sets how much effort the model puts in — from **Off** or **Minimal** up to **Extra High**, **Max**, or **Ultra**, depending on the model. It only offers the levels that model and its engine actually support, so you won't see a control the agent would quietly ignore. Supported Codex configurations also offer a **Fast mode** toggle.

Up to five assignees you've picked recently in this company come first in the assignee list. Paperclip remembers them in this browser.

Clicking the model label opens the picker straight on **Choose model**, the model list. Once you pick a model, the picker moves on to the effort slider. **Back to selection** takes you there without changing the model.

While the picker is open, its button reads **Select model** so it doesn't jump around as you drag the slider. It shows your choice again once you close it. The effort slider includes **Default** as well as the supported levels. **Reset to agent default** puts the model, effort, and Fast mode back to how the agent is configured. Agents that don't let Paperclip pick a model — ones that run a command, call an HTTP endpoint, or route through a gateway — say so in the picker instead of showing a model list. On a phone, the picker opens full-screen.

**Questions wait above the composer.** When an agent asks a question, wants a confirmation, or has something for you to review, its card appears above the text box. If several need a response, the **pending** control lets you move between them. To get a card out of the way without dismissing it, use the arrow button beside its **×** to collapse it to its title bar, and the same button to expand it again. The composer stays usable underneath. When a confirmation asks you to review one of this task's documents, the document's name on the card is a link to that document. A plan review doesn't get that link.

**Work through a batch of approvals.** When more than one card is waiting, the card's header shows where you are, such as **1 of 3**, with previous and next arrows beside the **3 pending** button. While the card is expanded, a numbered strip under the header lists every waiting card, so you can jump straight to one. A tool action is usually listed by its app and action, separated by a dot. When several share that name, each also shows a snippet from its preview when the preview has one, so you can tell them apart. Approve or decline a card here and the next waiting card opens. An agent can ask for several tool actions in one run, and it's woken once after you've decided all of them and its run has ended, rather than after each one.

**Destructive actions take one approval.** A tool action marked destructive has no **Always allow** option. When it also needs a board approval, approving it on the card approves that too, and declining it declines both. If you aren't allowed to approve it, the card explains that you don't have permission to approve this destructive action.

**Answer in your own words, with screenshots.** Each question on an agent's card takes its own answer. When a question with choices allows a written answer, pick **Other** (or the agent's own name for that choice) and type it in the box that opens. The answer box has an **Attach image** button, so you can add a screenshot or paste or drop one in. Your screenshots stay in your browser until you submit, and upload when you send your answers. A question with rules for its answer, such as a pattern, a length limit, or a number, gets a plain text box instead. Once you've answered, your reply shows in the conversation as **Answered questions**, listing each question with your choices and your written answer. Click a screenshot there to see it larger.

If an answer doesn't match the format a question asks for, the form tells you to *Use the requested format.* Some formats are only checked when you submit. If the answer is turned down then, the form goes back to that question with the same message.

Questions and other cards behave a little differently when you'd rather not deal with them right now:

- **A question you dismiss moves into the conversation.** It stays where it was asked as a compact **Unanswered question** entry, and its form and pending badge leave the composer. The same happens when you just send a newer message instead of answering. Either way the question isn't answered or rejected — open the entry whenever you're ready, and the original form comes back with any answer you'd started. Your dismissal is remembered for you on that task, so reloading the page doesn't bring the form back. A new question from the agent still opens its own form.
- **Confirmations, reviews, and suggested tasks move into the conversation too.** Dismissing one clears its form and pending badge from the composer and leaves a compact entry in the feed — labelled with the card's title, or **Review request** / **Suggested tasks** — that you can click to reopen. Dismissing doesn't answer, accept, or reject it, and it doesn't wake the agent. Paperclip saves the dismissal on the task, so it sticks after a reload and for everyone else looking at the task. Sending an ordinary message closes the card's form as soon as the send starts, and the card stays in the feed so you can open it and decide later. The send doesn't record a decision: the card stays pending until you answer it, unless the agent set it up to be replaced by your next reply. Once the send succeeds, your browser remembers the form as closed, so a reload doesn't bring it back. If the send fails, the form comes back, unless you've moved to another card or a newer one has opened.
- **A request from the running harness stays in the feed as well.** Dismissing a live request that the agent's runtime raised leaves the same kind of compact entry, but that dismissal is only remembered in your browser.

Moving on from a question also tells the agent you've moved on. Once you've sent a newer message, the old question counts as history: the agent won't keep reminding you to answer it, and it can finish the work you asked for without waiting on that answer. You can still answer the old question afterwards — it won't reopen the task or wake the agent. Approvals, permission and credential requests, review stages, and newer questions still hold the task until you deal with them.

Dismissing a confirmation or review works the same way: the agent treats it as deferred and won't ask you for it again, and an ordinary dismissed card no longer stops the task from finishing or blocks a retry. When the task completes, a dismissed card that isn't a question expires. Dismissal is never an approval, though. A dismissed request for a tool action, a credential, a connection, or a plan sign-off, or one whose approver was set by company or review policy, keeps holding the gated work until someone actually decides it.

**Follow the agent's plan.** When the agent keeps a step-by-step plan during a run, it docks above the composer as a card. The header shows the current step and a count like `2/5`, above a progress bar, and the list marks each step done, in progress, not started, blocked, or failed. Plans of more than seven steps show the steps around the current one, with **2 earlier steps done** and **+3 more steps** to reveal the rest. The card collapses once every step is done (**All 5 steps done**) and disappears when the run ends. A one-step plan shows only the header, and so does any plan while a question or approval needs you. On a phone the card starts collapsed. Without a plan, the same spot can show a count of the files changed so far.

**Queued messages.** A message you send while the agent is mid-run waits in the queue above the composer. Each row shows its Markdown formatted rather than as raw text, with small previews of up to three attached screenshots (and a count of any more). Your screenshots leave the composer as soon as you send, and come back with your text if the message can't be saved. **Steer** pushes it into the run that's going now, and **Interrupt** stops that run and starts a fresh one with your message. If the run can't take steering right now, because it's still preparing or its runner doesn't support it, the message offers **Interrupt** instead. Either way your message shows up in the conversation straight away. If it can't be delivered, it goes back into the queue with an error explaining why, so nothing you typed is lost. A long queue scrolls inside its own strip, so it never covers the conversation.

A message someone else queued, whether a teammate or an agent, shows their avatar next to the text. Hover over it or tab to it to see their name.

**Change your mind before it goes out.** Your own queued messages stay yours to remove until they're sent, except ones held back by the agent's daily limit, which are read-only. To rewrite one, open its **…** menu and choose **Edit message**. The text moves back into the composer, which reads **Editing queued message**, and the send button becomes **Save queued message**. To drop one, click its trash icon (**Discard queued message**). A queued answer you gave to an agent's card can't be edited, but you can discard it the same way, and it then isn't delivered to the agent. If you're a board user, you can also discard a message an agent queued on the task, for example to stop its follow-up from starting more work. A message another person queued stays theirs, so that icon is greyed out for you. Once a message has started going to the agent, it's too late: the row stays, with *Too late to discard: this message is already being sent.*

If the queue changed in another session, say in a second tab, before this page caught up, your edit isn't saved. The composer keeps your text and tells you why underneath it: *The queue changed in another session. Your edit is still here; save again to apply it to the latest queue.* If the message you were editing has meanwhile been sent or removed, the note reads *This queued message was already sent or removed. Your text is still here; you can queue it as a new message.* Once that message has left the queue, the composer reads **Queued message changed** and the send button becomes **Queue as new message**. The note clears when you save again or stop editing.

A [Paperclip Runner](../reference/adapters/paperclip-runner.md) run that's still preparing doesn't need to be interrupted for your own plain messages, the ones without attachments, when the run is working for you. It takes them into its first turn, and they drop out of the queue view while that turn starts. Once that turn has started, they stay in the conversation as part of that run. They don't come back to the queue with a **Steer** button later, for example after you steer another message into the same run. If the run ends before its first turn gets going, they come back to the queue. If every queued message is one of those and you click **Interrupt** before that turn starts, the run isn't stopped and its setup isn't thrown away. The queue note reads *"The agent is still starting. These messages will be included in its first turn."* This doesn't apply to Agent Chat conversations or to card answers.

If the run stops before your queued messages go out, they stay in the queue and the button on them reads **Send** instead of **Interrupt**. Click it when you're ready to continue — the messages and their attachments go to the agent as you wrote them, and nothing starts until you do. If the task can't take them yet, they stay queued with a short note under the queue explaining the wait — by default *"Messages are still queued. They will send when the task is ready."* And if a run was stopped before it really got going, the conversation offers **Retry**, or you can just send a new message to start a fresh turn.

If the agent, its project, or the company is paused, or a budget pause that isn't a reached hard stop is in place, your message isn't dropped. On a task that has run before, it's normally delivered after the hold lifts. On a task that has never run, it stays in the task, which starts once the hold lifts. See [Messages sent during a pause](../how-to/debug-stuck-heartbeat.md#22-messages-sent-during-a-pause).

**Messages join the running turn.** You often don't need to click **Steer**. When the current run can take steering, a message you send goes into that turn on its own, one message at a time. It shows in the conversation rather than in the queue.

A message joins the running turn only when all of these are true:

- The run is on Paperclip Runner and can take steering right now. That covers native Codex and OpenCode, and Claude, Pi, Grok Build, and Google Antigravity.
- You wrote the message yourself, so you could edit it.
- It's an ordinary message: not `/new` or `/swarm`, and not a saved card response.
- You aren't editing it.

If delivery fails, the message waits in the queue instead.

A message with files attached can join the running turn too. Paperclip hands its files to the run along with your text. One run takes up to 100 files, 2 GB in all, this way. If the files can't be handed over in time, delivery fails and the message waits in the queue.

**See when the agent got your message.** While that run is still going, a message that joined it shows a note before its time: **Delivered** once the run has taken it, then **Seen by** and the agent's name once the agent has picked it up.

**Monitor notices step aside during a run.** While a run is active on the task, the [monitor](../guides/day-to-day/issues.md#the-issue-detail-sidebar) banner under the task title and the monitor strip above the composer are hidden. They come back after the run, if the monitor is still waiting for its next check.

**Choose a project when you create the task.** **New Task** uses the same composer, with a **Project** picker above the text box. Search by project name, choose a recent project, or select **No project**. Model and effort are part of the task's initial run settings; the project is a property of the task, not a per-message override.

**New tasks start with your last model and effort.** When you pick a model or effort for a new task, Paperclip remembers your choice in this browser for that agent. Your next new task for the same agent starts with it.

**Mention a task.** Type `@` and at least two characters of a task's number or title, and the picker searches the company's tasks for a match. The task you're on isn't offered. Until the first matches arrive, the picker reads *Searching tasks…*, and if the search fails, *Couldn’t search tasks. Try typing again.* A mentioned task shows its status icon in the text box. Hover it or tab to it for a preview with the task's number, status, title, and assignee.

**Press Enter to send**, and **Shift+Enter** for a new line. ⌘+Enter (Ctrl+Enter on Windows and Linux) also sends. When an autocomplete menu is open, Enter can pick an item from it rather than sending. If your instance would rather keep plain Enter for new lines, an admin can turn on **Command/Ctrl+Enter to Submit** in **Settings → Experimental**. Enter then adds a new line, and only ⌘+Enter or Ctrl+Enter sends, in task replies and new tasks alike.

**On a phone, Return adds a new line.** When the screen is 767 pixels wide or narrower, or the device's main pointer is a touchscreen, the composer behaves as if **Command/Ctrl+Enter to Submit** were on, whatever the setting says. Tap the send button, or press ⌘+Enter or Ctrl+Enter on an attached keyboard, to send.

**Lists keep going.** In a bulleted or numbered list, **Shift+Enter** starts the next item (plain **Enter** when **Command/Ctrl+Enter to Submit** is on), **Tab** indents the item, and **Shift+Tab** moves it back out. Press the same new-line key on an empty item to move it out a level, or to end the list when it's already at the top level. Outside a list, Shift+Tab still switches modes.

### Stop, pause, and resume

While the task has a live run, an empty composer shows **Stop** to people who can manage task controls. You don't have to wait for the agent to start: **Stop** appears as soon as you send, while the run is still getting ready. Click it to stop the agent's current run. To pause the task's work instead, use **Pause work** (**Pause subtree** on a parent task) in the task menu. When you type text or add an attachment, the main button changes back to Send and a **Stop** button stays beside it, so you can stop the run without losing your draft. The keyboard send shortcut never invokes Stop.

**Stop** also shows while the task's run is queued and hasn't started yet. Stopping then cancels that queued run, sets an **In Progress** task back to **Todo**, and the agent moves on to its next task. See [Tasks waiting in an agent's line](../guides/day-to-day/issues.md#tasks-waiting-in-an-agents-line).

Paperclip waits for affected runs to stop. If stopping cannot be confirmed, you get an inline error; a saved pause by itself is not proof that the provider stopped. Cancellation remains a separate task-menu action.

Once paused, an amber **Task is paused.** or **Subtree is paused.** panel replaces the task's input controls. Your text and attachments remain in the draft. Use **Resume task** or **Resume subtree** before sending another message. If the pause comes from an ancestor, the button takes you to that ancestor.

Resume releases the hold. You can optionally wake eligible agents. **Wake affected agents** counts only agents assigned to a task that is to do, in progress, or in review, and the checkbox is off when there are none. Blocked, backlog, and unassigned tasks are unpaused but don't start, and the resume dialog warns you about this. Paperclip also checks each task again when it wakes agents, so a task that's since been closed, or that is still held by another pause, stays idle. A task with uncertain execution outcomes needs recovery first; trying to wake it keeps the pause in place and explains what to review. Releasing without waking agents is still available. If the release succeeds but a wake fails, the page says that the pause was released and identifies the startup problem.

### When a run needs attention

**One short status line, not a wall of warnings.** Sometimes a run stops for a reason Paperclip can repair by itself, such as a lost process or a workspace that didn't save cleanly. In that case the Chat tab shows a single quiet status line instead of stacked recovery, failure, and saved-message warnings:

- *Trying again in 30s…* (or in minutes, for a longer wait) while Paperclip has an automatic retry lined up. Your saved work and messages are kept while it repairs things.
- *Couldn’t finish this attempt. Your message is saved.* once Paperclip has stopped retrying on its own.

The retry countdown stays quiet. When Paperclip has stopped retrying, the line gets a lightly tinted panel with an error icon, so you can spot that it needs you. A failure the model provider reports (a rate limit, a sign-in problem, an unavailable model and so on) shows as a banner naming the provider and the reason instead, even while a retry is lined up. The banner is red unless Paperclip is retrying on its own.

![A red banner on LAR-28: cursor: Sign-in required, saying the Cursor API key was rejected and to reconnect Cursor or update CURSOR_API_KEY, with Failed before work started and the buttons Sign in to AI account and Retry](../user-guides/screenshots/light/issues/run-failure.png)

When the provider's message gives a reset time in UTC, such as *resets 3pm (UTC)*, the banner shows that time in your own time zone instead.

If you can manage recovery on the board, the line also has a **Retry** button. Click it to have Paperclip try the task again, picking up the saved messages and the work the agent already preserved. Each click counts as a new request, so if the automatic retries had run out, Retry gives recovery a fresh set of attempts. If nothing seems to happen, the line changes to *Taking longer than usual…*. Your request is still saved, so clicking **Retry** again won't start a second attempt. Retry also won't start anything extra if the task has already moved on since you looked, for example because a newer run started or the task is done. Then the line says *This attempt was already replaced, so Retry did not start new work. The task now shows its current state.* When **Retry** is offered during a countdown, clicking it starts the lined-up attempt straight away, and if it can't start yet, the line says why. When Paperclip refuses a **Retry**, the line shows why.

**A task Paperclip is continuing stays working.** After a provider error such as a temporary 503, or a server swap, Paperclip often continues the task by itself in a fresh run from saved work. That can take a while. Until the new run starts or Paperclip hands the task to you, the line offers no **Retry** and shows no failed attempt; while Paperclip waits to check again, it counts down to the next try, or, when the model provider reported an error, shows that error and says Paperclip will retry automatically. If the new run has waited 15 minutes behind the agent's other work, the line reads *Waiting for the agent to finish other work. Paperclip continues this task by itself.* and offers **Move it forward now**. That moves the waiting run up the agent's line without starting a second one.

When the stop needs an approval, signing in again, picking a model the provider accepts, or resuming paused work, the matching card or notice in the thread asks you, and this line stays hidden unless the model provider reported the failure. A budget hard stop is the exception: the line stays visible, and after an attempt has run it reads *Couldn’t finish this attempt. Your message is saved. It is waiting for the budget to allow new work. Raise the budget in Costs.* Once the budget stop is resolved with **Raise budget & resume**, Paperclip files a Retry for the stopped work without another click. A model rejected by the provider reads **Model unavailable**: choose a supported model or clear the task's model override, then click **Try again** on that row. Paperclip checks the model before it starts anything. If the rejected model is still selected, no run starts, and a **Model still unavailable** message tells you which setting to change, for example *The provider rejected the model "…", and it is still selected. Change or clear this task's model override, then try again.* When the model comes from the agent rather than the task, the message points you to the agent's settings and offers a link to them.

**Only the latest error shows.** When a failed run and a follow-up recovery notice (such as **No live execution path**) sit next to each other in the thread, you see just the most recent one instead of the whole stack. It keeps its **Try again** button when a retry is allowed. The older entries aren't deleted. They stay in the run history, and a message, question, or other event between them keeps each one visible. Failed runs also no longer sit between dashed divider lines; they show as a compact row with the time.

**Model at capacity** is different: the model exists and you can use it, it's just too busy right now. When a native Codex turn fails because the selected model is at capacity, the task doesn't drop into recovery. Instead a **Retry scheduled** card shows the reason **Model at capacity** and *"Last attempt failed: Selected model is at capacity. Please try a different model. Paperclip will retry automatically."* Paperclip retries after one minute, and if that fails too, after two more minutes, keeping the same model and the task's history. Click **Retry now** if you don't want to wait. If both automatic retries hit the same wall, the task is blocked with *"Automatic retries exhausted; retry later or choose a different model."* — retry later, or pick another model.

**No access to the agent's AI connection.** A run fails when the agent uses an AI connection that the person it's working for hasn't been given. The thread then shows an error that stays open instead of folding away, for example *Codie is configured to use Dotta’s API Key, but you don’t have access to that credential.* It asks you to choose a connection you can use, or to ask an administrator to update the agent's connection. **Change AI connection** opens the agent's AI settings and **View run** opens the failed run. Other people reading the task see a generic credential name instead of the connection's name. The error goes away once a later attempt succeeds.

**Disk full.** When the agent's work fills the disk of its sandbox, the run stops and the thread shows **Disk full**: *The agent filled the disk of its computer, so the run stopped. Ask the agent to use less disk space, then retry.* Paperclip doesn't retry this by itself, because a fresh sandbox has the same disk size. Tell the agent how to free space, then retry. See [Run stops because the sandbox disk is full](../how-to/debug-stuck-heartbeat.md#28-run-stops-because-the-sandbox-disk-is-full).

If the run needs provider sign-in, complete the connection or authentication request shown in the thread before retrying. A missing secret or configuration binding is a setup problem to fix, not a reason to keep sending the same request. See [Recovery actions](../guides/day-to-day/issues.md#recovery-actions) for the wider task recovery flow.

Implementation reference: [composer](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/components/task-chat/TaskChatComposer.tsx), [new-task project picker](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/components/NewIssueDialog.tsx), [model and effort picker](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/components/task-chat/ComposerRunSettingsPicker.tsx), [pause release](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/server/src/routes/issue-tree-control.ts), [task status line](https://github.com/paperclipai/paperclip/blob/8b873e0/ui/src/components/ExecutionBlockerNotice.tsx), [latest-error grouping](https://github.com/paperclipai/paperclip/blob/8b873e0/ui/src/components/task-chat/adjacent-errors.ts), and [authentication repair classification](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/server/src/services/ai-auth-failure.ts).

## The side pane

The properties pane on the right becomes resizable and maximizable.

Drag its left edge to set the width; the pane remembers it, and **double-clicking the edge** resets it to the default. Use **Maximize side panel** in the header to glide it out across the page for a proper read — the center column doesn't reflow while it's out — and **Restore side panel** to send it back.

The panel has a **+** menu for opening task surfaces and documents in tabs. The main views are:

- **Properties** — the same task properties as always: assignee, project, blockers, and the rest.
- **Plan** — appears once the task has a plan document. It shows the revision number and last-updated time above the accepted-plan history. Click the revision number to browse **Revision history**, compare revisions with **View diff**, read an earlier one, or, unless the document is locked, **Restore this revision**. Document tabs have the same control.
- **Artifacts** — the task's work products, attachments, and plan document, as a flat list of compact rows, newest first, below a **Documents** section for its other documents. Use the upload icon or drop files on the panel to add your own. Click a row to open it: images and videos open in the gallery viewer, and text files open in a tab of their own in this pane. Empty, it reads *"No artifacts yet. Work products, documents, and agent-produced files will appear here."* See [Artifacts](../guides/day-to-day/artifacts.md#reaching-artifacts-from-a-task).

You can also open **Tasks** to follow the ancestors, subtasks, and tasks created from this work, or to browse all tasks and read one beside the task you're on (see [Browse and read other tasks](../guides/day-to-day/issues.md#browse-and-read-other-tasks)). A skill card can open its own named tab. Panels remember the tabs you opened. [Agent Chat](agent-chat.md) uses the same panel with its own **Tasks** and **Artifacts** views instead.

Click a task link on the page or in the pane, and the task opens right here in the pane instead of taking you away. Hold **Ctrl**, **⌘**, or **Shift** while you click to follow the link as usual. A task in the pane uses the same task view as its own page, and **Open task** at the top goes to that page.

One nice touch on the Plan tab: while a plan is waiting on your confirmation, its **accept** and **send back** buttons pin to the bottom of the pane and stay there while you scroll the plan itself — so you can read the whole thing and decide without hunting for the card back in the thread.

## Going back to the classic page

Purely presentational. Turning on **Classic Task Interface** restores the old task page immediately, and turning it off brings the chat-style page back — no migration either way. Comments, runs, transcripts, plans, and attachments are the same records either way; only the rendering changes.

## Caveats

- This is a redesign of a page you probably use all day, and it's under active iteration. Expect details — labels, spacing, which things fold — to move between releases.
- **Classic Task Interface** is instance-wide, so switching back changes the task page for everyone using the Classic workspace on the instance. There's no per-user opt-out. In Coordinator it doesn't bring back the old task page, though the properties panel loses its streamlined layout.
- You can upload files from the Artifacts tab, but not delete them there. Deleting attachments still happens on the existing attachment surfaces.
- The step-by-step plan above the composer only appears when the agent's harness reports one, and only for the current run. The Plan tab shows the plan document and accepted-plan history.

## Where to go next

- [Work Modes](../guides/day-to-day/work-modes.md) — what Auto, Plan, and Ask modes actually change about a run.
- [Issues](../guides/day-to-day/issues.md) — the task detail page, sub-tasks, and blockers.
- [Artifacts](../guides/day-to-day/artifacts.md) — where a task's outputs come from.
- [Experimental features overview](overview.md)
