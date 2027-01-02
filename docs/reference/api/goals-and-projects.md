---
paperclip_version: v2026.1221.0
seo_title: Goals and Projects API
seo_description: Goals form the higher-level intent tree; projects group the concrete deliverables under them. Endpoints for both, and how the two link together.
---

# Goals and Projects

Goals answer “why are we doing this?” Projects answer “what concrete deliverable are we organizing around?” In Paperclip, goals form the higher-level intent tree, while projects group work, workspaces, and runtime behavior around a deliverable.

---

## At a Glance

| Concept | Use it for | Key fields | Notes |
|---|---|---|---|
| Goal | Company mission, team objective, or agent/task objective | `title`, `description`, `level`, `status`, `parentId`, `ownerAgentId` | `level` defaults to `task`; `status` defaults to `planned` |
| Project | A deliverable with linked goals and workspaces | `name`, `description`, `status`, `goalId` / `goalIds`, `leadAgentId`, `targetDate`, `env`, `executionWorkspacePolicy` | `goalIds` is preferred; `goalId` is kept in sync for legacy callers |
| Workspace | A repository or local folder attached to a project | `name`, `sourceType`, `cwd`, `repoUrl`, `repoRef`, `defaultRef`, `visibility`, `runtimeConfig`, `isPrimary` | The first workspace becomes primary automatically |

All of these endpoints are company-scoped. If you cannot access the company, you cannot list or mutate its goals or projects.

---

## Goals

Goals are the planning layer. They are useful when you want to express strategy, break objectives into sub-goals, or attach ownership to a specific agent.

Goal levels are:

- `company`
- `team`
- `agent`
- `task`

Goal statuses are:

- `planned`
- `active`
- `achieved`
- `cancelled`

### Fields

- `title` is required.
- `description` is optional.
- `level` defaults to `task` if you omit it.
- `status` defaults to `planned` if you omit it.
- `parentId` links the goal to another goal.
- `ownerAgentId` links the goal to an agent.

### Routes

### List Goals

```
GET /api/companies/{companyId}/goals
```

Returns all goals for the company.

### Get Goal

```
GET /api/goals/{goalId}
```

Returns a single goal by ID. The API checks company access after the goal is found.

### Create Goal

Use this when you want to define a new objective or sub-objective.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -X POST "http://localhost:3100/api/companies/{companyId}/goals" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "title": "Launch onboarding revamp",
    "description": "Reduce time-to-first-success for new users",
    "level": "company",
    "status": "active"
  }'
```

<!-- tab: JavaScript -->

```js
await fetch(`http://localhost:3100/api/companies/${companyId}/goals`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    title: "Launch onboarding revamp",
    description: "Reduce time-to-first-success for new users",
    level: "company",
    status: "active",
  }),
});
```

<!-- tab: Python -->

```python
import requests

