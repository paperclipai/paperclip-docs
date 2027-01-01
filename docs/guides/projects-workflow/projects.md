---
paperclip_version: v2026.1221.0
seo_title: Projects: Grouping Related Work
seo_description: Projects bind work to a repository, a working directory, and a budget. Tour the project task list and its General, Context, Workspaces, and Budgets settings.
---

# Projects

A project is the container Paperclip uses to group related work. If goals answer "why are we doing this?" and issues answer "what exactly needs doing?", projects sit in between: they bind a body of work to a concrete place — a repository, a working directory, a budget envelope, a set of execution workspaces — where agents can actually pick up tasks and make progress.

Every issue in Paperclip lives under a project. Every execution workspace is scoped to a project. Budgets can be pinned to a project. When you tell an agent "work on the marketing site", you are really telling it "work on issues in the Marketing Site project, using the code and configuration the project points at". Projects are how the abstract strategy the CEO writes becomes something concrete an agent can check out and run.

This guide walks through the project list, the task list you see when you open a project, and the project's settings: **General**, **Context**, **Workspaces**, and **Budgets** (plus any pages your plugins add, such as **Files**).

---

## Project List

The Projects page lists every active (non-archived) project in the currently selected company. A toolbar across the top holds a **Search projects…** box, a **Sort: Name** control, and a **Create project** button.

