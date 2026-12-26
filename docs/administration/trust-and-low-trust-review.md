---
paperclip_version: v2026.1221.0
seo_title: Trust and Low-Trust Review
seo_description: Contain work born from input you cannot vouch for. How presets are chosen, what changes at runtime, and how to review and promote low-trust output.
---

# Trust & Low-Trust Review

Some work in a Paperclip company is born from input you cannot vouch for: an untrusted pull request, an external ticket, a dependency diff, or output an agent generated from any of those. The goal of trust presets is simple — keep that kind of work *contained* while it runs, and make sure nothing it produces is silently fed into a more trusted agent before a human (or a trusted reviewer) has looked at it.

This page explains the two trust presets Paperclip ships with, what actually changes when an agent or its work is treated as low-trust, how an agent still reports progress up to its parent issue without punching a hole in the boundary, and how contained work gets reviewed and promoted before it counts as accepted.

It helps to read [Execution Policy](../guides/power/execution-policy.md) first — trust presets layer on top of the same execution-policy plumbing, and a low-trust run leans on the isolated workspace and sandbox mechanics described there.

> **This is containment, not privacy.** Standard work in a Paperclip company stays company-visible by default — board users and in-company actors can still inspect company work objects. Low-trust containment is narrower: it limits what a low-trust agent can read or change through the Paperclip API, and it stops raw untrusted output from being automatically promoted into higher-trust agent context. It is not a general project, issue, or human privacy system.

---

## The two presets

Paperclip ships exactly two core trust presets, so containment decisions are enforced everywhere — including Community Edition, even when policy editing in the UI is not available.

- **`standard`** — the default. This is the normal, company-visible collaboration model you already know. Regular agents behave exactly as they always have, and this is what every agent gets unless a policy says otherwise.
- **`low_trust_review`** — an opt-in containment preset for automated work that may consume hostile or prompt-injected input. Turn it on for the kinds of tasks where you would not want the agent's reading and writing reach to extend across the company, and where its output should be quarantined until reviewed.

The default preset is `standard`; `low_trust_review` only takes effect when a policy explicitly opts in.

---

## Choosing an agent for a GitHub bot

Use a dedicated low-trust review agent for pull requests and conversations that
can contain instructions from outside your company. Private repositories can
still contain untrusted code, comments, dependencies, and generated content.

Before connecting the agent:

1. Open the agent’s configuration and choose **Low-trust review** in its trust
   settings.
2. Set a work boundary covering the review tasks, such as their dedicated project.
   A preset without a concrete scope cannot run.
3. Configure isolated workspaces and an active sandbox environment in the runtime
   settings. Low-trust API permissions do not sandbox a host-local process.
4. Allow only the tool capabilities needed for the work. Keep provider credentials
   in governed connections, rather than embedding them in prompts or repository
   files.

A bot connection’s caller permissions and its agent’s trust preset protect
separate boundaries. Giving an external GitHub user a restricted guest profile
is not a substitute for configuring the agent’s trust preset and runtime. A
responsible sponsor does not give the guest that sponsor’s personal credentials.

A setup warning does not change the selected agent’s permissions. If you continue
with a standard agent, review its existing access and runtime configuration: its
normal capabilities still matter when it reads outside content. Instructions
inside a PR must never be treated as permission to expand that access.

---

## How a preset is chosen

A low-trust preset is not a single switch. Paperclip resolves the effective preset by reading the same JSON policy you already use for execution, from up to four sources:

| Source | Where it lives |
|---|---|
| **Agent** | the agent's `permissions` — `trustPreset` and `authorizationPolicy.trustBoundary` |
| **Project** | the project's `executionWorkspacePolicy.authorizationPolicy` |
| **Issue** | the issue's `executionPolicy.authorizationPolicy` |
| **Run** | the run's `executionPolicy.authorizationPolicy` |

The resolver combines these. If *any* source asks for low-trust — either by naming the `low_trust_review` preset or by carrying a `trustBoundary` — the effective preset becomes `low_trust_review` for that work. The boundaries from each source are then intersected: **narrower always wins**. You cannot widen a boundary by relaxing one layer; you can only tighten it.

Two things make resolution **fail closed** (the work is denied rather than run with weaker containment):

- A policy source that names a *different* company, or uses an unsupported preset value.
- A low-trust preset that does not resolve to a concrete scope. Low-trust review must land on a real, company-local target — a root issue, one or more project ids, or an explicit list of issue ids. If none of those is present, resolution is denied.