requests.post(
    f"http://localhost:3100/api/companies/{company_id}/goals",
    headers={"Authorization": f"Bearer {token}"},
    json={
        "title": "Launch onboarding revamp",
        "description": "Reduce time-to-first-success for new users",
        "level": "company",
        "status": "active",
    },
)
```

<!-- /tabs -->

### Update Goal

Use this to move a goal forward, change ownership, or re-parent it.

```
PATCH /api/goals/{goalId}
{
  "status": "achieved",
  "description": "Updated description",
  "ownerAgentId": "{agentId}"
}
```

This is a partial update. Any field you omit stays unchanged.

On create and update, `parentId` must point at a goal in the same company. Otherwise you get `422` with `Parent goal not found in this company`. A plugin that patches a goal gets the same check, and is refused with `Invalid goal update` for a bad patch or `Goal company cannot be changed` if it tries to move the goal to another company.

### Delete Goal

```
DELETE /api/goals/{goalId}
```

Deletes the goal and returns the deleted row.

---

## Projects

Projects sit one level below goals in day-to-day execution. Use a project when you want to organize a deliverable, attach workspaces, and group related issues under one practical container.

Projects have a few important implementation details:

- `goalIds` is the preferred way to link a project to one or more goals.
- `goalId` is still accepted for compatibility, but the service keeps it in sync with the first linked goal.
- Project names are normalized so shortname-style references stay unique within a company.
- If you omit `color`, Paperclip assigns one automatically from its project palette.
- The returned project includes `urlKey`, `goalIds`, `goals`, `codebase`, `workspaces`, `primaryWorkspace`, and `executionWorkspacePolicy`.

### Fields

- `name` is required.
- `description` is optional.
- `visibility` is `open` or `private`. Left out, it's `open`, unless the project has an owning team whose default visibility is team-private, in which case it's `private`. A private project is visible to its access members and, for a team-owned project, the owning team's members — see [Project Access Members](#project-access-members). Being an instance admin doesn't by itself make a private project visible. Changing `visibility` on an existing project takes a board user who can read the project and is its privacy owner, the lead of its owning team, a company owner or admin, or an instance admin; another board user who can read it gets `403` with `Only the project privacy owner, team lead, or an administrator can change project access`. Whoever makes a project private is added as a member, except a person creating a team-owned private project. When an agent creates a private project, Paperclip adds the agent as a member, along with the person it's acting for, if any.
- `status` defaults to `backlog`.
- `leadAgentId` is optional.
- `decisionOwnerUserId` is optional: the person who gets this project's inbox cards that nobody else owns, ahead of the company's default decision owner. Only a board user can change it, the person you pick has to be an active company member, and sending `null` removes it. See [Decision owners](attention.md#decision-owners).
- `targetDate` is optional.
- `goalIds` is preferred for new code.
- `workspace` can be supplied during create to seed the first workspace in the same request.
- `env` is the project environment binding config. Secret bindings are normalized before storage.
  Some plugin environments set certain variables on their own tasks (their driver's `protectedEnvironmentKeys`). If `env` contains one of those, create and update still save it, but the response adds a `configurationWarnings` array with one entry per such variable: `code` is `protected_environment_variable`, `field` is the variable's path (such as `env.KEY`), and `message` names the environments that set it. Agents that run in those environments may see the platform's value instead of yours, so rename the variable or remove it if you need your own value to win.
- `executionWorkspacePolicy` is an advanced runtime policy object. Set its `storageProviderPluginId` to an installed plugin's ID to let that plugin own the project's storage and task workspaces (see [Plugins that store your project's code](../../administration/plugins.md#plugins-that-store-your-projects-code)); set it to `null` to keep Paperclip's local behavior. If you leave it unset when you create a project, storage comes from an environment (see `environmentId` below). A plugin's project default doesn't attach a project to that plugin by itself. If you set both a storage plugin and an environment, they must agree, or the request fails with `409` and the code `project_environment_incompatible`. Storage is fixed once the project exists: an update that asks for different storage, in either direction, fails with `409` and the code `project_storage_locked` (*"A project stays on the workspace storage chosen when it was created"*). An update that leaves `storageProviderPluginId` out keeps the current storage.
- Project responses return the saved `executionWorkspacePolicy` as is, plus a separate `workspaceProvider` object showing what applies: `source` (`project` when the policy holds a saved choice, including `null`, or `core` when it holds none), the selected `pluginId` and `displayName`, the available `providers` (each with `id`, `displayName`, and `isDefault`), the resulting `effectivePolicy`, and any `error`.
- `environmentId` is create-only and picks the project's storage. Send one of the environments from [List Project Environments](#list-project-environments) and the project takes the storage that environment uses. Paperclip doesn't save the environment on the project: the project's runs still go to each agent's default environment, then the instance default. Leave it out (and leave `storageProviderPluginId` unset) and Paperclip uses `defaultEnvironmentId` from [List Project Environments](#list-project-environments).
- `expectedStorageProviderPluginId` is an optional safety check you can send on create. Pass the `storageProviderPluginId` you saw for that environment in [List Project Environments](#list-project-environments) (`null` for Paperclip's own storage). If the environment's storage has changed since then, the request fails with `409` and the code `project_environment_incompatible` instead of quietly picking different storage.
- `archivedAt` can be set when archiving a project.

Project statuses are:

- `backlog`
- `planned`
- `in_progress`
- `completed`
- `cancelled`

### Routes

### List Projects

```
GET /api/companies/{companyId}/projects
```

Most of the time you want to see the work that is still live, so this route returns the company's active projects and leaves archived ones out. A project counts as archived once it has an `archivedAt` value, which you set through [Update Project](#update-project).

When you do need the archived ones — an audit, a "show everything" view, a migration script — ask for them with `includeArchived`.

#### Query Parameters

| Param | Description |
|---|---|
| `includeArchived` | Set to `true` to include archived projects in the list. Anything else, including omitting it, returns active projects only. |

```
GET /api/companies/{companyId}/projects?includeArchived=true
```

The value is matched as the exact string `true`, so `includeArchived=1` and `includeArchived=TRUE` do not opt you in.

**Behaviour change:** archived projects used to come back in this list by default. If you have an integration that was reading archived projects from this route, add `includeArchived=true` to keep the results you had before, or filter on `archivedAt` yourself if you only wanted the active ones all along.

### List Project Environments

```
GET /api/companies/{companyId}/project-environments
```

Use this before creating a project to see where its working files can live. It returns:

- `groups` — one entry per storage owner. Each has a `storageProviderPluginId` (`null` for Paperclip's own storage) and its `environments`, each with just an `id` and `name`. Environments in the same group can share a project's working files.
- `defaultEnvironmentId` — the instance default environment (local when none is set), when it can hold project storage. Forced Kubernetes execution picks the Kubernetes environment instead, and managed-sandbox-only mode replaces local with the managed sandbox. If the default can't hold project storage and there's only one group, this is the first environment in that group, so a single storage option is used automatically. The default environment comes first in its group, and its group comes first in `groups`; everything else is sorted by name.
- `error` — a message when the default environment can't be used and no fallback was picked (`defaultEnvironmentId` is `null`), otherwise `null`.

It leaves out environments a project can't use, and it never returns provider configuration.

When `error` is set, creating a project without an `environmentId` (and without a `storageProviderPluginId`) fails with `409` and the code `project_environment_unavailable`. Send one of the listed environments instead. Asking for an environment that isn't listed fails the same way, with *"The selected environment is unavailable for this project. Select an available environment."*

### List Project Repositories

```
GET /api/companies/{companyId}/project-repositories
```

Lists the GitHub repositories you can add to a project, from the GitHub connections available to you. It returns `repositories`, `connections` (each with `id` and `name`), `connectionCount`, and `failedConnectionCount` (connections whose repositories couldn't be loaded). An agent caller has to be in a task-bound run with a responsible user (`403 Repository access requires a responsible user` when the run has none).

Paperclip keeps a recent copy of this list. Add `refresh=true` (or `refresh=1`) to load it again from your connections instead. A refresh repeated within 10 seconds can return the list the previous refresh loaded. Refreshing is board-only. This is what **Refresh repositories** in the app does.

### Get Project

```
GET /api/projects/{projectId}
```

You can pass either a UUID or a unique project shortname in `:projectId`. If the shortname is ambiguous, the API returns `409 Conflict` and asks you to use the UUID.

### Create Project

If you provide `workspace`, the project is created and the workspace is created in the same request. If the workspace payload is invalid, the project creation is rolled back and the API returns `422`.

To give the project its [background GitHub authorization](#project-git-authorization) in the same request, add `gitAuthorizationGrantId` (optional) with one of your grant IDs from `GET /api/companies/{companyId}/project-git-authorizations`. Only a signed-in board user can send it, and the grant is checked the same way as on `PUT /api/projects/{projectId}/git-authorization`. If the check fails, the project isn't created.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -X POST "http://localhost:3100/api/companies/{companyId}/projects" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "Auth System",
    "description": "End-to-end authentication and session flow",
    "goalIds": ["{goalId}"],
    "status": "planned",
    "workspace": {
      "name": "auth-repo",
      "cwd": "/path/to/workspace",
      "repoUrl": "https://github.com/org/repo",
      "repoRef": "main",
      "isPrimary": true
    }
  }'
```

