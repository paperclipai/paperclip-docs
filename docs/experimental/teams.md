---
seo_title: Teams (Experimental)
seo_description: Turn on Teams, group people and agents, choose who can see each team, and share private tasks, projects, and databases with a whole team at once.
---

# Teams

Sharing a private task, project, or database one person and one agent at a time gets old fast. Teams let you group people and agents once, then share with the whole group in one step. Teams also keep low-trust agents apart from standard-trust ones.

> **Experimental.** Teams sit behind an instance experimental setting, off by default. The app's warning applies: experimental features may change, break, or be removed without notice.

## Turn it on

1. Open **Settings → Experimental**.
2. Turn on **Teams** — *"Create teams of people and agents, manage team membership and privacy, and share private record databases, projects, and tasks with whole teams."*

Once it's on, the card shows an **Open Teams** button that takes you to the Teams page at `/company/settings/teams`. You'll also find **Teams** in the settings sidebar, after **Members**.

The card's footnote says what turning it off does: *"Turning this off hides the Teams UI; existing team memberships and security boundaries stay enforced."* While it's off, opening a Teams address sends you to **Settings → General** instead.

## The Teams page

The page is titled **Teams** and lists the teams you can see, with a **Search teams** box. Each row shows the team's name, a lock icon if the team is private, and how many people and agents it has. A row can also carry a badge:

- **Low-trust** — every agent on the team runs under [low-trust review](../administration/trust-and-low-trust-review.md).
- **Mixed trust** — the team has both standard-trust and low-trust agents.

You see open teams and the private teams you belong to. When a standard-trust agent acting for people lists teams, it also sees the active private teams that every one of those people belongs to. Until there are any, the page shows **No teams yet** — *"Create a team to share access across people and agents."*

## Create a team

1. On the Teams page, choose **New team** (or **Create team** on an empty page).
2. Enter a **Name**.
3. Choose its **Privacy**:
   - **Private** — *"Only team members"*. This is the default.
   - **Open to company** — *"Everyone in the company"*.
4. Choose **Create team**.

The question mark next to **Privacy** explains that the choice controls two things: **Team visibility**, meaning who can see the team and its member list, and **Default for new resources** the team owns.

You become the new team's lead, and Paperclip opens the team for you.

## Add people and agents

Open a team from the list. Its page has two tabs, **Members** and **Settings**.

On **Members**, pick someone from **Add a person or agent**, choose a role (**Member** or **Lead**), and choose **Add**. Each member's row shows **Person**, **Agent**, or **Agent · Low-trust**. If you manage the team, you can change a member's role from the drop-down on their row or remove them with the trash icon.

The trust rules below decide which agents can join. When you pick an agent whose trust level doesn't match the agents already on the team, the page explains why and **Add** stays disabled.

## Trust rules

An agent can join a team only if its trust level matches the agents already on it. The rules apply to agents; people aren't affected by them.

| Rule | Message |
| --- | --- |
| A low-trust agent can't join a team that has standard-trust agents. | *"Low-trust agents can't join a team with standard-trust agents. Create a separate team for low-trust agents."* |
| A standard-trust agent can't join a team that has low-trust agents. | *"Standard-trust agents can't join a team with low-trust agents. Share reviewed tasks with them instead."* |
| A low-trust agent can belong to one active team at most. | *"Agents with the low_trust_review trust preset can belong to at most one active team"* |
| A low-trust agent can't be a team lead. | **Lead** is greyed out in the role drop-down. |
| A low-trust agent can't create or manage teams. | *"Low-trust agents cannot create or manage teams."* |

Changing an agent's trust preset follows the same rules. Paperclip refuses to switch an agent to low-trust review while its team has standard-trust agents (*"Remove this agent from its team before switching to low-trust review, because the team includes standard-trust agents."*), and to switch it to standard trust while its team has low-trust agents (*"Remove this agent from its team before upgrading to standard trust, because the team includes low-trust agents."*). Switching a team lead to low-trust review makes it a **Member** on every team it leads.

### What a low-trust agent's team gives it

A low-trust agent that belongs to exactly one active team can also work with what is shared with that team: projects the team owns or that are shared with it, tasks shared with it (and their private subtasks), and the team's other low-trust agents, though an explicit boundary that lists projects, tasks, or agents keeps only those that are also on its list. Archiving the team pauses this. When the team has low-trust agents, the archive confirmation says so: *"Archiving pauses team-scoped access for low-trust agents on this team until they are moved to another active team or given an explicit boundary."*

