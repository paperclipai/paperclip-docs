---
paperclip_version: v2026.1202.0
seo_title: Skills Reference
seo_description: The reference for company skills: file shape on disk, the install pipeline, attaching to agents, scoping rules, canonical keys, and versioning.
---

# Skills Reference

This is the reference for company skills: the file shape on disk, the install pipeline, how skills are attached to agents, scoping rules, the canonical key form, versioning, and troubleshooting.

For the conceptual introduction and the UI walkthrough, read the [Skills guide](../guides/org/skills.md). For the REST surface specifically, see [Agents API → Skills](./api/agents.md#skills).

If you want to browse Paperclip's shipped skill catalog, start with the [Bundled skills](./skills/bundled.md) and [Optional skills](./skills/optional.md) indexes. Those pages group every shipped catalog skill by category and link to the full per-skill reference pages.

> **Adapter caveat.** Some adapters (notably `openclaw_gateway`) cannot push skill files into the runtime. Assignment is still recorded, but the actual sync mode is reported as `unsupported`. This is covered under [Scoping rules](#5-scoping-rules) below.

---

## 1. Skill file shape

A skill is a folder containing a `SKILL.md` at its root:

```
my-skill/
├── SKILL.md
├── references/
│   └── examples.md
├── scripts/
│   └── run.sh
└── assets/
    └── logo.png
```

`SKILL.md` is YAML frontmatter plus a Markdown body:

```markdown
---
name: code-review
description: >
  Use when asked to review a pull request or code diff.
  Don't use when writing new code from scratch.
---

# Code Review

When reviewing code, check the following...
```

The frontmatter is parsed by Paperclip's own minimal YAML reader (`parseFrontmatterMarkdown` in `server/src/services/company-skills.ts`). It supports flat scalars, nested objects, and list literals — not the full YAML grammar.

### Frontmatter fields

| Field | Required | Type | Notes |
|---|---|---|---|
| `name` | recommended | string | Human-readable label. Falls back to the slug when missing. |
| `description` | recommended | string | The routing logic the agent reads first. Block scalars (`>`, `|`) are supported. |
| `slug` | optional | string | Stable kebab-case identifier. Derived from `name` (or the folder name) if absent, normalized via `normalizeAgentUrlKey`. |
| `key` / `skillKey` | optional | string | Canonical key override. See [Naming collisions](#7-naming-collisions-and-resolution). |
| `metadata` | optional | object | Arbitrary record persisted alongside the skill. Recognised sub-fields are listed below. |

Recognised `metadata` sub-fields (all optional):

| Path | Used for |
|---|---|
| `metadata.skillKey` / `metadata.canonicalKey` / `metadata.paperclipSkillKey` | Carry a canonical key across imports. |
| `metadata.paperclip.skillKey` / `metadata.paperclip.key` | Same, nested under a `paperclip` block. |
| `metadata.sourceKind` | One of `paperclip_bundled`, `github`, `skills_sh`, `url`, `local_path`, `project_scan`, `managed_local`, `catalog`. |
| `metadata.sources[]` | List of source descriptors written by skills.sh and similar packagers. Each entry can include `kind` (`github-dir`, `github-file`, `url`), `repo`, `path`, `commit`, `trackingRef`, `hostname`, `url`, `rawUrl`. |
| `metadata.owner` / `metadata.repo` / `metadata.ref` / `metadata.trackingRef` | GitHub coordinates used for update checks. |

Anything else under `metadata` is round-tripped untouched.

### Body

After the closing `---`, write Markdown. There is no length limit, but the agent loads the entire body into context once it decides the skill is relevant — keep it short and put long material in supporting files.

### Supporting files

Files placed in these subfolders are recognised and classified automatically (`classifyInventoryKind`):

| Folder | Inventory kind | Trust level contribution |
|---|---|---|
| `references/` | `reference` | markdown only |
| `scripts/` | `script` | scripts/executables |
| `assets/` | `asset` | assets |

A skill's overall **trust level** is derived from the highest classification in its inventory: `markdown_only` < `assets` < `scripts_executables`.

When importing from a project workspace where `SKILL.md` lives at the repo root (rather than a dedicated skill folder), Paperclip switches to `project_root` inventory mode and only walks `references/`, `scripts/`, and `assets/` — so it does not slurp the entire repository.

### Example skills you can read

Bundled with the Paperclip server (`skills/` next to the server):

- `paperclip` — base heartbeat procedure.
- `paperclip-board` — manage a company as a board member via chat: onboarding (company creation, CEO setup, hiring plans), agent management, approvals, task monitoring, cost oversight, and work-product review. Set up by `paperclipai board setup`.
- `paperclip-create-agent` — governance-aware hire workflow.
- `paperclip-converting-plans-to-tasks` — the Paperclip way of translating a plan into assigned issues with the right specialty, dependencies, and parallelization.
- `para-memory-files` — file-based memory using Tiago Forte's PARA method, covering the knowledge-graph, daily-notes, and tacit-knowledge layers plus weekly synthesis and recall.

Community examples in [`paperclipai/companies`](https://github.com/paperclipai/companies):

- `companies/skills/company-creator/SKILL.md`
- `companies/skills/readme-updater/SKILL.md`

These are the canonical references for the file shape, frontmatter style, and supporting-file layout.

### Artifact upload in the bundled `paperclip` skill

The bundled `paperclip` skill ships an artifact-upload helper so that work products end up on the issue, not stranded in the agent's workspace. Its **Generated Artifacts and Work Products** section in `SKILL.md` tells the agent that whenever a run produces a user-inspectable file, it should upload that file to the current issue before final disposition — a local filesystem path is useless to board users, reviewers, and cloud operators who can't reach the agent workspace.

The skill bundles a helper script at `scripts/paperclip-upload-artifact.sh` (relative to the installed skill directory) and a reference doc at `references/artifacts.md`. The helper takes a file path plus `--title` and `--summary` flags:

```bash
scripts/paperclip-upload-artifact.sh path/to/output.webm \
  --title "Walkthrough render" \
  --summary "Rendered walkthrough for review"
```

It reads the run's environment — `PAPERCLIP_API_URL`, `PAPERCLIP_API_KEY`, `PAPERCLIP_COMPANY_ID`, `PAPERCLIP_TASK_ID`, and `PAPERCLIP_RUN_ID` — then uploads the file as an issue attachment, creates an attachment-backed artifact work product (the default), and prints issue-safe markdown links the agent can drop into its final comment. The underlying upload route is the attachment endpoint documented under [Issues API → Attachments](./api/issues.md#attachments).

### Monitors and watchers in the bundled `paperclip` skill

When an agent writes "I've set a watcher and I'll check back once CI finishes", you want that to be true — otherwise the issue quietly stalls while you wait for a wake-up that was never scheduled. The bundled `paperclip` skill has a **Monitors and Watchers** section whose whole job is to keep what an agent says in its comments matched to what is actually stored on the issue.

The reason it needs saying: a run (heartbeat) is an ephemeral execution window, and nothing keeps watching after it exits. The only thing that can auto-resume an issue on its own is a persisted **issue monitor** — durable state on the issue itself (`monitorNextCheckAt`, `monitorScheduledBy`, plus an execution-policy `monitor` block carrying `kind`, `serviceName`, `externalRef`, `timeoutAt`, and `maxAttempts`). A server-side scheduler (`tickDueIssueMonitors`) polls for issues whose `monitorNextCheckAt` has passed and wakes the assignee agent again with `PAPERCLIP_WAKE_REASON=issue_monitor_due`. That is timer-based polling, not an event subscription: Paperclip is not notified the moment CI or another external check finishes, it just wakes the agent on a schedule so it can look again.

A stored timestamp is necessary but not sufficient. For a monitor to fire, the issue must be assigned to an agent (`assigneeAgentId` set) with **no** user assignee (`assigneeUserId` is null), and it must be in `in_progress` or `in_review`. The on-demand trigger enforces the same conditions, so a monitor parked on a user-assigned, `backlog`, `blocked`, or closed issue never fires.

So the skill holds agents to three rules:

- **Only claim a watcher exists after actually scheduling one.** Describing one in a comment does not create it. The agent schedules it by setting `executionPolicy.monitor.nextCheckAt` (with `kind`/`serviceName`/`externalRef`/`timeoutAt`/`maxAttempts`) via `PATCH /api/issues/{id}`, then confirms the issue really reports a non-null `monitorNextCheckAt` under the eligibility conditions above. A check can be run on demand with `POST /api/issues/{id}/monitor/check-now`.
- **Describe it in checkable terms** — the monitor's kind, its next check time, and its attempt/timeout bounds, rather than a vague "a watcher will wake me". If the agent cannot name those, it has not scheduled one and must not imply that it has.
- **Never imply a live watcher on a task being marked `done`.** `done` means no follow-up on this issue, which contradicts an ongoing watcher. If real re-checking is still needed, the agent keeps the issue in `in_progress`/`in_review` with a scheduled monitor instead of closing it.

None of this rests on the agent's good manners. The disposition guard rejects an agent move to `in_review` with `invalid_issue_disposition` unless a real review path exists — an interaction, an approval, a human reviewer, a typed execution participant, or an actually-scheduled monitor with a real `monitorNextCheckAt` — and the recovery classifier flags `in_review_without_action_path` for anything parked with no live wake path.

Issue monitors are a separate mechanism from [task watchdogs](../guides/projects-workflow/task-watchdogs.md), which you attach to an issue yourself to double-check a subtree that has come to rest.

### Recent guidance in the bundled skills

A few smaller changes to the bundled skills are worth knowing about, because they change what you'll see agents do:

- **Wake context comes in the prompt.** The `paperclip` skill now tells agents that adapters deliver the wake payload — the compact issue summary plus the batch of new comments that triggered the run — as a section of the run prompt, and to read that section first. Agents no longer look for it in a separate environment variable.
- **Open questions get a text box.** When an agent needs a free-text answer from you, the `paperclip` skill now gives it a complete `ask_user_questions` payload that renders a text field (a `questionSet` question with `answerMode: "text"`), instead of inventing multiple-choice options for something that isn't a choice. Choice cards are reserved for real decisions with at least two meaningful alternatives.
- **Hiring from Paperclip Runner.** The skill's API reference now tells native runner agents to use the `hire_agent` tool when it's available. The new teammate inherits the caller's validated runner, model, permission settings, default environment, and managed AI connection, but gets its own instructions — the caller's secrets, workspace paths, sessions, and instructions aren't copied. Over the REST API the same thing is `"inheritRuntimeFrom": "caller"` on the hire request, which can't be combined with a non-empty `adapterConfig`, `runtimeConfig`, or an explicit `defaultEnvironmentId`. Your hiring permissions and approval policy still apply. A hire can still pick up a credential *reference* the hiring agent already holds, when both are on the same harness in the same company and the request doesn't set `runtimeConfig.aiConnection`. The hiring agent must have no managed AI connection, and the value must be a secret reference, never a plain value. A key the hire request supplies wins, and a Claude hire that supplies any Claude key inherits none of them. The keys are `OPENROUTER_API_KEY` for OpenCode, `OPENAI_API_KEY` and `CODEX_API_KEY` for Codex, `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, and `CLAUDE_CODE_OAUTH_TOKEN` for Claude, and `XAI_API_KEY` for Grok.
- **`paperclip-create-agent` on Paperclip Runner.** Runner agents don't get `PAPERCLIP_API_URL` or `PAPERCLIP_API_KEY`, so the skill now tells them to use the runner's Paperclip tools instead — `get_task_context` and `list_agents` for context, then `search_api` to find the hiring endpoints and `call_api` to call them. If those API tools aren't available, the agent reports that you need to enable runner API tools for the company, keeps the proposed hire in the conversation, and doesn't claim an agent was created.
- **No second checkout when the harness already did it.** If the run's **Paperclip Wake Payload** or **Paperclip Resume Delta** says the harness already checked out this issue for the current run, the `paperclip` skill tells the agent not to call checkout again and to carry straight on. That only covers that issue in that run — an agent that switches to another task still checks it out first, and it never infers a checkout from the issue's status or an earlier run.
- **The completion helper ships with the skill.** `scripts/paperclip-issue-update.sh` — the helper that writes a status and comment and checks the write really landed — is now bundled inside the installed `paperclip` skill. The skill tells agents to run it from the installed skill's own directory, not the task workspace, and to fall back to a verified `PATCH` (rather than searching the disk) when that path isn't available.
- **Artifact helper state stays in the workspace.** `scripts/paperclip-upload-artifact.sh` now keeps its temporary responses and retry receipts in the workspace's private `.paperclip/artifact-helper` folder, so it works inside CLI sandboxes that can't reach the system temp folder. Set `PAPERCLIP_HELPER_STATE_DIR` to put them somewhere else.
- **Incidental feedback.** The `paperclip` skill now mentions the `complain` and `suggestion-box` skills that sit alongside it, and encourages agents to use them when something about the work genuinely warrants it — once, quietly, without letting it interrupt the task. See [Agent complaints and suggestions](../administration/agent-commentary.md).
- **Review handoffs need a real card.** When an agent opens a pull request that a person has to review or merge, the skill tells it to put the PR link in the work product's `url`, create a human-only interaction that names the action, and leave the task `in_review`. A `needs_board_review` flag or a periodic monitor on its own doesn't put a card in front of anyone.
- **Paperclip links stay relative.** The `paperclip` skill now tells agents to write the task, agent, project, approval, and run links it lists, and attachment links such as `/api/attachments/<id>/content`, as relative paths. They should never add a hostname they weren't given, such as `https://paperclip`, `https://paperclip.local` or `http://localhost`, because that host doesn't open for the reader. If an agent's task comment still links a Paperclip board or API route on a made-up host, Paperclip rewrites it to a relative link; localhost links are rewritten only for this company's board pages, and links inside code are left alone. See [Bubbles](../experimental/task-chat.md#bubbles) for exactly which links change.
- **Sandboxed agents can read task context.** The skill's API reference now lists the routes a sandboxed agent can reach through its callback bridge to read what a task points at: company skill details and files (pass `path` to the skill files route to read a referenced script or instruction file), `GET /api/assets/{assetId}/content` for a screenshot embedded in the task, `GET /api/issues/{id}/diagnostics/wakes`, and `POST /api/issues/{id}/monitor/check-now`. Reaching a route doesn't grant access: Paperclip still checks company, task, and skill visibility and monitor-management permission, and changing assets or skill files, or resolving recovery actions, stays off-limits from the sandbox.
- **Routine offers and responsibility conversations (experimental).** The `paperclip` skill tells an agent that finishes work likely to recur, such as a weekly report or a daily check, to offer once to repeat it as a routine with `POST /api/issues/{issueId}/routine-suggestions`, rather than creating a routine itself. It never offers for one-off work, for a task a routine created, for the onboarding task or its subtasks, or for cancelled or unfinished work, and it carries on without the offer on a `409`, or on a `404` when the [Areas & Responsibilities](../experimental/responsibilities.md) setting is off. The skill also covers the conversations a person opens about a responsibility or a manual task: the agent proposes a bar or an automation, which only a person, not the agent, can apply. It also writes a responsibility's status when asked for an update. See the [Responsibilities API](./api/responsibilities.md) for the routes.
- **Reading and changing a person's responsibilities (experimental).** When a person talks about what they're responsible for, or asks to map or check work against their responsibilities, the `paperclip` skill tells the agent to read them first with `list_responsibilities`, `get_responsibility`, and `find_responsibilities_for`, and to ask only when the list is empty. It never invents responsibilities, and a `responsibilities_disabled` error means the feature is off, not that the person has none. When the person directed the run (their own chat or task, or their message woke it), the agent can change their areas and responsibilities, file projects, tasks, routines, and company skills under them, and map routines with `list_routines` and `update_routine`. It says when a change can be undone from the person's Dashboard history (a routine edit from that routine's own history), prefers archiving or letting go over deleting, and posts a confirmation card before any permanent delete. See [Agents that know your responsibilities](../experimental/responsibilities.md#agents-that-know-your-responsibilities).
- **Choosing a runner when hiring.** `paperclip-create-agent` explains that new Codex and Claude Code agents use Paperclip Runner automatically on supported targets, so a saved agent can come back as `adapterType: paperclip_runner` with a resolved `provider`. The optional `runner` field on the create request takes `auto`, `paperclip`, or `legacy`; the skill points agents at `legacy` when someone needs CLI settings the native runtime can't honour (CLI: `paperclipai agent create --runner legacy` or `paperclipai agent hire --runner legacy`).

---

## 2. Installation pipeline

Skills are installed at the **company** level. Once installed, any agent in that company can be assigned the skill.

### Endpoints

| Action | Endpoint |
|---|---|
| List skills | `GET /api/companies/{companyId}/skills` |
| Skill detail (with usage) | `GET /api/companies/{companyId}/skills/{skillId}` |
| Read a file from a skill | `GET /api/companies/{companyId}/skills/{skillId}/files?path=SKILL.md` |
| Update a file (editable skills) | `PATCH /api/companies/{companyId}/skills/{skillId}/files` — see [Safe file updates](#safe-file-updates) |
| Update status (GitHub-managed) | `GET /api/companies/{companyId}/skills/{skillId}/update-status` |
| What a pending source update changes | `GET /api/companies/{companyId}/skills/{skillId}/update-diff` — see [`update-diff` response](#update-diff-response) |
| Pull latest commit | `POST /api/companies/{companyId}/skills/{skillId}/install-update` |
| Delete | `DELETE /api/companies/{companyId}/skills/{skillId}` |
| Create empty (Paperclip-managed) | `POST /api/companies/{companyId}/skills` |
| **Import from a source** | `POST /api/companies/{companyId}/skills/import` |
| **Scan project workspaces** | `POST /api/companies/{companyId}/skills/scan-projects` |

Wherever a route takes `{skillId}`, you can pass the skill's UUID, its key, or its slug if that slug is unique in the company. A reference that doesn't match any skill returns `404`.

Mutating routes require either `agents:create` permission or `permissions.canCreateAgents=true` on the calling agent.

### Safe file updates

`PATCH /api/companies/{companyId}/skills/{skillId}/files` writes one file in an editable skill. The body takes `path`, `content`, and optionally `encoding` (`utf8` or `base64`) and `executable`. Two more optional fields protect you from lost edits:

| Field | What it does |
|---|---|
| `expectedVersionId` | The skill's `currentVersionId` as you last read it. If the skill has moved on since, the write is rejected with `409` and *"Skill version changed. Read the current version before retrying."* Reread the skill and apply your change to the latest version. |
| `idempotencyKey` | 1–240 characters. Makes the write safe to retry: repeat the exact same request with the same key and you get the original result back, with no second version and no second activity entry. Reusing a key with different inputs returns `409` with *"Skill file idempotency key was used with different inputs"*. |

Without `idempotencyKey`, the route responds with the updated file, as before. With it, the response is a small receipt instead:

```json
{
  "skillId": "…",
  "path": "SKILL.md",
  "versionId": "…",
  "studioPath": "/skills/studio/…"
}
```

Either way the write is checked against the `skills.edit` policy action (even on an exact retry), recorded as a new version when the bytes or executable flag changed, and logged as `company.skill_file_updated`. This is the same route the native runner's **Update skill** tool calls when an agent edits a skill — see [Letting an agent improve an existing skill](../guides/org/skills.md#letting-an-agent-improve-an-existing-skill).

### Native Runner skill tools

An agent using the native Runner can save a reusable procedure with `create_skill` or improve an existing editable skill with `update_skill`. These tools are available in Auto (`standard`) and skill-test work, not Ask or pre-acceptance Plan work. They use the company skill API and its existing policy; creating a skill adds it to the library without assigning it to agents.

`update_skill` requires these inputs:

| Field | What to send |
|---|---|
| `skillId` | UUID of the existing skill. |
| `markdown` | The complete primary `SKILL.md`, including valid name and description frontmatter and a nonempty body. |
| `expectedVersionId` | The `currentVersionId` you read before editing. |
| `idempotencyKey` | A 1–240 character retry key. |

```json
{
  "skillId": "<skill UUID>",
  "expectedVersionId": "<currentVersionId>",
  "markdown": "---\nname: release-review\ndescription: Review release notes.\n---\n\n# Review\nCheck each release note against its change.\n",
  "idempotencyKey": "release-review-update-1"
}
```

After a lost response, retry with exactly the same inputs and key to receive the original receipt. After a version conflict, read the current skill, reapply the edit, and use a new key. A key reused with different inputs is a conflict. Policy is checked again on exact retries.

`create_skill` takes `name`, `description`, `markdown`, and `idempotencyKey`, plus an optional `slug`. The name is lowercase and hyphenated; the complete file's name and description must match those inputs, and a supplied slug must equal the name. Company, agent, task, and run identity come from the authenticated run. A successful creation appears as a **Skill created** card in the task thread; see [Skills your agents create during a task](../guides/org/skills.md#skills-your-agents-create-during-a-task). The tool is for newly written content. Its description tells agents to import a `SKILL.md` already in a local directory, repository, URL, or catalog, even when the company library has no match, so the skill keeps its source.

`update_skill_details` changes a skill's catalog details that live outside `SKILL.md`: send `skillId` with `tagline` (one line, up to 120 characters, or `null` to clear it), `categories` (up to 20, replacing the current ones), or both. Without either it changes nothing. The name and description are `SKILL.md` frontmatter, so they change through `update_skill`. It's available in Auto (`standard`) work and uses the skill page's edit policy.

`search_skills` and `load_skill` let a Runner agent use a company library skill that isn't assigned to it. Search takes an optional `query` (up to 240 characters), `limit` (1 to 20, default 10), and `cursor`, and matches key, slug, name, and description. It reads stored records only, so it never syncs a source or fetches a repository. Each result includes the skill's ID and `versionId`, and `nextCursor` gets the next page.

`load_skill` takes `skill` (an ID, an exact key, or a slug that's unique) plus optional `versionId`, `path` (default `SKILL.md`), `offset`, and `fileOffset`. It reads a saved version, so supply the returned `versionId` for every further page or file. Each response carries up to 6,000 characters of text and up to 50 entries from the skill's file list, with `nextOffset` and `nextFileOffset` for more. It reads UTF-8 text up to 16 MiB per file, and refuses binary files and unsafe paths.

Both tools check the run's own company and skill access on each call. Loading doesn't assign the skill or grant any tool or connection access. Completion reviews, skill test runs, and Muse agents don't have these tools.

Implementation reference: [update tool contract](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/packages/paperclip-runner/src/protocol-actions/update-skill.ts) and [tool validation and REST binding](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/server/src/services/skill-tools.ts).

### Import: accepted sources

`POST /api/companies/{companyId}/skills/import` takes one field — `source`. The string is parsed by `parseSkillImportSourceInput`, so all of the following are valid:

```json
{ "source": "https://github.com/paperclipai/paperclip" }
{ "source": "https://github.com/paperclipai/paperclip/tree/main/skills/paperclip" }
{ "source": "https://github.com/paperclipai/paperclip/blob/main/skills/paperclip/SKILL.md" }
{ "source": "paperclipai/paperclip" }
{ "source": "paperclipai/paperclip/paperclip-create-agent" }
{ "source": "https://skills.sh/paperclipai/paperclip/paperclip-create-agent" }
{ "source": "npx skills add paperclipai/paperclip --skill paperclip-create-agent" }
{ "source": "https://example.com/raw/SKILL.md" }
{ "source": "/Users/me/code/my-project/skills/code-review" }
```

Resolution rules:

- `owner/repo` and `owner/repo/skill` are treated as GitHub references.
- `https://skills.sh/...` URLs and `npx skills add ...` commands are unwrapped to the underlying GitHub URL — but the skill is recorded with `sourceType: skills_sh` and the original locator preserved.
- `tree/<ref>` and `blob/<ref>` URLs pin to whatever ref you pass; bare repo URLs resolve the default branch.
- Local paths can point at a single `SKILL.md` file, a folder containing one, or a folder containing many — every `SKILL.md` under it is imported.
- Local paths must resolve (after following symlinks) inside an approved root: the company's managed skills folder, a registered project workspace, or a project's server-managed checkout folder. Anything else is rejected with `403`, code `skill_workspace_boundary_denied`, and the message *"Local skill source is outside approved company workspace roots"*.
- GitHub repository, `tree/…`, and `blob/…` URLs on `github.com`, plus the `owner/repo` shorthand, are filed under a [GitHub skill source](#github-skill-sources): the import creates the source (or adds to the existing one for that repository and branch) and selects the matching skills. These imports return `imported` and `warnings` only and are logged as `company.skill_source_refreshed`. `skills.sh` forms (including `owner/repo/skill`), gists, and other URLs keep the behaviour described below.

### What happens during import

1. Resolve the source (parse → fetch metadata → walk for `SKILL.md` files).
2. For each found skill: parse frontmatter, derive `slug`, derive canonical `key`, walk the file inventory, classify each entry, derive `trustLevel`.
3. Persist as a row in the `companySkills` table (one row per `(companyId, key)` — see [Naming collisions](#7-naming-collisions-and-resolution)).
4. Materialise files for catalog-style sources into `<paperclipInstanceRoot>/skills/{companyId}/__catalog__/<runtimeName>/` so adapters can read them.
5. Log a `company.skills_imported` activity entry and emit a `skill_imported` telemetry event.

The response includes `imported`, `warnings`, and the resolved source metadata.

### Project scan

`POST /api/companies/{companyId}/skills/scan-projects` walks the local workspaces of every project in the company (or a filtered subset via `projectIds` / `workspaceIds`) and looks for `SKILL.md` files in any of these well-known locations:

- `skills/`, `skills/.curated/`, `skills/.experimental/`, `skills/.system/`
- `.agents/skills/`, `.agent/skills/`, `.augment/skills/`, `.claude/skills/`, `.codebuddy/skills/`, `.commandcode/skills/`, `.continue/skills/`, `.cortex/skills/`, `.crush/skills/`, `.factory/skills/`, `.goose/skills/`, `.junie/skills/`, `.iflow/skills/`, `.kilocode/skills/`, `.kiro/skills/`, `.kode/skills/`, `.mcpjam/skills/`, `.vibe/skills/`, `.mux/skills/`, `.openhands/skills/`, `.pi/skills/`, `.qoder/skills/`, `.qwen/skills/`, `.roo/skills/`, `.trae/skills/`, `.windsurf/skills/`, `.zencoder/skills/`, `.neovate/skills/`, `.pochi/skills/`, `.adal/skills/`
- The workspace root itself (if it contains a `SKILL.md`)

The scan is non-destructive: it returns `imported`, `updated`, `skipped`, `conflicts`, and `warnings`. Conflicts (slug or key already pointing at a different source) are surfaced for manual review rather than overwriting silently.

### Storage

Editable, Paperclip-managed skills are written to `<paperclipInstanceRoot>/skills/{companyId}/<slug>/`. Read-only sources (GitHub, skills.sh, URL) keep the `markdown` body in the database row and only materialise into a temporary location when an adapter needs the files on disk.

Bundled skills (those shipped in the server's `skills/` directory) are re-imported on every list call (`ensureBundledSkills`). They cannot be edited or deleted — installing the same Paperclip release will recreate them.

GitHub-synced skills (see the next section) are the exception to the "body in the database" rule: each refresh stores a complete snapshot of the files at the scanned commit, so agents run them without fetching from GitHub. For repository packages (what the UI uses for new imports and what project repositories always use; the API defaults to `skills` when `packageMode` is omitted) that snapshot covers the repository's supported files and is stored once per company, however many skills it serves.

### GitHub skill sources

A skill source links a company to one GitHub repository and branch. It remembers which skill packages you selected and keeps them current together — automatically every few minutes by default, or on demand. In the UI this is **Skills → Sources** — see [Sync skills from a GitHub repository](../guides/org/skills.md#sync-skills-from-a-github-repository).

| Action | Endpoint |
|---|---|
| List repositories you can pick from | `GET /api/companies/{companyId}/skill-sources/repositories` |
| List sources | `GET /api/companies/{companyId}/skill-sources` |
| Scan a repository for skills | `POST /api/companies/{companyId}/skill-sources/discover` |
| Preview one file of a scanned package | `POST /api/companies/{companyId}/skill-sources/preview` |
| Create a source and import a selection | `POST /api/companies/{companyId}/skill-sources` |
| Source detail | `GET /api/companies/{companyId}/skill-sources/{sourceId}` |
| Change the selection (and refresh) | `PATCH /api/companies/{companyId}/skill-sources/{sourceId}` |
| Change automatic updates, connection, or branch | `PATCH /api/companies/{companyId}/skill-sources/{sourceId}/settings` |
| List the repository's branches | `GET /api/companies/{companyId}/skill-sources/{sourceId}/branches` |
| Refresh from the tracked branch now | `POST /api/companies/{companyId}/skill-sources/{sourceId}/refresh` |
| Remove the source | `DELETE /api/companies/{companyId}/skill-sources/{sourceId}` |
| List project repositories and their import state | `GET /api/companies/{companyId}/skill-sources/project-repositories` |
| Import a project repository's skills | `POST /api/companies/{companyId}/skill-sources/adopt-project` |

**Repository access.** The repository list merges every GitHub connection the caller can use, with duplicates removed. Each GitHub read re-checks the caller's access; public repositories can also be read without a connection. `repositoryUrl` must be an HTTPS `github.com` repository or branch URL (`https://github.com/owner/repo` or `https://github.com/owner/repo/tree/<branch>`); a bare repository URL follows the default branch.

**Discover.** `discover` takes `repositoryUrl` and optional `trackingRef`, `packageMode`, and `connectionId`. It returns the resolved `commitSha`, the `trackingRef`, the `candidates` (each with `path`, `name`, `description`, `fileCount`, and any `error` or `warnings`), overall `warnings`, and — in repository mode — a `repositoryPackage` describing the files that would be saved. Send `Accept: application/x-ndjson` to stream it instead: you get `progress` and `candidate` events as the scan runs, then a final `complete` event carrying the discovery (or an `error` event).

**Package mode.** `packageMode` is `skills` or `repository`:

- `repository` keeps the repository's files together. Paperclip saves the supported files at the scanned commit as one immutable, company-scoped snapshot, and every selected skill gets those files as supporting content. Unselected skills stay out of the library but their files still travel with the selected ones. This is what the UI uses for new imports, and what project repositories always use.
- `skills` imports each selected skill's own folder only, stopping at nested `SKILL.md` boundaries.

Existing sources keep the mode they were saved with. A repository package holds up to 9,990 regular files and 61 MB of content. Single files over 1 MB, symlinks, submodules, and files rejected by the safety checks are left out with a path-specific warning. If the repository is over the package limits, Paperclip includes only the skill folders and the files they reference, or only the skill folders if that's still too large, and adds a warning instead of failing the import. A candidate whose entrypoint fails validation is reported as needing setup, while the rest still import. Missing references are advisory. Importing never runs setup commands, hooks, or installers.

At runtime, each skill from a repository package is delivered as a generated `SKILL.md` that points at the untouched original under `.paperclip-repository/`, so relative links resolve from the original folder and file bytes and executable flags are preserved. Each enabled skill currently carries its own copy of the repository files in the runtime.

Authors can add an optional `paperclip.skills.json` at the repository root to declare their public entrypoints and requirements:

```json
{
  "version": 1,
  "skills": ["skills/review/SKILL.md", "skills/research/SKILL.md"],
  "requirements": "Requires Python 3.11, Git, and GitHub access for code reviews."
}
```

`version` must be `1`, and every path in `skills` must name an existing `SKILL.md`. The manifest is metadata only — it doesn't change which skills are selected by default, and it never runs anything. An invalid manifest produces the warning *"paperclip.skills.json — Invalid manifest; skills were discovered automatically."*

**Create.** `POST /skill-sources` takes the discovery fields plus the 40-character `commitSha` you scanned, `selectedPaths` (the `SKILL.md` paths to import), optional `excludedFolders`, and optional `packageMode`. It responds `201` with `source`, `imported`, `updated`, `unchanged`, and `warnings`. Adding a repository and branch that's already a source returns `409` — manage the existing source instead.

**Selection.** `PATCH /skill-sources/{sourceId}` takes `revision` (the source's current revision, as an optimistic lock), `selectedPaths`, `excludedFolders`, and optional `packageMode` and `connectionId`, then refreshes. A stale `revision` returns `409` with *"This source changed. Reload before saving your selection."* Saving a selection also reconnects a disconnected source.

**Settings.** `PATCH /skill-sources/{sourceId}/settings` takes `revision` plus any of:

| Field | What it does |
|---|---|
| `automaticUpdates` | `true` (the default) lets Paperclip refresh the source on its own; `false` pauses that. |
| `importNewSkills` | When `true`, skills that appear upstream are imported automatically instead of waiting to be selected. Off by default; on for sources created from a project repository. |
| `connectionId` | The GitHub connection to use for updates, or `null`. Paperclip checks that the connection can read both the repository and the tracked branch before saving, and records you as the identity automatic updates run as. |
| `trackingRef` | A branch or revision to follow, or `HEAD` for the default branch (up to 255 characters). It's checked against GitHub first; an unknown ref returns `422` with code `skill_source_ref_unavailable`. Existing version pins stay intact. |

A source that belongs to an active project repository can't change its branch here — the request returns `422` with *"Update the repository branch in its project settings."* Switching to a branch that another source already tracks returns `409`. If the source is mid-refresh or its `revision` moved, you get `409` with code `skill_source_settings_changed`. Each change is logged as `company.skill_source_settings_updated`.

**Branches.** `GET /skill-sources/{sourceId}/branches` (optional `?connectionId=`) returns `defaultBranch`, `branches` (each `{ name, isDefault }`), and `truncated`. Paperclip asks GitHub for one page of up to 100 branches and always includes the default; when `truncated` is `true`, any other branch can still be set by name through `trackingRef`.

**Source fields.** Alongside the existing fields, each source now reports `packageMode`, `repositoryPackage`, `automaticUpdates`, `importNewSkills`, `accessScope` (`company`, or `projects` for a source tied to project repositories), `trackingActive`, `syncState` (`pending`, `refreshing`, `ready`, `error`, or `paused`), `projects` (each `{ id, name, visibility, active }`), and `repairAction` — `connection`, `branch`, or `retry` — suggesting how to fix the current `lastError`.

**What a refresh does.**

- Automatic updates run while the server is up: each enabled source with `automaticUpdates` on is checked roughly every five minutes, and an unchanged upstream tree is skipped without downloading anything. Automatic work is bounded per source by a refilling allowance; when it runs out the source reports *"Automatic refresh is temporarily limited. Use Refresh now, or wait for automatic updates to resume."* and a manual refresh still works.
- Automatic updates use the identity that set up the source (or last chose its connection). If that person loses company access, or an agent that set it up is terminated, the source records an error asking you to choose another GitHub connection.
- Selected packages with no validation error are imported or updated. A new version is created only when the files change, and the skill keeps its `id`, key, folder, and agent assignments. A change to a shared repository file versions every selected skill that carries it; pinned versions keep their original files.
- New packages found upstream are recorded as `new` and wait to be selected — unless `importNewSkills` is on, in which case they're imported.
- Unselected installed skills stop syncing but stay installed. Skills whose package disappeared upstream stay installed and are marked as removed.
- Only one refresh per source runs at a time; a concurrent one returns `409`. If a refresh fails — including losing access or the tracked branch disappearing — installed skills keep their last good version and the error is saved on the source as `lastError`.
- Each refresh is logged as `company.skill_source_refreshed`.

Runs resolve the skill versions they use when they start. A resumed run keeps the versions it started with; the next fresh run gets the latest.

**Remove.** `DELETE /skill-sources/{sourceId}` now needs a JSON body:

```json
{ "revision": 7, "skills": "copy" }
```

`skills` is required: `copy` turns every imported skill into an editable copy in the caller's **My Skills** folder (keeping its ID, key, versions, and agent assignments, but no longer syncing), and `delete` deletes the imported skills in the same transaction. Deleting is refused while any of those skills is still assigned to an agent. A stale `revision` returns `409` with *"This source changed. Reload before disconnecting."* The response is `{ id, copiedCount, deletedCount }`, and the removal is logged as `company.skill_source_disconnected`. Sources disconnected under the old behaviour are removed the same way. Callers that sent `DELETE` without a body need updating.

**Project repositories.** When a project workspace's repository is a GitHub URL, attaching it queues a background import into a source with `accessScope: "projects"` that tracks the workspace's branch and imports new skills automatically. If the company already has a source for that repository and branch, the project links to it instead, and that source keeps its existing scope and settings. `GET /skill-sources/project-repositories` lists the project workspaces you can read that point at a GitHub repository, each with `projectId`, `projectName`, `projectVisibility`, `workspaceId`, `repositoryUrl`, `trackingRef`, `bindingId`, `sourceId`, `status` (`available`, `pending`, `ready`, or `error`), an `importState` of `queued` or `importing` while pending, and `lastError`. `POST /skill-sources/adopt-project` with `{ "workspaceId": "<uuid>" }` starts (or retries) the import for one workspace and responds `202` with `{ bindingId }`; it's logged as `project.skills_import_requested`.

A few rules apply to project-repository imports:

- Skills from a `projects`-scoped source are visible only to people and agents who can read at least one of its projects, and the same check applies to reading, editing, testing, and delivering them at run time. A skill test run must use an agent with that access — otherwise `403` *"Choose an agent with access to this skill's project."*
- At most 20 imports per project and 100 per company are queued at once; the rest wait with *"Waiting for earlier repository imports to finish."* and are admitted automatically. First imports share a refilling per-company work allowance and pause with *"Automatic repository import is temporarily limited. It will resume when work credits refill."* when it runs out.
- An agent attaching a repository can only reuse the GitHub connection already authorized for its current run. Anything else needs a person to choose a connection.

**Policy.** Scanning, previewing, creating, and importing a project repository check `skills.import`; a refresh checks `skills.update`; changing the selection, the settings, or listing branches checks `skills.edit`. Removing a source checks `skills.edit`, plus `skills.remove` on each imported skill when you delete them, or `skills.edit` and `skills.create` on each one when you keep copies. Automatic updates are evaluated against the policy for the identity that set up the source. The policy resource uses source type `git` and the repository URL as its locator — see [Company Skill Policy](./api/company-skill-policy.md).

Synced skills are read-only. To change one, edit the repository and let it update, or fork it into an editable copy.

### Skills from connected apps

A connected MCP server can publish its own skills. These don't join the company skill library. They're reviewed on their own list, and an approved skill is delivered to the agents that can use its connection. The guide's [Skills from connected apps](../guides/org/skills.md#skills-from-connected-apps) section covers the review screen.

| Action | Endpoint |
|---|---|
| List skills from connected apps | `GET /api/companies/{companyId}/mcp-skills` |
| Read a skill's instructions for review | `GET /api/companies/{companyId}/mcp-skills/{skillId}/content` |
| Approve a skill | `POST /api/companies/{companyId}/mcp-skills/{skillId}/approve` |
| Decline or turn off a skill | `POST /api/companies/{companyId}/mcp-skills/{skillId}/decline` |
| Read a file of an approved skill (agent in an active run) | `GET /api/agents/me/mcp-skills/{skillId}/files?path=...` |

The list returns `{ "skills": [...] }`. Each entry carries `appName`, `name`, `description`, `status` (`pending_review`, `approved`, `declined`, or `unavailable`), a `statusReason` (`new`, `changed`, `dynamic`, `too_large`, `invalid`, `verification_failed`, `removed`, or `null`), the `manifestDigest` to approve, `fileCount`, `totalBytes`, the `requestedTools` from the skill's `allowed-tools`, `allowedToolsApproved`, and `nameCollision`.

The approve body takes the `manifestDigest` you reviewed, as `sha256:` followed by 64 lowercase hex characters, and an optional `allowTools: true` to honor the skill's `allowed-tools`. Approving a digest that's no longer current returns `409` with code `mcp_skill_manifest_changed` and *"This skill changed since you opened it. Review it again."* A skill that can't be approved, such as one marked `unavailable`, returns `422` with code `mcp_skill_not_approvable`.

Review routes are board-only. Approving or declining is refused with code `skill_actor_restricted` when your access rules restrict changes to skill configuration. It's also checked as a `skills.install` action against the [company skill policy](./api/company-skill-policy.md), with source type `external_package` and the locator `mcp-connection:<connectionId>`; a policy denial returns code `skill_policy_denied`.

The file route serves an approved skill's files to an agent with a live run, as `application/octet-stream`. Without an active run token it returns `401`. An `X-Paperclip-Run-Id` header that doesn't match the token returns `403` with code `run_id_mismatch`.

---

## 3. App-shipped catalog

Beyond importing skills from GitHub, skills.sh, URLs, or local folders, Paperclip ships its own **catalog** of ready-made skills inside the app. You browse the catalog, install the skill you want into a company, and from then on Paperclip can keep that copy in step with the version it shipped — checking for updates, auditing the bytes, and resetting back to the pinned origin if needed.

Catalog skills are split into two **kinds** (`CatalogSkillKind`):

| Kind | Meaning | Examples |
|---|---|---|
| `bundled` | Core skills the app considers part of the baseline kit. | `doc-maintenance`, `issue-triage`, `task-planning`, `qa-acceptance`, `github-pr-workflow`, `wireframe`, `summarize-status`, `status-card-query` |
| `optional` | Extra skills you opt into when you need them. | `agent-browser`, `release-announcement`, `simplified-english`, `design-critique`, `last30days`, `prepare-mcp-integration` |

Each catalog skill also carries a `category` you can filter on. Most of the baseline kit is coding- and process-oriented, but the catalog is not limited to engineering work — for example, the `product`-category **`wireframe`** skill teaches an agent to produce low-fidelity, black-and-white UI wireframes as standalone SVG files (recommended for `designer`, `product`, and `engineer` roles), and the `research`-category **`last30days`** skill (recommended for `researcher`, `marketer`, `product-manager`, and `analyst` roles) researches what people have said about a topic across Reddit, X, YouTube, and the rest of the web in the last 30 days. A bundled skill is not the same as a *required* one: `wireframe` ships in the baseline kit but installs only when you choose it (its `defaultInstall` is `false`), so designers and product folks can pull it in without it being forced on every agent.

Managers get their own entry in the baseline kit: the `paperclip-operations`-category **`summarize-status`** skill (recommended for the `general` and `manager` roles) turns the current state of a scope — a project, the workspaces overview, or a single project workspace — into a short written summary and writes it back to that scope's summary slot as a new revision. It is deliberately not a task list, and it is deliberately actions-first. Every summary opens with the 1–3 specific, concrete actions you need to take right now to unblock the work — "merge the install PR", "answer the org-accounts question", "approve the OAuth plan" — each saying what to do, why it is the thing holding up progress, and linking the issue inline. After the actions comes a brief paragraph or two of plain conversational status on where things stand, written for someone who has not memorised every issue id. If genuinely nothing needs you, you get one honest line saying so plus the next thing worth watching, rather than padding with filler actions. Like `wireframe`, its `defaultInstall` is `false`, so it arrives only when you pick it.

Sitting alongside it is the `paperclip-operations`-category **`status-card-query`** skill (also recommended for the `general` and `manager` roles), which backs the experimental [Status Cards](../experimental/status-cards.md) feature. A status card starts as a sentence you write in plain English — "blocked or in-review launch work updated this week" — and this skill covers both halves of turning that into a live card. In its authoring mode an agent creates and refines its own cards through the public API, capped at 20 cards each and 4,000 characters of prompt. In its compilation mode the Summarizer translates that prose into bounded `CompanySearchQuery` objects — structured filters for status, priority, assignee, project, label, and recency rather than a keyword blob — and then writes the card's first summary back from the same assigned run. It is available only when `enableStatusCards` is turned on, and like the rest of the baseline kit its `defaultInstall` is `false`. Full details are on the [Status Card Query](./skills/bundled/paperclip-operations/status-card-query.md) page.

**Where a catalog skill's bytes come from.** Most catalog skills are shipped inside the app itself. A few are **referenced** instead — they point at an external GitHub repository pinned to a single commit, and the app fetches their files for you. `last30days`, for example, is sourced from `github.com/mvanhorn/last30days-skill` at a pinned commit. You install and manage a referenced skill exactly like any other catalog skill; the only difference is that its `source` field tells you where it originally came from (owner, repo, the `ref`/`commit` it is pinned to, and a browseable `url`). Because the pin is a specific commit, you still get the same byte-exact, version-tracked guarantees as a fully bundled skill.

Once installed, a catalog skill becomes an ordinary company-skill row, but it is tagged as **catalog-managed**: its `sourceType` is `catalog` and its `metadata.sourceKind` is `catalog`. The catalog kind (`bundled` / `optional`) is carried through on `metadata.catalogKind`, and the byte-exact origin it was pinned to is stored in `metadata.originHash`.

> The catalog browse routes are read-only and only require an authenticated caller. The install/audit/update/reset routes mutate the company library and therefore need `agents:create` (or `permissions.canCreateAgents=true`), exactly like the other mutating skill routes.

### Browse the catalog

The catalog itself is the same for every company, so the browse routes are not company-scoped:

| Action | Endpoint |
|---|---|
| List catalog skills | `GET /api/skills/catalog` |
| Inspect one catalog skill | `GET /api/skills/catalog/{catalogId}` |
| List a catalog skill's files | `GET /api/skills/catalog/{catalogId}/files` |

The list route accepts three optional query filters:

- `kind` — `bundled` or `optional`.
- `category` — exact-match on the skill's category.
- `q` — free-text query matched against the skill's id, key, slug, name, description, category, kind, recommended roles, and tags.

Each catalog entry (`CatalogSkill`) carries `id`, `key`, `kind`, `category`, `slug`, `name`, `description`, `trustLevel`, `compatibility`, `defaultInstall`, `recommendedForRoles`, `requires`, `tags`, a `files[]` inventory (each with `path`, `kind`, `sizeBytes`, `sha256`), and a `contentHash` — the byte-exact identity of the shipped skill. Referenced skills (the ones fetched from an external repo) also carry an optional `source` object describing where the bytes came from: `type` (`github`), `hostname`, `owner`, `repo`, the `ref` and `commit` it is pinned to, the `path` inside the repo, and a browseable `url`.

The files route returns one file at a time. By default it reads `SKILL.md`; pass `?path=references/example.md` to read another file in the inventory. Asset files are not previewable.

### Install a catalog skill

```http
POST /api/companies/{companyId}/skills/install-catalog
```

```json
{
  "catalogSkillId": "<catalog id, key, or unique slug>",
  "slug": "my-doc-maintenance",
  "force": false
}
```

- `catalogSkillId` (required) — resolves against the catalog by id, key, or a slug that is unique in the catalog.
- `slug` (optional) — override the slug the skill takes in your company library. Leave it out (or `null`) to keep the catalog slug.
- `force` (optional) — overwrite an existing row that already occupies the target slug/key.

**Installing does not attach the skill to any agent.** It only adds the skill to the company library, just like an import. Attach it afterwards exactly as you would any other skill — see [Assigning skills to agents](#4-assigning-skills-to-agents).

The response reports an `action` of `created`, `updated`, or `unchanged`, plus the resulting company `skill`, the source `catalogSkill`, and any `warnings`. A fresh install returns `201`; an in-place refresh returns `200`.

### Keep a catalog skill current

A catalog-managed skill exposes the same `GET /skills/{skillId}/update-status` → `POST /skills/{skillId}/install-update` flow as GitHub skills, but the comparison is against the version the app currently ships rather than an upstream commit. When a newer catalog version is available, install it:

```http
POST /api/companies/{companyId}/skills/{skillId}/install-update
```

```json
{ "force": false }
```

Two kinds of **hold** can stop an update:

- **Soft hold — local modifications.** If the installed bytes no longer match the pinned `originHash`, the update is held so you do not silently lose your edits. Rerun with `{ "force": true }` to discard the local changes and take the new version.
- **Hard stop — audit findings.** If auditing the skill returns a `fail` verdict (see below), the update is blocked outright. `force` does **not** override a hard stop.

### Audit before you trust

```http
POST /api/companies/{companyId}/skills/{skillId}/audit
```

Audit inspects the installed skill's bytes **without executing them** and returns a verdict:

| `verdict` | Meaning |
|---|---|
| `pass` | No findings. |
| `warning` | Soft findings only (for example, the skill ships a script, references a network command, or its bytes drifted from `originHash`). |
| `fail` | At least one hard-stop finding (for example, a remote-fetch-and-execute pattern, a secret-exfiltration pattern, oversized or non-text files, or a missing/invalid `SKILL.md`). |

The result also includes `codes` (the deduplicated finding codes), `installedHash`, `originHash`, and a `scanVersion`. A `fail` verdict is what hard-blocks `install-update`. Audit is only supported for local-path and catalog-managed skills.

### Reset to the pinned origin

```http
POST /api/companies/{companyId}/skills/{skillId}/reset
```

```json
{ "force": false }
```

Reset restores a catalog-managed skill to the byte-exact origin it was installed from — useful when a skill was edited locally and you want the shipped version back. Reset is only supported for catalog-managed skills.

For the equivalent `paperclipai skills` CLI commands (browse, install, audit, update, reset), see the [Skills commands](./cli/skills.md) page in the CLI reference.

---

## 4. Assigning skills to agents

A skill must be installed at the company level before it can be attached to an agent. There are two ways to make the attachment.

### At hire time — `desiredSkills`

`POST /api/companies/{companyId}/agents` and `POST /api/companies/{companyId}/agent-hires` both accept an optional `desiredSkills` array on the request body:

```json
{
  "name": "Backend Engineer",
  "adapterType": "claude_local",
  "desiredSkills": ["paperclip", "code-review", "deploy-runbook"]
}
```

Each entry can be:

- a company-skill **UUID** (`id`),
- a canonical **key** (`paperclipai/paperclip/paperclip`),
- or a **slug** (`code-review`) — but only when the slug is unique inside the company.

The server resolves each reference to its canonical key and persists exactly that list under `adapterConfig.paperclipSkillSync.desiredSkills` — the desired set is precisely what you send, with no extra keys folded in. Unknown or ambiguous references fail the request with `Invalid company skill selection (...)`.

### After hire — `POST /api/agents/{agentId}/skills/sync`

```json
{
  "desiredSkills": ["paperclip", "code-review"]
}
```

This route reconciles the agent's attachments to match exactly what you send: any skill in the list is attached, anything not in the list is detached. An empty list detaches everything.

Each entry may also be an object instead of a bare string — `{ "key": "...", "versionId": "..." }` — which pins the agent to a specific version of that skill. The server checks only that the version belongs to the skill you named; any non-null `versionId` additionally requires `enableBetaSkills` to be on. The UI is narrower than the API here: it only offers a version picker for the bundled `paperclip` skill's releases. See [Beta releases of the bundled `paperclip` skill](#beta-releases-of-the-bundled-paperclip-skill).

The response is an `AgentSkillSnapshot`:

```json
{
  "adapterType": "claude_local",
  "supported": true,
  "mode": "persistent",
  "desiredSkills": ["paperclipai/paperclip/paperclip", "company/<id>/code-review"],
  "entries": [
    {
      "key": "paperclipai/paperclip/paperclip",
      "runtimeName": "paperclip",
      "desired": true,
      "managed": true,
      "state": "installed",
      "origin": "company_managed"
    }
  ],
  "warnings": []
}
```

The full schema is in `packages/shared/src/validators/adapter-skills.ts`.

### Inspecting current state

```http
GET /api/agents/{agentId}/skills
```

Returns the same snapshot shape without changing anything. For adapters without a `listSkills` implementation, the snapshot is built from the persisted preference and marked `mode: "unsupported"`.

---

## 5. Scoping rules

**Company-scoped, not org-scoped.** Skills live at the company level. Every agent inside the same company can be assigned any installed skill. There is no per-team or per-role scoping built in — granularity is controlled by which keys end up in each agent's `desiredSkills`.

**No cross-company sharing.** A skill installed in Company A is invisible to Company B. To use the same skill in two companies, install the source twice — once into each. The two installs each get their own `companySkills` row and are versioned independently.

**Adapter sync mode controls visibility at runtime.** The snapshot returned by `GET /api/agents/{agentId}/skills` reports a `mode`:

| Mode | Behaviour |
|---|---|
| `persistent` | The adapter writes skill files into the agent's working directory and leaves them there between runs. Most local adapters use this mode. |
| `ephemeral` | The adapter materialises skill files for each run and cleans up afterwards. Default for sandboxed adapters. |
| `unsupported` | Paperclip records the assignment but cannot push files into the runtime. Adapters such as `openclaw_gateway` fall here — manage skills inside the remote runtime instead. |

Adapters declare which materialisation strategy they need via `requiresMaterializedRuntimeSkills` (or fall back to a legacy hardcoded set: `cursor`, `gemini_local`, `opencode_local`, `pi_local`).

**Bundled skills live in the library.** `paperclip` and any other skill marked `paperclip_bundled` are imported into the company library as read-only entries. They are no longer force-added to an agent's resolved set — `resolveDesiredSkillAssignment` now persists exactly the desired set you sync, nothing more.

**Library skills vs. unmanaged in the UI.** The Agent → Skills tab shows company library skills in two sections and one collapsible group:

- **Installed skills** — company library skills currently opted in to this agent. Unticking one removes it from the desired set.
- **Other skills** — company library skills available to add. Tick one to add it to the desired set.
- **"({N}) User-installed skills, not managed by Paperclip"** — collapsed by default; read-only entries surfaced when an adapter reports skills it discovered itself (for example, a global skills bundle on the host machine). These carry a `user_installed` or `external_unknown` origin and cannot be edited from here.

---

## 6. Skill vs. plugin vs. adapter

These three extension points are easy to confuse. They sit at different layers:

| | **Skill** | **Plugin** | **Adapter** |
|---|---|---|---|
| **What it is** | An instruction document the agent loads on demand | A code package that adds API routes, UI surfaces, or runtime services | A bridge between Paperclip and an agent runtime |
| **Format** | Folder with `SKILL.md` plus optional `references/`, `scripts/`, `assets/` | Node package built against the plugin SDK | Module with `executeRun`, `listSkills`, `syncSkills`, etc. |
| **Lives at** | Company level, in the company skill library | Instance level, in `~/.paperclip/adapter-plugins/` | Built into the server or registered as an external adapter |
| **Loaded** | At the start of an agent run, when the routing description matches | On server start; mounted into the API and UI | Per-run, when an agent's `adapterType` matches |
| **Authored by** | Anyone who can edit the company skill library | Plugin authors (use the [`paperclip-create-plugin` skill](https://github.com/paperclipai/paperclip/blob/master/.agents/skills/paperclip-create-plugin/SKILL.md)) | Adapter authors (see [Creating an Adapter](./adapters/creating-an-adapter.md)) |
| **Versioning** | Pinned to a git commit (GitHub/skills.sh) or live (local) | Pinned by the plugin's package version | Pinned by the Paperclip release |
| **Failure mode if wrong** | Agent reads bad instructions, produces bad output | API surface does not load | Runs fail to start |

Rule of thumb: **a skill is something a smart human could follow if you handed them the file**; a plugin is server code; an adapter is the wire protocol to a runtime.

---

## 7. Naming collisions and resolution

### Canonical key

Every persisted skill has a `key` field — the unique identifier for that skill inside the company. Keys are derived by `deriveCanonicalSkillKey` and follow these forms:

| Source | Key form | Example |
|---|---|---|
| Bundled with Paperclip | `paperclipai/paperclip/{slug}` | `paperclipai/paperclip/paperclip` |
| GitHub / skills.sh | `{owner}/{repo}/{slug}` | `paperclipai/paperclip/paperclip-create-agent` |
| URL | `url/{host}/{hash}/{slug}` | `url/example.com/9f2a3b1c4d/code-review` |
| Local path (project scan, raw folder) | `local/{hash}/{slug}` | `local/4e8a91c2d3/code-review` |
| Paperclip-managed (created from the UI) | `company/{companyId}/{slug}` | `company/5cbe79ee.../delegation-checklist` |

If the source provides an explicit `key` / `metadata.skillKey`, that value wins — this is how skills.sh-published skills keep a stable identity across mirrors.

### Reference resolution

When you pass a skill reference (in `desiredSkills`, in the sync route, anywhere), the server tries to match in this order (`resolveSkillReference`):

1. Exact UUID match on `id`.
2. Normalised `key` match.
3. Normalised `slug` match — but **only when exactly one skill in the company has that slug**.

If a slug matches multiple skills, the request fails with:

```
Invalid company skill selection (ambiguous references: <slug>; ...)
```

For an unknown reference:

```
Invalid company skill selection (unknown references: <reference>; ...)
```

To make a script idempotent across companies, prefer canonical `key` over slug.

### Project-scan conflicts

When the project scanner discovers a `SKILL.md` whose canonical key already exists with a different source path, it does **not** overwrite the row. Instead, the response contains a `conflicts[]` entry with `existingSkillId`, `existingSourceLocator`, and a human-readable `reason`. The same applies when a different skill has already taken the slug. Resolve conflicts by deleting one of the duplicates or by editing the `name`/`slug` of the new one and re-scanning.

### Slug normalisation

Slugs are normalised through `normalizeAgentUrlKey`: lowercase, hyphen-separated, no whitespace or punctuation. `Code Review`, `code_review`, and `Code--Review` all resolve to `code-review`.

---

## 8. Versioning semantics

Behaviour depends on the source:

| Source | Pinned? | Update path | Notes |
|---|---|---|---|
| `github` | Yes — `sourceRef` stores the resolved commit SHA | `GET /skills/{id}/update-status` → `POST /skills/{id}/install-update` | `metadata.trackingRef` records the branch or tag; updates compare the latest commit on that ref against the pinned SHA. |
| `github` (synced source) | Yes — snapshot of the last scanned commit | Automatic (about every five minutes while `automaticUpdates` is on), `POST /skill-sources/{sourceId}/refresh`, or `install-update` on any of its skills | Belongs to a [GitHub skill source](#github-skill-sources). `update-status` compares the branch's latest commit with the source's last scanned commit; `install-update` refreshes the whole source. |
| `skills_sh` | Yes (resolves to GitHub under the hood) | Same as `github` | The original `skills.sh/...` URL is preserved in `sourceLocator` so the badge and label stay correct. |
| `url` | No | None | Treat as a point-in-time snapshot. Re-import the URL to refresh. |
| `local_path` (managed) | Live | None — files refresh on read | Stored under `<paperclipInstanceRoot>/skills/{companyId}/`. Edited via `PATCH /skills/{id}/files`. |
| `local_path` (project scan) | Live | Re-run the scan endpoint | Skills whose `SKILL.md` disappears are pruned automatically (`pruneMissingLocalPathSkills`). |
| `paperclip_bundled` | Pinned to the Paperclip release | Upgrade Paperclip itself | Re-imported on every list call; cannot be edited. The bundled `paperclip` skill additionally carries beta releases an agent can pin — see [below](#beta-releases-of-the-bundled-paperclip-skill). |
| `catalog` | Pinned to the shipped catalog version (`metadata.originHash`) | `GET /skills/{id}/update-status` → `POST /skills/{id}/install-update`; `POST /skills/{id}/reset` to restore the origin | App-shipped catalog skills. Updates compare against the version the app ships. See [App-shipped catalog](#3-app-shipped-catalog). |

### `update-status` response

```json
{
  "supported": true,
  "reason": null,
  "trackingRef": "main",
  "currentRef": "9f2a3b1c4d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a",
  "latestRef": "0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b",
  "hasUpdate": true
}
```

For non-GitHub sources, `supported: false` is returned with a reason. Calling `install-update` on an unsupported skill rejects with `422 Unprocessable Entity`.

For a skill that belongs to a GitHub skill source, `update-status` returns `supported: false` with the reason *"Source is disconnected. Reconnect it in Skills → Sources."* when the source is disconnected or the skill is no longer selected. `install-update` on such a skill returns `409` if it's no longer selected (*"This skill is no longer selected. Manage its source to resume syncing."*) or if the refresh left it in an error state or removed upstream.

### `update-diff` response

Before you install an update for a skill from a [GitHub skill source](#github-skill-sources), you can see exactly what it changes. `update-diff` compares the installed revision (`currentRef`) with the latest commit on the branch or revision the source follows, its `trackingRef` (`latestRef`), and lists each package file that differs, with a unified line diff. It's read-only: nothing is installed.

```json
{
  "supported": true,
  "reason": null,
  "currentRef": "9f2a3b1c4d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a",
  "latestRef": "0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b",
  "hasUpdate": true,
  "files": [
    {
      "path": "SKILL.md",
      "change": "modified",
      "binary": false,
      "executableChanged": false,
      "diff": "@@ -1,3 +1,3 @@\n # Code Review\n-Check for typos.\n+Check for typos and broken links.\n Keep comments short.",
      "diffUnavailable": null
    }
  ],
  "truncated": false
}
```

- `hasUpdate` is `false`, and `files` is empty, when the installed revision is already the latest.
- Each file's `change` is `added`, `removed`, `modified`, or `not_compared`. `not_compared` means the scan left that path out of at least one revision — it was too large, a symlink, or rejected by the safety checks — so Paperclip doesn't guess what changed.
- In `diff`, lines starting with `-` exist only in the installed revision and lines starting with `+` only in the latest one. It's `""` when only the executable bit changed (`executableChanged: true`).
- When `diff` is `null`, `diffUnavailable` says why: `binary`, `too_large`, `omitted` (the path is `not_compared`), or `budget`.
- `truncated` is `true` when the response hit its size or work budget, or its limit of 1,000 listed files, so some files carry no diff or aren't listed.

Some skills can't be diffed. You still get `200`, with `supported: false` and a `reason`:

| Situation | `reason` |
|---|---|
| The skill isn't from a GitHub skill source | *"Only skills installed from a tracked GitHub source have an update diff."* |
| The source is disconnected, or the skill is no longer selected | *"Source is disconnected. Reconnect it in Skills → Sources."* |
| The installed revision isn't recorded as a full commit SHA | *"The installed source revision is unknown."* |
| A repository package over the package limits | *"The repository is larger than the supported package size, so its revisions cannot be compared file by file."* |

### Install-update semantics

`install-update` re-runs the import for the same source URL, finds the matching skill (by canonical key or slug), upserts the row in place, and returns the refreshed record. The skill's `id` does not change — anything attached by ID continues to work without re-syncing.

### Beta releases of the bundled `paperclip` skill

The bundled `paperclip` skill (canonical key `paperclipai/paperclip/paperclip`) also carries **releases**: frozen snapshots an agent can be pinned to instead of the live default. For why you would pin one and how the picker behaves, read [Pinning a beta release of the Paperclip skill](../guides/org/skills.md#pinning-a-beta-release-of-the-paperclip-skill) in the guide. This section is the data and wire shape.

**The flag.** `enableBetaSkills` is an instance experimental setting, catalogued as **Beta skills** — *"Allow agents to pin beta releases of the Paperclip core skill."* Its tier is `preference`, meaning a tenant-controlled setting the Paperclip Cloud harness never manages, in contrast to the `managed`-tier flags that can arrive locked. Both `cloudDefault` and `selfHostedDefault` are `false`, so it is off on every instance until an operator turns it on.

**Where the snapshots come from.** The server reads `skills-releases/paperclip/releases.json` and seeds one skill version per manifest entry into every company that has the bundled `paperclip` skill. Each entry carries `id`, `releaseName`, `releasedAt`, `notes`, and `dir` — the folder holding that snapshot's files, resolved relative to the registry root. Seeding never moves the skill's current version: the live default is left alone, and a release only takes effect on agents that pin it.

Two releases ship today:

| `id` | `releaseName` | `releasedAt` |
|---|---|---|
| `v0` | `V0 — Original` | `2026-07-15T07:52:54-05:00` |
| `v7-roster` | `V7 — Roster champion` | `2026-07-21` |

Both are frozen historical snapshots. `v7-roster` predates three later edits to `SKILL.md`, `references/api-reference.md`, and `references/company-skills.md`; the live default keeps that newer guidance.

Re-seeding is byte-checked. If a company already holds a version for a release id whose stored inventory no longer hashes to the registry snapshot, the seed fails with `Bundled skill release <id> does not match its seeded snapshot.` rather than rewriting a release that agents may already be pinned to.

**Storage.** `company_skill_versions` rows carry three release columns — `release_id`, `release_name`, and `released_at`, surfaced on `CompanySkillVersion` as `releaseId`, `releaseName`, and `releasedAt`. All three are null for ordinary versions. A partial unique index, `company_skill_versions_skill_release_idx` on (`company_skill_id`, `release_id`) where `release_id is not null`, guarantees one skill has at most one version per release id.

**Listing releases.** `GET /api/companies/{companyId}/skills/{skillId}/versions` returns the skill's versions; the releases are the rows with a non-null `releaseId`.

**Pinning.** `POST /api/agents/{agentId}/skills/sync` takes either shape per entry:

```json
{
  "desiredSkills": [
    "code-review",
    { "key": "paperclipai/paperclip/paperclip", "versionId": "<company skill version uuid>" }
  ]
}
```

The bare string form and `"versionId": null` both mean *no pin* — the live default. The returned `AgentSkillSnapshot` reports pins on `desiredSkillEntries` (a list of `{ key, versionId }`) alongside the flat `desiredSkills` list.

If any entry carries a non-null `versionId` while `enableBetaSkills` is off, the request fails with `400` and the message `Beta skill version pins require the Beta skills experimental setting to be enabled.`

**With the flag off.** Existing pins are kept but not applied. Both the heartbeat and agent config resolution build their version selection map with `versionPinsEnabled: false`, which maps every key to `null`, so every agent resolves to the live skill. Turning the flag back on restores the saved pins.

---

## 9. Troubleshooting: why a skill isn't loading

Walk down this list in order. The first match is usually the problem.

### "I imported the skill but it's not in the list"

- Refresh — `GET /companies/{companyId}/skills` triggers `ensureSkillInventoryCurrent`, which prunes missing local skills and re-imports bundled ones. The UI auto-refreshes; an API caller may need an explicit re-list.
- Check `compatibility` on the skill row. Anything other than `compatible` is hidden from agent selectors.
- Project-scan imports may have hit a slug or key conflict — read `conflicts[]` from the scan response, not just `imported[]`.

### "I assigned the skill but the agent doesn't see it"

- Inspect the agent's snapshot: `GET /api/agents/{agentId}/skills`.
- If `mode: "unsupported"`, the adapter cannot push skills into the runtime. The assignment is recorded but no files are written. Manage skills in the remote runtime (e.g. OpenClaw) directly.
- If `mode: "ephemeral"`, files appear only during runs — if the agent isn't running, the workspace will look empty. This is correct behaviour.
- Look for `warnings` on the snapshot — sync errors, missing files, and adapter-rejected entries surface there.

### "Invalid company skill selection (ambiguous/unknown references)"

- You passed a slug that matches multiple skills, or a key/UUID/slug that matches none. Switch to the canonical `key` for unambiguous lookup. List skills first if you need to find the key.

### "The skill row exists but the file viewer shows nothing"

- Local-path skill: the source folder probably moved. The row will be pruned on the next list call. Re-import from the new path.
- GitHub skill: a commit older than the current `sourceRef` may have been force-pushed away. Re-run `update-status` and `install-update`.

### "GitHub skill is stuck on an old commit"

- `update-status` reports `hasUpdate: false`? You're already on the latest commit of the tracked ref. To follow a different ref (e.g. switch from `main` to a tag), re-import the source URL with the explicit `tree/<ref>` path. For `github.com` URLs this adds a separate [skill source](#github-skill-sources) for that branch, with its own installed skills — reassign agents to them and disconnect the old source if you no longer need it.
- `install-update` returned a 422? The source no longer parses (e.g. someone deleted the `SKILL.md` upstream). Pin manually via a `tree/<sha>/...` URL or remove the skill.

### "Local skill source is outside approved company workspace roots"

- The path you imported isn't inside the company's managed skills folder, a registered project workspace, or a project's server-managed checkout folder (code `skill_workspace_boundary_denied`). Register the folder as a project workspace, or move the skill into one, and import again. Symlinks are followed before the check, so a link that points elsewhere is refused too.

### "Skill version changed. Read the current version before retrying."

- You sent `expectedVersionId` on a file update and someone saved the skill after you read it. Fetch the skill again, reapply your change to the current content, and retry with the new `currentVersionId` (and a new `idempotencyKey` if you use one).

### "A GitHub-synced skill didn't pick up an upstream change"

- Automatic updates check about every five minutes, and only while the server is running. To pull the change now, use **Refresh** on **Skills → Sources**, or `POST /skill-sources/{sourceId}/refresh`.
- Check whether the row reads **Automatic updates paused** (`automaticUpdates: false`). Turn **Automatic updates** back on in the row's menu, or refresh by hand.
- A brand-new skill upstream is only offered, not installed, unless the source has `importNewSkills` on (project repositories do) — select it and save the selection.
- Check the source's `lastError`. A failed refresh keeps the last good version installed. If `repairAction` is `connection`, choose a GitHub connection; if it's `branch`, see the next entry.
- *"Automatic refresh is temporarily limited…"* means the source used up its automatic work allowance for now. **Refresh** still works immediately.

### "The tracked GitHub branch or revision is unavailable"

- The branch the source follows no longer exists — often a rename such as `main` to `master`. Choose **Choose a new branch** on the source, or send `trackingRef` (use `HEAD` for the default branch) to `PATCH /skill-sources/{sourceId}/settings`. Installed skills and their versions are kept.
- For a source tied to a project repository, change the branch in the project's repository settings instead; the settings route refuses with *"Update the repository branch in its project settings."*

### "A project's repository skills never showed up"

- Open **Skills → Sources**. Repositories that haven't been imported yet are listed at the top with **Import skills** (or **Retry import** after a failure). `GET /skill-sources/project-repositories` shows the same `status` and `lastError`.
- *"Waiting for earlier repository imports to finish."* means the project or company import queue is full; it starts on its own.
- Only GitHub repository URLs are imported this way, and you only see projects you can read.

### "Frontmatter changes aren't taking effect"

- Paperclip's YAML reader is intentionally strict-but-narrow. If a value is silently empty, check that:
  - The block starts and ends with `---` on their own lines.
  - Indentation uses spaces, not tabs.
  - List items use `- ` with a space.
  - Block scalars (`>`, `|`) are indented two spaces deeper than the key.
- Recover by validating the YAML in a normal parser; if it parses there but not in Paperclip, file a bug — the in-house parser is documented above.

### "An agent gets a skill it never asked for"

- It's bundled-required. `paperclipai/paperclip/*` skills with `metadata.sourceKind: paperclip_bundled` are unioned into every resolved `desiredSkills` set by the server. Removing them from the request has no effect.

### "I pinned a beta release but the agent still runs the default"

- Check **Beta skills** on **Settings → Experimental**. With `enableBetaSkills` off, saved pins are ignored rather than deleted, and every agent resolves to the live skill.
- A pin only applies while its skill is in the agent's desired set. Detaching the skill drops the pin along with it.
- Confirm the pin actually persisted: with the flag **on**, `GET /api/agents/{agentId}/skills` reports it under `desiredSkillEntries`. With the flag off that response reports `versionId: null` even though the pin is still stored on the agent — so use it to check a pin, not to conclude one was lost.

### "I deleted a skill and it came back"

- It's a bundled skill. The server re-imports `skills/` from disk on every company list call. To suppress a bundled skill, remove it from the Paperclip release or run a forked build.

---

## See also

- [Skills guide](../guides/org/skills.md) — UI walkthrough, file inventory, trust levels, write-a-good-skill checklist.
- [Agents API → Skills](./api/agents.md#skills) — request/response shapes for `GET /agents/{id}/skills` and `POST /agents/{id}/skills/sync`.
- [Adapters reference](./adapters/overview.md) — which adapters support `persistent`, `ephemeral`, or `unsupported` skill sync.
- [Creating an Adapter](./adapters/creating-an-adapter.md) — implementing `listSkills` / `syncSkills` for a new runtime.