![The Projects page with the search box, the Sort: Name control and the Create project button, above a My Projects section listing Larkspoon's five projects with their task counts, target dates and status](../../user-guides/screenshots/light/projects/list.png)

Projects show as cards, two to a row on wider screens, grouped into sections. In the [Coordinator workspace](../../experimental/coordinator-workspace.md), the projects you've pinned get their own **Pinned** section at the top. Below it come **My Projects** and, if you've left any, **Other Projects** (shown dimmed).

### What each card shows

Each card is a single project. Reading left to right you see:

- **Project tile** — a small square with the project's icon (a folder unless you've picked another). If the project has a color, the tile is tinted with it; otherwise it stays neutral gray.
- **Project name** — click anywhere on the card to open the project's task list.
- **Lock** — a private project shows a lock next to its name.
- **Pin**, or **Join / Leave** and a **star** — personal controls for your sidebar. In the Coordinator workspace each card has a pin button that shows when you hover it; in the Classic workspace you get **Join / Leave** and a star instead (see [Keeping projects (and agents) in your sidebar](#keeping-projects-and-agents-in-your-sidebar)).
- **Project actions** — the menu button at the end of the card. Choose **Settings** to jump straight to the project's **General** settings.

Archived projects are filtered out of this list. You can still reach them by following a direct link, and you can unarchive them from the project's **General** settings.

### Searching, sorting, and actions

To find a project quickly, type in the **Search projects…** box. It matches words in each project's name and description; if nothing matches, you'll see *"No projects match your search."* There are no other filters, but you can change the order. Click **Sort: Name** and choose **Name**, **Updated**, **Created**, or **Target date**. Click the active option again to flip between ascending and descending.

The **Create project** button opens the **New project** dialog. Give the project a name and click **Create project**. Paperclip starts the new project in `planned` status.

Every project also gets a home for its working files. When Paperclip has environments that can hold the project's storage, the dialog's **Context** box shows an **Environment** row. Its info button explains: *"These environments can share this project's working files. The storage choice stays with the project."* Paperclip starts the row on the instance's default environment and lists it first. With no instance default set, it starts on running locally. Instance-wide rules still win: forced Kubernetes execution picks the Kubernetes environment, and managed-sandbox-only mode swaps running locally for the managed sandbox. When there's more than one storage option, you can pick another in the list; each entry names the environments that share that storage. If Paperclip can't pick an environment for you, the row reads *"The default environment cannot use project workspace storage. Select an available environment or repair the default environment configuration."*, and **Create project** stays disabled until you pick one. The project keeps the storage that environment uses. It doesn't keep the environment itself, so the project doesn't decide where a task runs.

To add a repository, click the **+** button (**Add context**) in the **Context** box, choose **Add repository**, and search the repositories your GitHub connections can reach. Picking one adds it and closes the list; click **+** again to add another. At the bottom of the box, a **Suggested** list may offer a few repositories to add with one click until you've added one. If a repository you expect is missing, click **Refresh repositories** next to the search box to load the list again.

Some storage plugins clone your repositories with Paperclip's GitHub access (they declare the `projects.git-credentials` capability). If the project's storage comes from one of them and you pick a private repository, the dialog needs one of your GitHub connections for it. It only offers connections that can reach every private repository you picked, and it selects one for you. A connection doesn't have to be installed for the whole company to be offered. With a single connection, the dialog names it: *"Using GitHub account <login> · <connection> to prepare this project's private repositories until you revoke access. Task runs keep their own identity."* With several, you can change the choice in the **GitHub account** list. If none of your connections reaches all of those repositories, you'll see *"None of your GitHub connections have access to all selected private repositories. Update repository access in GitHub or connect another account."*, or *"Connect your GitHub account and give it access to this project's private repositories."* when you have no connection it can use at all. Click **Connect GitHub** to add one (when the dialog already has a connection to offer, the link reads **Connect another account**). **Create project** stays disabled until a connection is selected, and that choice becomes the project's [background GitHub authorization](#background-github-authorization).

Later, you come back to the project's **Context** settings to change its repositories, environment variables, and checkout behaviour.

If the company has no projects yet, the list is replaced with a large illustration, the message *No projects yet.*, and its own **Create project** button.

### Keeping projects (and agents) in your sidebar

**In the Coordinator workspace**, pin the projects you want close at hand. On the **Projects** page, hover a project's card and click its pin button (its tooltip reads *Pin <project> to sidebar*). The project joins your pinned links in the sidebar and the **Pinned** section of the Projects page. In the sidebar you can drag it into the order you like, and clicking it opens the project's task list. To remove it, click the pin button on the **Projects** page again, or hover the pinned row and click its **Unpin** button. Pins are saved with your account on the server, not in your browser. If you've pinned the **Projects** page itself, its sidebar row has a **New project** plus button that opens the **New project** dialog.

**In the Classic workspace**, the **Projects** and **Agents** groups in the left sidebar can get crowded as a company grows. To keep yours focused, you can **join** or **leave** individual projects and agents — a personal setting that only affects your own navigation.

- Hover a project or agent in the sidebar and use the **Join** / **Leave** control. Leaving hides it from your sidebar; joining brings it back.
- Everything is **joined by default**, so a brand-new project shows up for everyone until they choose to leave it.
- This is purely cosmetic and per-user. Leaving a project doesn't pause it, archive it, or change anything for your teammates — it still runs, and it's still reachable from the Projects and Agents pages. You're just tidying your own view.

Each join or leave is recorded in the company activity log, so the change is auditable even though it only affects one person's sidebar.

---

## The project header

Open a project and you land on its task list. The top of the page gives you its identity at a glance:

- **Icon and color** — click the tile next to the name to pick a different icon or color.
- **Name** — click it to rename the project inline.
- **Star** — in the Classic workspace, the star button in the top right pins the project for quick access. In the Coordinator workspace, pin the project from the **Projects** page instead.
- **Project settings** — the gear button in the top right opens the project's settings (see [Project settings](#project-settings)).

Under the name, a red **Paused by budget hard stop** pill shows when a budget hard stop has paused the project, and a **Managed by <plugin>** pill shows when a plugin manages it.

---

## Project tasks

The task list is the project's home page. It's the task list for this project alone, and for most day-to-day work it's where you'll spend the most time.

![The Family Plans project's task list](../../user-guides/screenshots/light/projects/issues.png)

### What is shown

The toolbar holds a **Search tasks…** box, **List view** and **Board view** buttons, an **Expand all tasks** / **Collapse all tasks** button, the **Filter** button, and **New Task**.

- Each row shows the task identifier, title, status icon, and when it was last updated, plus a live-run indicator when an agent is currently working on it.
- Sub-tasks nest under their parent, and you can collapse a parent to hide them.
- Live run indicators refresh every few seconds while the tab is open, so you can watch a run pick up, advance, and finish without refreshing the page.

### Filtering and view state

Paperclip remembers whether you picked list or board view for project task lists in this browser, separately from other task lists. It's one choice for every project in the company, not one per project.

There's no project filter here, because the list is already scoped to the project. Use the **Filter** button to narrow it down, or type in the **Search tasks…** box.

### Creating tasks in the project

Tasks created with the **New Task** button on this page default to the current project, so you don't have to set the project field by hand.

### Relationship to execution workspaces

Each task may be tied to an execution workspace — a specific working copy of the project's code — when an agent picks it up. The project's [Workspaces](#workspaces) settings page lists those workspaces. See [Execution Workspaces](./workspaces.md) for the underlying model.

---

## Project chat (experimental)

Want one place where everyone on a project can talk to each other and to its agents? Try the project chat.

Go to **Settings → Experimental** and turn on **Project-based chats**. The card reads *"Open projects directly into one chat for everyone in the project, with the project’s tasks sidebar open by default. Choose the agent for each message in the message box. This browser remembers your last choice and the sidebar for each project."* It *"Applies immediately in this browser"*, so it's your choice alone, and only in this browser.

With it on, opening a project takes you to its chat instead of its task list. Project settings are still there: open the **⋮** menu in the header and choose **Project settings**. When an agent is selected, the same menu offers **Configure** and **View … Tasks** with the agent's name.

### One feed for people and agents

The chat is a single feed. Your messages, your teammates' messages, and the agents' replies all show in one timeline. A new chat reads *"Everyone in this project can read this chat. Pick who each message goes to."*

Pick who gets your message with the picker in the message box. Choose an agent, or **Only people** (*No agent answers*) to write to your teammates. Agents that are paused or in an error state are marked **Paused** or **Error** in the list. You can't attach files to a message for people only: send the file to an agent instead.

To answer a message, hover it and click its **Reply** button. The picker switches to the agent who wrote it, or to the agent it was sent to, or to **Only people** for a message between people, and the message is quoted in your draft. This browser remembers the recipient you last picked for each project. The first time, the chat starts with your [primary agent](../org/agents.md#your-primary-agent), or with another of your agents if you don't have one.

When an agent asks you a question, the feed shows it as *"<agent> asked you: …"* with an **Answer** button that switches the message box to that agent. A question meant for someone else reads *Waiting for* and their name until it's closed. Short notes above the message box keep you up to date with your other agents, such as *"<agent> is waiting for your answer"* or *"<agent> couldn't finish your last message"*. Click one to switch to that agent. You also see which agents are working, and for whom.

When there's no agent to send to, the chat says *No active agents available for this project.* You can still write to the people in the project, and **Browse agents** takes you to your agents.

---

## Project settings

A project's configuration lives in its settings. To open them, click the gear button (**Project settings**) in the project header, or choose **Settings** from a card's menu on the **Projects** page. Both open **General**.

In the settings, a sidebar shows the project's own pages, in groups:

- **Settings** — **General** and **Context**.
- **Apps** — pages that plugins add, and **Plugin operations** for a plugin-managed project (see [Apps](#apps)). This group only shows when there's something in it.
- **Resources** — **Workspaces** (only when isolated workspaces are enabled and the project has a workspace set up or workspace activity, see [Workspaces](#workspaces)) and **Budgets**.

To get back to the task list, click **Back to <project>** at the top of the settings sidebar. On a small screen, use the **Back to tasks** button next to the page title.

---

## General

**General** holds the project's identity, who can access it, and the archive control. Most fields save on their own as you edit: a small **Saving** / **Saved** indicator appears next to the label, or **Failed** if the save didn't go through.

![The Family Plans project's settings](../../user-guides/screenshots/light/projects/configuration.png)

### Identity

- **Name** — the project name, with the icon and color picker beside it. The name doesn't save as you type: press Enter or click **Save** when you're done, or press Escape to go back to the current name. **Save** stays disabled while the name is empty or unchanged.
- **Description** — click the box to edit it. While it's empty, it reads *Add a description...*.

If the project has a target date, it's shown at the bottom of the page.

### Project visibility

The **Access** section shows who can reach the project. An open project's list starts with **Everyone in the company**, marked **Open**. Below come the project's access members, each labelled **Owner**, **Person**, **Agent**, or **Team**.

To add someone, pick them in **Add a person or agent** and click **Add**. To remove someone, click the trash button on their row; the owner's row has none.

With [Teams](../../experimental/teams.md) turned on, the picker reads **Add a person, agent, or team**. On a private project, picking a standard-trust agent, or a team that includes standard-trust agents, shows a warning before you click **Add**: granting access *"will automatically unassign any low-trust agents on tasks in this project and block them from writing to those tasks."*

To make the project private, click the lock button next to the **Access** heading (its tooltip reads *Open to company — click to make private*). Paperclip asks you to confirm in **Make this project private?**: *"Only project members will be able to access this project. All existing tasks in this project (and their subtasks) will become individually private and will stay private even if you reopen the project later."* Click **Make private**, or **Keep open** to back out.

To open a private project to the whole company again, click the same button. Paperclip asks you to confirm in **Open this project to the company?**. The project's private tasks stay private, and members who only have access through the project lose access to those tasks, so share those tasks directly first if they should keep it. Click **Open to company**, or **Keep private** to back out.

If you're not allowed to change the project's access, the lock button and the member controls are disabled.

New tasks in a private project are private automatically. See [Private tasks and sharing](../day-to-day/issues.md#private-tasks-and-sharing).

Being an instance admin doesn't by itself let you see a private project or its private tasks. (On a local trusted instance, the local user still sees everything.)

#### When an agent isn't a member yet

If a task in a private project goes to an agent that doesn't have access to the project, the agent's run stops during workspace setup, before the agent starts. The task shows a notice titled ***<agent>* can’t access this project**.

- If you can change the project's access, the notice reads *"This task is in private project <project>, and <agent> is not a member yet. Approve access to add it to the project and continue."* Click **Approve project access**. Paperclip adds the agent to the project's access members and retries the task.
- If you can't, the notice asks you to have the project owner, team lead, or an administrator add the agent, and it has no button.
- If the task's workspace comes from a different private project, the notice says the agent isn't a member of that project. Ask that project's owner or an administrator for access, or choose a different workspace for the task.

Open **Run details** on the notice to see that the run stopped during workspace setup because the agent isn't a member of this private project.

### Archive and unarchive

In the **Danger zone** section of **General**, click **Archive project**, then **Confirm archive** (or **Cancel**). Archiving takes the project off the Projects page and the sidebar, but it doesn't delete anything: tasks, workspaces, and history stay intact. On an archived project the same control reads **Unarchive project**.

When you archive, the page navigates back to the dashboard and shows a confirmation toast. If the archive fails (for example because of a server error), a failure toast appears and the project stays active.

---

## Context

**Context** is where you connect the project to its code and decide how agents work in it: repositories, GitHub authorization, storage, environment variables, the local folder, and isolated checkouts.

### Source repos

The project's repositories are listed in the **Context** box at the top of the page.

- To add one, click the **+** button (**Add context**), choose **Add repository**, and pick from the repositories your connected GitHub accounts can reach. If one you expect is missing, click **Refresh repositories** next to the search box to load the list again. If you haven't connected GitHub yet, the box offers **Connect GitHub**. While the project has no repositories, a **Suggested** list may offer a few to add with one click.
- To set a repository's base branch, click its **Configure repository** button and fill in **Base branch (optional)**.
- To remove a repository, click the **×** on its row.
- A repository bound the older way shows as **Existing repo URL**. Click **Edit** to change it, then **Save URL**.

Working across several repos? Pick the one the project uses by default. Once the list has two or more repos, open a repo's **Configure repository** panel and click **Make default** under **Default task worktree** (*"Used first when tasks start in this project."*). If you remove the default repo from the list, the first remaining repo becomes the default when you save.

Repository changes, including a new default or base branch, don't auto-save. When you've made your picks, click **Save changes** (or **Discard changes** to undo). You'll see **Changes saved** once they're stored.

If the project's storage plugin uses Paperclip's GitHub access, saving private repositories can need your permission too. When the project's [background GitHub authorization](#background-github-authorization) doesn't reach every private repository in your picks, or there isn't one yet, Paperclip asks for a connection under the repositories. It only considers your connections that can reach all of those private repositories and selects one for you; with more than one, you can change it in the **GitHub account** list. A connection needs to be selected before you click **Save changes**.

When a workspace points at a GitHub repository, Paperclip imports that repository's skills into your library in the background and keeps them up to date. See [Skills from your project repositories](../org/skills.md#skills-from-your-project-repositories). The skill source follows the branch set on the workspace, so change the branch here, not in Skills.

### Background GitHub authorization

When a task runs, it reaches GitHub as that task's own identity. But some repository work happens with no task at all — a [storage plugin](../../administration/plugins.md#plugins-that-store-your-projects-code) setting up or cleaning out the project's workspaces, for example. For private repositories, that background work needs your permission to use your GitHub connection. Public repositories never need it.

The **Background GitHub authorization** section, just below the **Context** box, is where you give that permission. It only appears once one of the project's workspaces points at a GitHub repository Paperclip knows is private. Anyone who can edit the project's workspaces can authorize it or revoke the authorization; agents can't.

1. Open **Select your GitHub account** and pick one of your own GitHub connections. Each is shown as your GitHub login and the connection's name.
2. Click **Authorize project**.

The section then shows **Authorized:** with the GitHub login in use. If the authorization belongs to another member, the connection is no longer available, or it doesn't reach every private repository on the project, it reads *"selected grant (unavailable or owned by another member)"* instead. Click **Revoke authorization** to take the permission back, or pick a different account and authorize again to replace it.

A few things to know:

- **It's your connection.** Only your own active GitHub connections appear, and they don't have to be installed for the whole company. If the list is empty, you'll see *"Connect your GitHub account to authorize it."*
- **It has to reach every private repository.** The list only offers connections that can reach all of the project's private GitHub repositories, and Paperclip won't save one that can't. When you add a private repository the authorization doesn't reach and the project's storage plugin uses Paperclip's GitHub access, Paperclip asks you to choose a connection again (see [Source repos](#source-repos)). To change which repositories a connection can reach, manage them in the GitHub connection itself.
- **It shares your connection's permissions.** The workspace provider gets a short-lived token with the connection's existing GitHub permissions. Paperclip checks your membership, your access to the project, and the connection every time before handing one out.
- **Standard-trust projects only.** A project under [low-trust review](../../administration/trust-and-low-trust-review.md), or one whose trust policy Paperclip can't read, gets no token.
- **Nothing starts without it.** Private repositories wait for an authorization before provisioning begins, so you won't end up with a half-made workspace. If the chosen connection stops working, Paperclip doesn't quietly switch to someone else's.
- **Task runs keep their own identity.** A running task still reaches GitHub as itself. But a task that needs a workspace from a storage plugin like this can wait for the authorization, as described next. And when a storage plugin prepares a task's workspace and the task's own GitHub access isn't available, Paperclip can use the project's authorization instead, but only if the person the run works for is the one who authorized the project and the agent isn't on low-trust review.

#### When a task asks for GitHub access

A task's workspace may need preparing by a storage plugin that uses Paperclip's GitHub access (one that declares the `projects.git-credentials` capability). If the project has private repositories and its authorization doesn't reach all of them, or there isn't one, Paperclip doesn't prepare the workspace. It posts a card in the task's thread instead, titled *Choose GitHub access for <project name>*: *"Choose your GitHub connection so Paperclip can prepare this project's private repositories and continue this task."*

1. Check the connection the card selected for you. With several to choose from, pick another in the **GitHub account** list if you like. If none fits, click **Connect GitHub** (or **Connect another account**) to add one.
2. Click **Authorize and continue**.

Only a person can answer the card, and authorizing needs permission to edit the project's workspaces. Your choice becomes the project's background authorization, and the card reads *"GitHub access authorized. Paperclip will prepare the repositories and resume this task."* To turn the request down, click **Decline**; the card then reads *"GitHub access was not authorized."*

If the task is `blocked` because its last run stopped to wait for this access, authorizing also moves it back to `in_progress`, as long as nothing else is still blocking it. If an agent is assigned and the task isn't closed, authorizing wakes that agent too.

If a storage plugin still can't prepare the workspace, for example because it can't use the project's Git credential, the failed task can name the reason instead of showing a generic failure: *"Workspace storage provider cannot use the project's Git credential; reconnect it before retrying."* Paperclip's automatic recovery doesn't retry a failure like this. Fix the cause, then click **Retry**.

### Project storage

When this project is on a storage plugin, or a storage plugin is available to your company, the **Context** box has an **Environment** row. It lists the environments that can use this project's storage, so you can see which agents' environments can work on it. Its info button names the storage, for example *"Core / local workspace storage was chosen when this project was created and does not change."* There's nothing to pick here: the storage is settled when you create the project. If no environment can use it right now, the row reads **No available environments**. If the project's storage plugin isn't available, it shows **Storage plugin unavailable**.

Where a task runs isn't a project setting (see [Environments](../../experimental/environments.md)).

### Environment variables

Each project can define environment variables that Paperclip resolves into agent runs in this project. You manage them in the **Environment variables** section:

- Use **Add variable** to add one, and rename or delete variables inline.
- Secret-valued variables are stored via the secrets store and rendered masked.
- A token pasted into a variable's name is caught before you can save, and storing a value under the name of an active secret that already exists lets you **Use existing secret** or, unless that secret is an external reference, **Save as new version**. See [Names, not tokens](../org/agents.md#names-not-tokens).
- Project variables extend the environment an agent sees when it runs inside this project; they don't change anything at the company level.

### Local folder

The **Local folder** section shows where the project's code lives on the machine running Paperclip. Its help icon sums it up: *"Repo identifies the source of truth. Local folder is the default place agents write code."* Use **Set local folder** (or **Change folder**) to point the project at a directory, and the trash button to clear it. If the project's primary workspace defines runtime services, they're listed here too. When the instance runs in managed-sandbox-only mode, the folder path isn't shown.

### Isolated checkouts

When isolated workspaces are turned on for your instance, and the isolation controls aren't hidden in its settings, **Context** has an **Isolated checkouts** section with the per-project knobs:

- **Enable isolated task checkouts** — whether this project uses isolated workspaces at all. Its note reads *"Let tasks choose between the project's primary checkout and an isolated execution workspace."*
- **Default new tasks to isolated checkout** — when on, new tasks get their own isolated workspace by default. When off, new tasks stay on the project's primary checkout unless someone opts in.
- **Shared workspace concurrency** — how runs share the primary checkout: **Auto**, **Serialize**, or **Allow**.

The last two only show once isolated task checkouts are enabled, and so does **Advanced checkout settings**. Click it for the rest:

- **Base ref** — the git ref (branch, tag, or commit) new isolated workspaces branch from.
- **Branch template** — the naming convention Paperclip uses for new branches (for example, a template that includes the task identifier).
- **Worktree parent dir** — where Paperclip places new git worktrees on disk.
- **Provision command** and **Runtime provision command** — optional commands run when a new workspace is set up (for example, to install dependencies).
- **Teardown command** — an optional command run before a workspace is closed.

These settings map to the behaviours described in [Execution Workspaces](./workspaces.md). You'll usually set them once per project and rarely touch them again.

---

## Workspaces

**Workspaces** lists the workspaces attached to the project: the project's own primary checkout plus the isolated execution workspaces agents have created. It shows under **Resources** only when the **isolated workspaces** experimental setting is enabled for your instance and the project has a workspace set up or workspace activity. Open it without that, and Paperclip sends you to the project's task list instead.

![The Family Plans project's Workspaces page](../../user-guides/screenshots/light/projects/workspaces.png)

Each row shows a workspace's name and a **View** button. Both open the workspace's detail screen, where you manage it (see [Execution Workspaces](./workspaces.md)). Archived execution workspaces aren't listed.

---

## Budgets

**Budgets** is where the project-scoped budget policy lives. This is a project-level cap, distinct from:

- **Agent budgets** — per-agent caps, set on each agent's configuration.
- **Company budgets** — the overall cap for the company.

Project budgets are useful when a single project needs a hard spending ceiling independent of the agent doing the work. For a first principles tour of budgeting, see [Costs & Budgets](../day-to-day/costs.md).

![The Launch Campaign project's Budgets page, showing a lifetime budget of $100.00 with $65.42 observed, the remaining amount, a Healthy badge and the Budget (USD) field](../../user-guides/screenshots/light/projects/budget.png)

### Pause by budget hard stop

If a budget hard stop has paused the project, a red **Paused by budget hard stop** pill appears under the project's name and at the top of its settings pages. Resume the project either by raising the budget or by resolving the budget override approval.

### Reading the budget card

**Budgets** shows a single policy card for this project's budget:

- **Scope** — always `project` here, targeting the current project's id and name.
- **Metric** — `billed_cents`. Paperclip tracks billable cost in cents and converts to a currency figure for display.
- **Window** — `lifetime`. Project budgets default to a lifetime cap rather than a rolling window; the total spend against the project counts against the amount.
- **Amount** — the configured cap. Editable in the card.
- **Observed amount** — how much has been spent so far against the project.
- **Remaining amount** — amount minus observed.
- **Utilization percent** — the observed share of the cap, with a warn threshold (default 80%) after which the card visually signals that the project is approaching its limit.
- **Hard stop enabled** — when true, exceeding the cap pauses the project automatically. This is the behaviour that triggers the "Paused by budget hard stop" pill described above.
- **Notify enabled** — when true, the company is notified as the project crosses the warn threshold.
- **Paused** — whether the project is currently paused (and why, in **Pause reason**).

### Setting or changing the amount

Click the amount field, enter the new cap in dollars (the UI converts to cents), and save. The change invalidates the budget overview, the project detail view, the project list, and the dashboard, so every surface that shows a budget number updates.

If the project has no explicit policy, the card is rendered in a placeholder state with zero amount, zero observed, and `isActive: false`. Saving a non-zero amount creates the policy.

### Distinct from agent and company budgets

A project budget does not replace agent budgets or the company budget. All three apply in parallel:

- An agent hitting its own budget stops, regardless of project budget headroom.
- A project hitting its budget pauses the project, regardless of which agent was working in it.
- The company budget is the overall ceiling; if it stops, no agents in any project can spend further.

See [Costs & Budgets](../day-to-day/costs.md) for how these three interact, how to read the company-wide cost overview, and how to resolve a budget override approval when a hard stop is reached.

### Resume after a hard stop

When the project is paused by a hard stop, you have two options:

1. Raise the amount on the **Budgets** page.
2. **Resolve the budget override approval** from the approvals queue. Budget approvals are the formal path an agent uses to ask for more headroom without a human manually raising the cap.

Both flows are described in more detail in the approvals and costs guides.

---

## Apps

Plugins can add their own pages to a project. They show in the settings sidebar under **Apps**, by the name the plugin gives them. For example, the example File Browser plugin adds a **Files** page. If you see a page not covered in this guide, it comes from a plugin installed on your instance.

When a plugin manages the project, **Apps** also holds **Plugin operations**: the project's tasks that came from that plugin.

---

## Where to go next

- Task-level work: [Managing Tasks](../day-to-day/issues.md).
- The goal model that sits above projects: [Goals](./goals.md).
- The execution surface beneath projects: [Execution Workspaces](./workspaces.md).
- Budget mechanics in more depth: [Costs & Budgets](../day-to-day/costs.md).