<!-- tab: JavaScript -->

```js
await fetch(`http://localhost:3100/api/companies/${companyId}/projects`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    name: "Auth System",
    description: "End-to-end authentication and session flow",
    goalIds: [goalId],
    status: "planned",
    workspace: {
      name: "auth-repo",
      cwd: "/path/to/workspace",
      repoUrl: "https://github.com/org/repo",
      repoRef: "main",
      isPrimary: true,
    },
  }),
});
```

<!-- tab: Python -->

```python
import requests

requests.post(
    f"http://localhost:3100/api/companies/{company_id}/projects",
    headers={"Authorization": f"Bearer {token}"},
    json={
        "name": "Auth System",
        "description": "End-to-end authentication and session flow",
        "goalIds": [goal_id],
        "status": "planned",
        "workspace": {
            "name": "auth-repo",
            "cwd": "/path/to/workspace",
            "repoUrl": "https://github.com/org/repo",
            "repoRef": "main",
            "isPrimary": True,
        },
    },
)
```

<!-- /tabs -->

### Update Project

Use this to change status, goals, target date, environment bindings, archive state, or other project metadata.

```
PATCH /api/projects/{projectId}
{
  "status": "in_progress",
  "goalIds": ["{goalId}"],
  "archivedAt": null
}
```

This endpoint also accepts the legacy `goalId` field, but `goalIds` should be preferred.

A project has no environment of its own to change. Update ignores `environmentId` and `expectedStorageProviderPluginId`, and the project's runs follow each agent's environment. Its storage can't change either; see `executionWorkspacePolicy` in the project fields above.

### Delete Project

```
DELETE /api/projects/{projectId}
```

Deletes the project and returns the deleted row.

### Project Access Members

A private project is visible only to the people and agents on its access list. Use these routes to see and change who's on it.

```
GET    /api/projects/{projectId}/access-members
POST   /api/projects/{projectId}/access-members
DELETE /api/projects/{projectId}/access-members/{memberId}
```

- `GET` lists the members to anyone who can read the project. Each entry includes `subjectType`, `subjectId`, and, for display, `subjectDisplayName` and `subjectAvatarUrl`.
- `POST` adds a member and returns it with `201 Created`. The body names who to add:

  ```json
  { "subjectType": "user", "subjectId": "<user-id>" }
  ```

  `subjectType` is `user`, `agent`, or `team`. The subject must belong to the same company (an active member, for users; a team that isn't archived) — otherwise you get `422` with `Project access member must belong to this company`.
- `DELETE` removes one member by its `memberId` and returns the removed entry. You can't remove the project's privacy owner (`422 The project privacy owner cannot be removed`).

A board user who can read the project can add or remove people and agents when they're its privacy owner, the lead of its owning team, a company owner or admin, or an instance administrator — anyone else who can read it gets `403` with `Only the project privacy owner, team lead, or an administrator can change project access`. Removing members is board-only.

An agent can add members too, within narrow limits, so a manager agent can bring its own reports onto a private project:

- It can only add an agent (otherwise it gets `403` with `User access required` and code `board_access_required`), and only one that reports directly to it and isn't terminated (`403 Agents can only add subordinate agents they manage to a private project`).
- It has to be acting for a person, and every person it acts for must be allowed to change the project's access themselves. Otherwise it gets the same `403` as a board user without permission.
- Low-trust agents can't do it (`403 Low-trust agents cannot create, modify, or delete projects`).

Changes are logged as `project.access_member_added` and `project.access_member_removed`.

### Project Git Authorization

Some work on a project's repositories happens with no task attached, such as a storage plugin provisioning or cleaning up workspaces in the background. For private GitHub repositories, that work needs someone's explicit permission to use their GitHub connection. These routes read and set that permission. In the app, it's the **Background GitHub authorization** section of the project's configuration — see [Background GitHub authorization](../../guides/projects-workflow/projects.md#background-github-authorization).

```
GET /api/companies/{companyId}/project-git-authorizations
GET /api/projects/{projectId}/git-authorization
PUT /api/projects/{projectId}/git-authorization
```

All three routes are board-only and need a signed-in user (`403 A signed-in user is required` otherwise). The company route needs access to the company, `GET` on a project needs read access to it, and `PUT` also needs permission to edit the project's workspaces.

The company route isn't tied to a project, so you can use it before you create one. It returns an array of your eligible grants, each with the IDs of the repositories it can reach:

```json
[
  { "grantId": "<grant-id>", "connectionName": "GitHub", "login": "octocat", "repositoryIds": ["123456"] }
]
```

The project routes return:

```json
{
  "grantId": "<grant-id or null>",
  "authorizedByUserId": "<user-id or null>",
  "authorizedRepositoryIds": ["123456"],
  "options": [
    { "grantId": "<grant-id>", "connectionName": "GitHub", "login": "octocat", "repositoryIds": ["123456"] }
  ]
}
```

- `grantId` and `authorizedByUserId` describe the current authorization, or are `null` when there isn't one.
- `authorizedRepositoryIds` lists the GitHub repository IDs the current authorization's connection can reach, limited to repositories on the project or reachable by your own connections. It's empty when there's no authorization or it's no longer usable.
- `options` lists only *your own* GitHub connection grants that you could choose: active, personal, on an active GitHub connection that's enabled, and with at least one GitHub installation and repository. The connection doesn't have to be installed for the whole company. Healthy connections come first, then the most recently granted. On a project, it also leaves out grants that can't reach every private GitHub repository on the project. Members with the `viewer` role get an empty list. Each option's `repositoryIds` lists the repositories that grant can reach.

To authorize the project, send one of your `options`:

```json
{ "grantId": "<grant-id>" }
```

Send `{ "grantId": null }` to revoke it. Choosing a grant that isn't one of your own eligible options returns `403 Select your own active GitHub authorization`, a grant that can't reach one of the project's private GitHub repositories returns `403 Project GitHub authorization does not include this repository; refresh Connector access`, and you can't authorize an archived project (`404 Active project not found`). Paperclip stores only the grant ID and who consented, never a credential. Changes are logged as `project.git_authorized` and `project.git_authorization_revoked`. Agents can't call these routes.

You can also authorize while changing a project's repositories. `PUT /api/projects/{projectId}/repositories` takes `repositoryIds` and an optional `gitAuthorizationGrantId`. With a grant ID, Paperclip saves the repositories and the authorization together and checks the grant against the new repositories; if the grant is refused, the repository change isn't saved either.

---

## Project Workspaces

A project can have one or more workspaces. The primary workspace is the default workspace for project-scoped work.

Workspace source types supported by the code are:

- `local_path`
- `git_repo`
- `remote_managed`
- `non_git_path`

Validation rules:

- A workspace must include at least one of `cwd` or `repoUrl`.
- A `remote_managed` workspace must include `remoteWorkspaceRef` or `repoUrl`.
- The first workspace in a project becomes primary automatically.
- Passing `isPrimary: true` makes that workspace primary.
- If you remove the primary workspace, Paperclip promotes another workspace automatically.

### Choosing the Default Repository

In a project with several GitHub repositories, the default repository is the one whose workspace is primary. To pick it while you save the project's repositories, add `defaultRepositoryId` to the body of `PUT /api/projects/{projectId}/repositories`:

```json
{ "repositoryIds": ["123456", "789012"], "defaultRepositoryId": "789012" }
```

- `defaultRepositoryId` is optional and must be one of the `repositoryIds`; otherwise the request fails with `400 defaultRepositoryId must be one of repositoryIds`. Like `repositoryIds`, it's a GitHub repository ID written as a string of digits.
- Paperclip makes that repository's workspace the primary one and clears `isPrimary` on the project's other workspaces.
- The response is the updated project. The change is logged as `project.repositories_updated`, with `defaultRepositoryId` in the details when you sent one.
- Only board users can call this route.

The project's `executionWorkspacePolicy` no longer has a `defaultProjectWorkspaceId` field. Use the primary workspace, through `defaultRepositoryId` here or `isPrimary` on a workspace, to choose where project work goes by default.

### List Workspaces

```
GET /api/projects/{projectId}/workspaces
```

Returns all workspaces for the project.

### Create Workspace

Workspaces can be created after the project already exists.

```
POST /api/projects/{projectId}/workspaces
{
  "name": "auth-repo",
  "cwd": "/path/to/workspace",
  "repoUrl": "https://github.com/org/repo",
  "repoRef": "main",
  "isPrimary": true
}
```

### Update Workspace

```
PATCH /api/projects/{projectId}/workspaces/{workspaceId}
{
  "name": "auth-repo-main",
  "isPrimary": true
}
```

Updating a workspace can also change its `cwd`, `repoUrl`, `repoRef`, `defaultRef`, `visibility`, `setupCommand`, `cleanupCommand`, `remoteProvider`, `remoteWorkspaceRef`, `sharedWorkspaceKey`, `metadata`, and `runtimeConfig`.

### Delete Workspace

```
DELETE /api/projects/{projectId}/workspaces/{workspaceId}
```

Deletes the workspace and returns the deleted row.

### Workspace Runtime Services

This endpoint controls runtime services attached to a specific project workspace.

```
POST /api/projects/{projectId}/workspaces/{workspaceId}/runtime-services/{action}
```

`action` must be one of:

- `start`
- `stop`
- `restart`

Important behavior from the code:

- `start` and `restart` require the workspace to have a local path (`cwd`).
- `start` and `restart` also require workspace runtime configuration.
- The route updates the workspace `desiredState` to `running` or `stopped`.
- The response includes the updated workspace and an operation record.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -X POST "http://localhost:3100/api/projects/{projectId}/workspaces/{workspaceId}/runtime-services/start" \
  -H "Authorization: Bearer <token>"
```

<!-- tab: JavaScript -->

```js
await fetch(
  `http://localhost:3100/api/projects/${projectId}/workspaces/${workspaceId}/runtime-services/start`,
  {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  },
);
```

<!-- tab: Python -->

```python
import requests

requests.post(
    f"http://localhost:3100/api/projects/{project_id}/workspaces/{workspace_id}/runtime-services/start",
    headers={"Authorization": f"Bearer {token}"},
)
```

<!-- /tabs -->

---

## Practical Model

Use a goal when you want to capture intent and hierarchy. Use a project when you want to attach actual work: workspaces, runtime behavior, and issue execution. In practice, most teams create a company goal, add one or more supporting goals, then create a project that points at the work they want the agents to execute against.

When you are unsure which one to create, ask:

- “Is this about why we exist?” Create or update a goal.
- “Is this a deliverable with real code or files?” Create or update a project.
- “Do I need a repo or directory to run work against?” Add a workspace.