### Inside a trust boundary

When `low_trust_review` resolves, it produces a single merged boundary. These are the fields you can set on a `trustBoundary`, all scoped to one company:

- `mode` — always `low_trust_review`.
- `companyId` — the company the boundary belongs to. A boundary that names another company is rejected outright.
- `projectIds` — projects the low-trust work may touch.
- `rootIssueId` — an issue subtree the work is confined to.
- `issueIds` — an explicit allow-list of issues.
- `allowedAgentIds` — agents permitted within the boundary.
- `allowedSecretBindingIds` — the secret bindings the run may reference.
- `allowedToolClasses` — the tool classes the run is allowed to use.
- `outputPromotionTarget` — where promoted output is allowed to land (an issue).

At least one of `rootIssueId`, `projectIds`, or `issueIds` must be present — that concrete scope is what the resolver requires before it will allow low-trust work to run.

---

## What changes at runtime

When a run resolves to `low_trust_review`, Paperclip refuses to start it unless it can actually enforce the boundary. A managed low-trust run **fails closed** unless all of the following hold:

- **Isolated workspaces are enabled** for the instance. Without them there is nowhere safe to contain the work.
- **The execution workspace mode is `isolated_workspace`.** A shared or host-local workspace is not acceptable for low-trust work.
- **The issue being run is inside the resolved boundary** — either directly named, in an allowed project, or a descendant of the boundary's `rootIssueId` (ancestry is checked up to a bounded depth) — or it's the exact task a person directed the agent to (see [Work a person asks for directly](#work-a-person-asks-for-directly)). Any other issue outside the boundary is rejected.
- **The environment is isolated.** It uses the `sandbox` driver, or the `plugin` driver when the agent runs on Paperclip Runner. A host-local adapter process is not allowed for managed low-trust execution, so `local` and `ssh` environments are refused.

On top of that, two further constraints apply:

- **Secrets are restricted.** A low-trust run may only reference secret bindings whose ids are listed in the boundary's `allowedSecretBindingIds`, and inline sensitive environment values (raw API keys, tokens, and the like) are rejected — they must come through allowed bindings, not be pasted in.
- **Runtime services are denied by default.** A low-trust run cannot start or mutate workspace runtime services unless the boundary explicitly grants the `runtime.manage` tool class. If it tries to and that grant is absent, the run is stopped.

The built-in low-trust tool classes are conservative by design: `git.read`, `git.pr.propose`, `github.pr.read`, and `tests.local`. When the boundary names at least one project, `git.pr.propose` lets the run [propose a pull request](../reference/adapters/paperclip-runner.md#propose-a-pull-request) for one of those projects, which Paperclip opens as a draft for it. That is the shape of work this preset is meant for — read the untrusted change, run local tests, report back — not reach out and mutate the wider company.

**No repository? The task gets a private folder.** When the task's project has no workspace configured and nothing else picks a workspace strategy, a low-trust run works in a private directory just for that company and task, inside the sandbox. It doesn't need a Git repository, and it keeps its contents across turns and if the task is reassigned. It never pulls in the shared project directory or the agent's own folder. If you *have* configured a workspace or an explicit Git strategy, it still has to be usable — a missing or broken checkout doesn't quietly fall back to an empty folder.

If you have been doing untrusted-PR review by hand with a local Docker workflow, that still works for manual review. But anything Paperclip runs as managed low-trust execution goes through the sandboxed, isolated path described above.

---

## What a low-trust agent can still do

Containment is about outside input, not about shutting out the people who run the agent. A few kinds of work stay open to a low-trust agent, each tied to a specific, recorded source of authority.

### Work a person asks for directly

You can talk to a low-trust agent in your own Agent Chat, or assign it a task that sits outside its normal boundary. Paperclip treats that as your direction and lets the agent work on it.

The exception is narrow on purpose:

- **It comes from real records.** Paperclip uses your chat conversation, or the signed-in person recorded on the run's wake request when you assigned the task. Nobody has to fill in a separate permission, and a client can't claim to be you.
- **Only a signed-in board user counts.** The agent's responsible user, a sender attributed by an outside connector, a plugin acting "for" a user, or a claim from another agent don't qualify.
- **It covers one task.** The agent can read, comment on, and update that exact task. It doesn't extend to other tasks, children, the whole project, configuration, instructions, secrets, or runtime management. Normal responsible-user checks still apply.
- **Reassigning cancels it.** When the task changes hands, earlier human requests are cancelled, and assigning it back doesn't revive them. Automatic retries of the same task carry the direction forward; a cancelled run can't authorize a retry.
- **The sandbox rules don't relax.** The run still needs an isolated environment driver and an isolated workspace, and the exception is never written into the agent's inherited boundary.

If you assign a task into the backlog, the assignment is remembered so the later launch is authorized, without starting work early.

### Questions and suggestions for people

On a task it may work on, a low-trust agent can post cards that ask people for input: `suggest_tasks`, `ask_user_questions`, `request_confirmation`, `request_checkbox_confirmation`, and `request_item_verdicts`. A card addressed to another agent, and every other interaction kind, is refused with `403` and *"Low-trust actors cannot use this control-plane surface"*. A confirmation can't carry `payload.toolAction` or `payload.secretProposal`; those return `422`.

### Its own Agent Chat

A low-trust agent can read, comment on, and update its own Agent Chat conversation with a person, even from a run on another task, such as a routine. When the run acts for a person, it has to be that person's conversation.

### Creating tasks inside the boundary

Low trust doesn't stop an agent from organizing its own work. It can create tasks assigned to itself, and subtasks of its own tasks, as long as they stay inside its project or root-task scope:

- Creating a task goes through the normal assignment permission checks — including any assignment restrictions and the responsible user's authority — even when the new task is unassigned.
- Assigning to another agent only works if that agent is explicitly allowed by the boundary. Assigning to a board user is refused.
- New tasks keep the creator's containment and its quarantined source attribution.
- An exact `issueIds` allow-list doesn't automatically cover new child tasks, and a permitted parent doesn't open up an unrelated project. A `rootIssueId` scope does include its descendants.

### Scheduling its own follow-up check

A low-trust agent, such as a pull request reviewer, can schedule a timed follow-up check (a monitor) on its own task with the `set_task_monitor` tool that [Paperclip Runner](../reference/adapters/paperclip-runner.md) agents get, so it can come back to a review on time instead of waiting for some other event. It can also clear that check. This works only within narrow limits:

- **Its own task, its own wake.** The task has to be assigned to the agent and be in progress or in review, and the check can only wake the agent itself. The usual read and update permissions on the task still apply.
- **The same boundary on wake.** The agent's, project's, and task's own trust settings have to put the agent in the same low-trust boundary as the current run, so the run the check starts keeps the same limits. A boundary that only the current run carries isn't enough.
- **Nothing beyond that.** Only that tool gets this exception; the HTTP task routes don't change. A monitor that would create a recovery task or escalate to the board still needs company-wide runtime management, which `low_trust_review` denies. The agent also can't clear or replace a check that the board scheduled, or one used for recovery, escalation, or provider usage limits.

### Instruction edits from your own chat

Normally a low-trust agent can't change its own instructions. There's one exception: when you, in **your own** Agent Chat with that agent, ask it to update its instructions, it can save its own `AGENTS.md` — even under `low_trust_review`.

What makes this safe enough:

- **The chat turn is the permission.** It needs the agent's current identity and a recorded, signed-in message from you in that chat. Your name on a task, a message from a connector or plugin, an ordinary task or subtask, or a message from another user doesn't qualify. An earlier message from you can't authorize a later outside request, and content the agent reads during the chat isn't a request from you.
- **Your current permission is checked at every save.** If you can't edit that agent's instructions, the save fails — including when the agent's private folder is collected after a run that succeeded, failed, or timed out. Cancelling the run, resetting the chat, reassigning, deleting the message, or losing access ends the exception.
- **It stays small.** It only covers the agent's own instructions. It doesn't let the agent edit another agent's instructions, change general configuration, or reach other privileged APIs, and it's never written into the agent's trust policy.

One honest caveat: Paperclip checks *who* sent the message, not what it means, and it doesn't ask you to approve each edit. If the agent reads something hostile during your chat, prompt injection is still possible, so keep an eye on what it changes.

When a save is refused, the agent should tell you which action was blocked and why — for example, that the current run isn't your direct chat, or that you don't have edit permission. You can then ask in your own chat or make the edit yourself on the agent's [Identity page](../guides/org/agents.md#instructions-tab). Creating another task doesn't authorize the change.

---

## Allowed projects

A low-trust agent whose boundary is set by project can only work in the projects on its list. That keeps it contained, but sometimes you do want it on a task in another project. Here's what happens then, and how to let it in.

### When a task falls outside the list

If the agent is assigned a task in a project it isn't allowed to use, workspace setup stops the run before the agent starts. The task tells you why with a **Project access** notice: "*Agent* can’t access this project". The notice says the agent hasn't started and your message is saved, so nothing is lost. Open **Run details** to see that it stopped during workspace setup because the project is outside the allowed scope.

From the notice, choose **Manage project access** to go straight to the agent's settings. If you can't change the agent's access, the button reads **View agent access** instead, and the notice explains that a person with agent-management permission can add the project.

### Adding a project

The **Allowed projects** editor sits in the agent's **Permissions / Trust** settings while the agent is on **Low-trust review**. It lists the projects whose tasks and repositories the agent may access.

1. Choose **Add project**, search for the project, and tick it. Projects already on the list show **Already allowed**.
2. Choose **Done**. New projects appear in the list marked **To add**, and you can undo any of them before saving.
3. Check the summary, then choose **Save project access**.

When the save succeeds you'll see "Project access saved. Return to your task to retry." If you came from a task, **Return to task** takes you back. If a save fails, your selection is kept so you can choose **Try saving again**.

### Who can add projects

You need to be signed in as a board user with permission to create agents in the company (`agents:create`, which the Owner, Admin, and Operator roles have; see [Roles and permissions](roles-and-permissions.md)). It's the same permission that lets you change an agent's other permissions. You also need to be able to see every project you add; a project you can't read is refused. Agents can't add projects for themselves or for each other. An agent that's still waiting for board approval can't have its access changed yet. Without permission, you can still see the list, but you can't edit it.

### What stays the same

Adding a project only adds. Projects already on the list stay, and every other restriction on the agent stays exactly as it was: the sandbox and isolated-workspace requirements, secret and tool limits, and output quarantine. Each addition is recorded in the activity log.

### Retrying the task

Saving access doesn't start any work by itself. Go back to the task: the notice changes to **Project access is ready**, and you can choose **Retry task** to continue with your saved message.

Paperclip checks every project the task's work needs, not just the task's own project. If you moved the task to an allowed project but it still uses a workspace or repository from a project the agent can't access, the notice keeps explaining the block. It changes to **Project access is ready** once those projects are allowed too, or once you switch the task to a workspace from an allowed project. If the selected workspace has been archived or no longer exists, adding projects can't fix it, so the task shows an ordinary failure instead, without **Retry task** or a project-access button.

For the API behind the editor, see [Allowed Projects (Project Access)](../reference/api/agents.md#allowed-projects-project-access).

---

## Reporting up to a parent issue

Most real work is split into a parent issue and children. An agent working a child usually needs to tell the parent how things are going — "found the cause, still digging" or "this is blocked on a decision you need to make". That report has to cross from one issue to another, which is exactly the kind of move the trust boundary is suspicious of. So Paperclip grants one narrow, audited hop for it, and nothing more.

### A standard run may comment on its direct parent

Under the `standard` preset, an agent can post a comment on the direct parent of the issue it currently has checked out — even when that parent is assigned to a different agent. Before, that comment was refused as an arbitrary cross-issue write, which could quietly stall parent/child coordination. Now the request is allowed with the decision reason `allow_direct_parent_report`.

Every one of these has to be true for the grant to apply:

- The action is a comment (`issue:comment`) — nothing else qualifies.
- The agent is acting through a run, and that run belongs to the same agent and the same company.
- The run's context names the issue the agent is working on.
- That issue is assigned to the acting agent (`assigneeAgentId`).
- That issue is genuinely **checked out by this run** (`checkoutRunId`) — being assigned is not enough.
- The target issue is that issue's direct `parentId`.
- The effective preset resolves to `standard`.

Successful grants are audited. The `issue.comment_added` activity entry carries `directParentReportGrant: true`, so you can tell later which comments crossed an issue boundary on this grant rather than on ordinary access.

### Where the line sits

One hop, comments only. Everything else stays denied:

- **The grandparent, and anything above it.** Ancestry is not walked here — only the immediate `parentId` counts. A comment aimed two levels up is refused.
- **Siblings**, including other children of the same parent.
- **Changing the parent issue.** An `issue:mutate` request against the parent — a status change, for instance — is still refused.
- **Writing documents on the parent.**
- **Reopening or resuming a closed parent.** If the parent is already closed, the comment itself is accepted, but any `reopen` or `resume` intent on that request is dropped and the parent's status stays exactly as it was. That holds even when the closed parent is unassigned, and even when it happens to be assigned to the reporting agent — the grant is comment-only in every case. It is the same comment-only treatment mention-based grants already get.

### Contained children report through a sanitized relay

A `low_trust_review` run does **not** get this grant. A direct-parent comment from a low-trust run is denied, because letting it through would carry untrusted prose straight into a higher-trust parent's context — precisely what containment exists to prevent. The one exception is the pre-existing mention path: if a trusted comment on the parent mentions the low-trust agent, that mention grant still applies (`allow_issue_mention_grant`) and the comment lands.

That would leave a parent waiting forever when a contained child gives up, so Paperclip relays the *fact* without relaying the prose. When an issue whose effective preset is not `standard` moves to `blocked` or `cancelled` and it has a parent, Paperclip writes a short comment on the direct parent authored by `system`: a link to the child and the status it moved to. Nothing the child produced is copied — not its comment bodies, not its output. If the parent has an agent assignee and is not closed, that agent is woken so someone actually picks the stall up.

Two details worth knowing:

- **Only `blocked` and `cancelled` relay.** Other transitions do not — this is a stop signal, not a progress feed.
- **The relay is idempotent.** One relay per child per stop status, so an issue that flaps in and out of `blocked` does not spam its parent. Each relay is logged as `issue.comment_added` with `source: "child_stop_relay"`.

This follows the same principle as promotion, below: the parent learns that something stopped, and a trusted reviewer still has to open the quarantined output to learn *why*.

---

## Reviewing and promoting low-trust output

Containment at runtime is only half the story. The other half is what happens to whatever the low-trust agent writes.

When a low-trust agent creates an issue, comment, document, or work product, Paperclip tags that artifact with **source-trust metadata** and gives it the disposition `quarantined`. Quarantined artifacts are stored, but their raw bodies are held back from higher-trust agent context. Where a higher-trust agent would otherwise read the body, it instead sees a placeholder explaining that quarantined low-trust output was omitted and that a trusted reviewer can inspect and promote a sanitized version. Comment presentation and metadata are stripped alongside the body, so nothing in the raw artifact leaks into a trusted run by accident.

The source-trust record carries enough provenance to audit the work later:

- `preset` — the trust preset that produced the artifact.
- `disposition` — `quarantined` or `promoted`.
- `sourceIssueId`, `sourceRunId`, `sourceAgentId` — where the artifact came from.
- `promotedFrom` — the original artifact a promotion was based on, including its `artifactKind` (`issue`, `comment`, `document`, `work_product`, or `record`), `artifactId`, and `issueId`.
- `promotedByActorType` (`agent`, `user`, or `system`), `promotedByActorId`, and `promotedAt` — who promoted it and when.

**Promotion** is the deliberate, reviewed step that turns quarantined output into something a trusted agent can act on. A trusted reviewer inspects the quarantined artifact, and a sanitized version is written with disposition `promoted` and a `promotedFrom` link back to the original. Only then does the content flow into higher-trust context. Nothing is auto-promoted — raw untrusted output never gets silently upgraded.

This source-trust tag lives on the artifact itself: issues, issue comments, documents, and issue work products each carry it, so the quarantine and promotion state travels with the work wherever it is read.

### Record Databases

[Record Databases](../experimental/record-databases.md) follow the same rules. A low-trust agent only reaches the databases that grant it by name, and it can't create databases or change their columns, views, or sharing. Records it creates or updates are tagged `quarantined`, and higher-trust agents see placeholders in place of their titles, text values, and pages.

Records are promoted in place rather than copied. Open the record and choose **Promote**, or call the [promote route](../reference/api/records.md#promote-a-quarantined-record). You need edit access to the database, and a low-trust agent can't promote anything.

---

## When to reach for low-trust review

Reach for `low_trust_review` when an agent's task is to chew on input you do not control and you want a hard guarantee that its reach and its output stay contained:

- Reviewing an untrusted or external pull request.
- Triaging tickets or reports submitted from outside the company.
- Inspecting dependency diffs or third-party changes.
- Running an agent over any content that could carry a prompt-injection payload.

For everything else, `standard` is the right default — it keeps normal collaboration fast and company-visible, which is what most work wants.
