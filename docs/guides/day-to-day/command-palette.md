---
paperclip_version: v2026.1202.0
seo_title: The Command Palette
seo_description: Press Cmd+K or Ctrl+K to jump to any project, task, or page, start common actions, and search as you type without touching the sidebar.
---

# The Command Palette

When you want to get somewhere fast — jump to a project, open a task, or start a new agent — you don't have to hunt through the sidebar. Press **⌘K** (or **Ctrl+K** on Windows and Linux) from anywhere in Paperclip and the command palette opens: a single search box that lets you navigate, search, and run common actions from the keyboard.

Think of it as the fast lane. Everything the palette does is reachable elsewhere in the interface too — but once ⌘K is in your fingers, it's usually the quickest way to move around.

---

## Opening and closing

- **Open:** press **⌘K** / **Ctrl+K** from any page, even while you're typing in a comment or task description: the text editor leaves the shortcut to the palette. On a small screen the sidebar tucks away automatically so the palette has room.
- **Close:** press **Esc**, or click outside the palette.

Keyboard shortcuts are always available; you do not enable an experimental toggle first. Press **?** outside a text field to see the shortcut list. **/** focuses the current page's search when it has one, and otherwise opens quick search. Single-key shortcuts pause while you are typing or a modal dialog is open. The [shortcut handler](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/hooks/useKeyboardShortcuts.ts) defines those boundaries.

The search box is focused the moment it opens, so you can start typing straight away. Its placeholder — *"Search tasks, agents, projects..."* — is a hint at what it can find.

---

## Jumping to a page

Open the palette without typing anything and you'll see ready-made groups: **Quick filters**, **Actions**, **Pages**, and **Settings**, followed by up to ten **Tasks**, **Agents**, and **Projects** each.

The **Pages** group is a jump list for the main areas of your company:

- **Dashboard** (the Areas & Responsibilities dashboard when that experiment is on)
- **Chat**
- **Inbox**, which opens the decision queue, and **My work**, which opens your own tasks. In the Classic workspace with **Separate Inbox + Task List** on, these are **Inbox** and **Decisions**.
- **Tasks**, **Projects**, **Routines**, and **Routines Directory**
- **Artifacts**, which opens the **Library** page, and **Databases**
- **Goals**, and **Workspaces** when **Enable Isolated Workspaces** is on
- **Agents**, **Skills**, **Skill Sources**, and **My Skills**
- **Plugins** and **Approvals**
- **Activity**, **Runs**, **Commentary**, **Costs**, **Budgets**, and **Timeline**
- **Search** and **Companies**

The **Settings** group takes you straight to a settings page: **Settings**, **Profile**, **Members**, **Teams** (when the Teams experiment is on), **Secrets**, **Environments**, **Connections**, **Access**, **Export**, **Import**, **Experimental**, **System plugins**, and **Adapters**. When the hosting operator hides one of these settings pages, the palette leaves it out too, except for **Settings** and **Connections**, which are always listed.

You don't have to scroll to find one. Each entry also answers to related words, so typing *billing* finds **Costs**, and *api keys* finds **Secrets**.

Use the arrow keys to move down the list and **Enter** to go, or just click. No typing required.

---

## Actions you can start

The **Actions** group runs common create-flows without leaving the page you're on:

| Action | What it does |
|--------|--------------|
| **Create new task** | Opens the new-task dialog. The `C` hint next to it is the standalone keyboard shortcut for the same thing — it's always on, as long as you aren't typing in a text field (see [Keyboard shortcuts](../../administration/settings.md#keyboard-shortcuts)). |
| **Create new agent** | Opens the new-agent flow. |
| **Create new project** | Takes you to Projects to start a new one. |

One more action appears only when it's relevant: while you're on an issue's detail page (and your instance has the experimental file viewer turned on), the palette also offers **Open file in this issue...**, bound to `g f`.

The **Quick filters** group adds a search filter to what you've typed: `assignee:me`, `is:open`, or `updated:>7d`.

---

## Searching as you type

Start typing and the palette switches into search mode, pulling results from across your company. Matches are grouped so you can tell at a glance what you've found:

- **Agents** — agents whose name, URL key, title, or role match, at the very top. Up to eight are shown.
- **Projects** — projects whose name or description match what you typed. These are promoted ahead of tasks and actions (more on the ranking below).
- **Tasks** — issues that match your query.

![The command palette with "fam" typed in, showing the Family Plans project at the top under Projects and the matching tasks LAR-4, LAR-25, LAR-12 and LAR-22 under Tasks](../../user-guides/screenshots/light/command-palette/results.png)

**Pick an agent to open its chat.** Every agent row, whether you typed or not, reads **Chat** on the right and takes you straight to a conversation with that agent rather than to its profile.

Agent matches rank much like projects: an exact name or URL key first, then a name or URL key that starts with what you typed, then one that contains it, then a match on title or role, and finally a loose match where your letters appear in order in the name.

Right below any agent matches you'll also see **Search all for "…"**. If the quick matches aren't quite what you're after, choose it — or press **Enter** when the quick list is empty, or **⌘Enter** (**Ctrl+Enter**) at any time — to run a full search across everything and land on the dedicated search results.

If nothing matches yet, the palette tells you so and nudges you to press **Enter** to search all, or keep typing to refine.

---

## Finding projects fast

Typing a few letters now surfaces matching **projects** right at the top of the results, ahead of tasks and actions — so jumping to a project is a couple of keystrokes.

The palette ranks project matches so the most likely one floats up first:

1. An **exact** name match.
2. A name that **starts with** what you typed.
3. A name that **contains** what you typed.
4. A match on the project's **description**.
5. A loose match where your letters appear in order in the name (handy for quick abbreviations — typing `mkw` can find *Marketing Website*).

It keeps up to five project matches and, when projects or agents are showing, trims the task list from ten to six so the matches it found don't get pushed off the screen. Archived projects are left out.

---

## Recent tasks in the sidebar

The palette isn't the only quick way back to a task. In the sidebar of the [Classic workspace](../../experimental/coordinator-workspace.md#use-the-classic-workspace-instead), the tasks you've been working on are listed under a **Recent Tasks** heading near the bottom, so they stay one click away, no searching or scrolling the full Tasks list required. (The standard [Coordinator workspace](../../experimental/coordinator-workspace.md) has its own **Recents** list instead.)

A few things worth knowing:

- Opening a task's detail page moves it to the top of the list, newest first.
- It only lists tasks you've taken part in yourself: ones you created, are assigned, have commented on or changed, or that are waiting on a request to you. Opening someone else's task just to read it doesn't add it, and neither does work that agents or routines did in your name.
- The list is scoped to you and the company you're in, and it lives in your browser — so it follows the work *you've* personally been looking at rather than the whole team's.
- A task you archive from your inbox leaves the list. Done and cancelled tasks stay.
- Each task, subtask included, has its own row. A task with something new for you shows its title in bold with a small unread dot.
- A task that's actively running shows a live indicator, the same signal you see elsewhere in the sidebar.
- Hover a row (on a pointer device) and a **More actions** menu appears with quick actions: **Rename** the task, **Archive** it from your inbox, or **Pause/Restart** its work.

---

## Tips

- **Learn the one shortcut.** ⌘K / Ctrl+K works from every page — it's the single thing worth committing to memory.
- **Type less, not more.** A two- or three-letter fragment of a project or task name is usually enough; the ranking does the rest.
- **When in doubt, Search all.** The quick results are capped for speed. For an exhaustive look, use **Search all** to open the full results page.

For deeper task filtering and browsing, see the [Issues guide](./issues.md).