## Share with a team

When Teams is on, the share pickers list **Teams** alongside people and agents:

- On a private task, open **Share…** and use **Choose a person, agent, or team…** in **Who can access this task**. See [Private tasks and sharing](../guides/day-to-day/issues.md#private-tasks-and-sharing).
- On a private project, open **Manage access** and use **Add a person, agent, or team** in **Private project access**. See [Projects](../guides/projects-workflow/projects.md).
- On a private record database, open **Share…** and use **Add a person, agent, or team**. See [Record Databases](record-databases.md).

The pickers offer the teams you lead, or, if you're a company owner or admin, every team you can see. Paperclip checks the same rule when the share is saved.

### Sharing can unassign low-trust agents

Sharing a private task or a private project with a team that has standard-trust agents works like sharing it with a standard-trust agent: low-trust agents assigned to the affected private tasks are unassigned. A task that was `in_progress` goes back to `todo`. The dialogs warn you before you add the team. On a task, when low-trust agents would be affected, the warning names the team and those agents, and says sharing *"will lock"* them *"out of writing and automatically unassign them."* On a project it says the grant *"will automatically unassign any low-trust agents on tasks in this project and block them from writing to those tasks."*

The same unassigning happens when a standard-trust agent joins a team that already has private work shared with it, or when an agent on such a team is switched from low-trust review to standard trust. Each unassignment is recorded in the activity log as `issue.low_trust_auto_unassigned`.

## Team settings and archiving

On the **Settings** tab you can rename the team and change its **Privacy**, then choose **Save changes**. Below that, **Archive team** — *"Hide from pickers and keep audit history."* — has an **Archive** button. Archiving asks you to confirm in **Archive *name*?**.

## The team profile

A team also has a profile page at `/teams/<team-id>`. You reach it from the list of teams on an agent's or a person's profile. It shows the team's privacy, its **People** and **Agents**, and buttons for **New task** and, if you manage the team, **Team settings**.

## Private teams and break-glass access

Only members see a private team on the Teams page and can open it. A company owner or admin who opens a private team they aren't on sees **Private team** with an **Inspect with break-glass** button. Opening it asks for a **Reason**, then **Open with audit log** shows the team and records `team.break_glass_read` in the activity log.

## Who can do what

| Action | Who |
| --- | --- |
| Create a team | Anyone with the `teams:create` permission. Owners, Admins, and Operators have it by default; Viewers don't. See [Roles & Permissions](../administration/roles-and-permissions.md#the-permission-keys). |
| Add or remove members, change roles, edit settings, share with the team | The team's leads, and company owners and admins. |
| Archive a team | Company owners and admins only (*"Only a company owner or admin can archive a team"*). |

## API

The routes live under `/api/companies/{companyId}/teams`:

| Method and path | What it does |
| --- | --- |
| `GET /teams` | List teams. Query: `includeArchived`, `subjectType` with `subjectId` (the teams one person or agent is on), `breakGlass`. |
| `POST /teams` | Create a team. Body: `name` (required), `slug`, `description`, `icon`, `color`, `defaultResourceVisibility` (`team_private` or `company_open`, default `team_private`). Returns `201`. |
| `GET /teams/{teamId}` | Read one team. Add `breakGlass=true` for an audited read of a private team. |
| `PATCH /teams/{teamId}` | Change `name`, `slug`, `description`, `icon`, `color`, or `defaultResourceVisibility`. |
| `DELETE /teams/{teamId}` | Archive the team. |
| `GET /teams/{teamId}/members` | List members. |
| `POST /teams/{teamId}/members` | Add a member. Body: `subjectType` (`user` or `agent`), `subjectId`, `role` (`lead` or `member`, default `member`). Returns `201`. |
| `PATCH /teams/{teamId}/members/{memberId}` | Change `role`. |
| `DELETE /teams/{teamId}/members/{memberId}` | Remove a member. |

A trust-rule refusal comes back as `409` with the code `low_trust_team_mixed_trust_conflict` or `low_trust_agent_single_team_limit`, or as `403` for a low-trust lead or a low-trust caller. A person you add must be an active member of the company, or the request returns `422`. These routes work whether or not the Teams toggle is on.
