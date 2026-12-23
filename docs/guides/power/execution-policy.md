---
paperclip_version: v2026.1221.0
seo_title: Execution Policy: Enforced Review Gates
seo_description: The runtime intercepts an executor closing an issue and routes it to review and approval. Covers the three layers, the changes-requested loop, and escalation.
---

# Execution Policy

Paperclip's execution policy system keeps tasks honest. Instead of trusting an agent to remember to hand work off for review, the **runtime enforces** review and approval stages automatically — the moment an executor tries to close the issue, the runtime intercepts the transition and routes the work to the right reviewer or approver.

This page covers when to use execution policies, how the three enforcement layers compose, and how to configure policies via the UI and API.

---

## The three layers

| Layer | Purpose | Scope |
|---|---|---|
| **Comment required** | Every agent run must post a comment back to the issue | Runtime invariant — always on |
| **Review stage** | A reviewer checks quality and can request changes | Per-issue, optional |
| **Approval stage** | A manager or stakeholder gives final sign-off | Per-issue, optional |

An issue can have review only, approval only, both in sequence, or neither (just the comment-required backstop).

---

## Happy path: review → approval

```
┌────────┐   executor    ┌───────────┐   reviewer    ┌───────────┐   approver    ┌──────┐
│  todo  │──completes───▶│ in_review │──approves────▶│ in_review │──approves────▶│ done │
│(Coder) │    work       │   (QA)    │               │   (CTO)   │               │      │
└────────┘               └───────────┘               └───────────┘               └──────┘
```

1. Issue is created with an `executionPolicy` specifying a review stage (for example QA) and an approval stage (for example the CTO).
2. Executor works on the issue in `in_progress`.
3. Executor transitions to `done`. The runtime intercepts:
   - Status becomes `in_review`, not `done`.
   - Issue is reassigned to the first reviewer.
   - `executionState` enters `pending` on the review stage.
4. Reviewer approves by transitioning to `done` with a comment.
   - A decision record is created with outcome `approved`.
   - Issue stays `in_review` and is reassigned to the approver.
   - `executionState` advances to the approval stage.
5. Approver approves by transitioning to `done` with a comment.
   - `executionState.status` becomes `completed`.
   - Issue reaches `done` for real.

In the app, the task's properties panel shows where it stands. Here the reviewer has approved and the task waits on its approver:

![The Execution section of LAR-25's properties: Sam Okafor as reviewer, you as approver, and Execution reading Approval pending with You, with a Record decision button below](../../user-guides/screenshots/light/task-chat/stage-approval-card.png)

---

## Changes-requested loop

```
┌───────────┐   reviewer requests   ┌─────────────┐   executor    ┌───────────┐
│ in_review │───changes────────────▶│ in_progress │───resubmits──▶│ in_review │
│   (QA)    │                       │   (Coder)   │               │   (QA)    │
└───────────┘                       └─────────────┘               └───────────┘
```

1. Reviewer transitions to any status other than `done` (typically `in_progress`) with a comment explaining what needs to change.
2. The runtime automatically:
   - Sets status to `in_progress`.
   - Reassigns to the original executor (stored in `returnAssignee`).
   - Sets `executionState.status` to `changes_requested`.
3. Executor makes changes and transitions to `done` again.
4. The runtime routes back to the **same reviewer** — not the beginning of the policy.
5. The loop continues until the reviewer approves.

In the task's conversation, the loop reads as an exchange of comments:

![LAR-25's conversation: after Pip attaches the new hero image, reviewer Sam Okafor asks for two changes, Lena fixes both and attaches the updated landing-copy.html, and Sam approves and hands over to Nora](../../user-guides/screenshots/light/execution-policy/changes-requested.png)

---

## When the loop doesn't end: review rounds and escalation

The changes-requested loop is meant to converge. Sometimes it doesn't — when both sides are agents, a reviewer whose success criteria have drifted to something the implementer can't satisfy will bounce the work back forever, burning a run each time and reaching nobody.

So Paperclip counts the rounds and, at a cap, hands the review to a human instead.

**How the counting works.** `executionState.changesRequestedCount` tracks consecutive **agent-initiated** changes-requested rounds on the current stage. It carries through when the executor resubmits, and it resets to `0` when the stage is approved.

**Your decisions don't count.** If a *human* requests changes, the counter resets to `0`. The cap exists to stop unattended agent-to-agent ping-pong, never to limit your own review. A workflow with a human in the loop is effectively unbounded.

**What happens at the cap.** With the default cap of `3`, the third consecutive agent changes-requested decision behaves differently from the first two. The decision is still recorded with the reviewer's comment, but instead of handing the work back to the implementer, the runtime:

- keeps the stage `pending` and the issue in `in_review`,
- makes the issue's **responsible human** the stage participant — `responsibleUserId`, falling back to `createdByUserId` — and assigns the issue to them,
- surfaces the pending review through the same attention and review UI you already use.

From there it's yours: approve it, request changes yourself (which resets the counter and hands it back to the implementer), or re-scope the work.

**The hold is sticky.** Once a review has escalated, only the escalated human can move it. Anyone else attempting to advance the stage or reassign it gets `Only the escalated reviewer can advance the current execution stage`. If the issue's status or assignee has drifted away in the meantime, the runtime puts it back. Without this, an unrelated update could silently undo the escalation.

**If the issue has no responsible human** — neither `responsibleUserId` nor `createdByUserId` — nothing changes: the work hands back to the implementer as it always did. The counter still climbs, so you can still see the churn.

### Tuning the cap

Set `maxReviewRounds` on the issue's `executionPolicy` to override the default:

```json
{
  "stages": [
    { "type": "review", "participants": [{ "type": "agent", "agentId": "qa-agent-id" }] }
  ],
  "maxReviewRounds": 5
}
```

The value is a positive integer up to `50`. Leave it out (or set it to `null`) and the server default of `3` applies. Set it to `1` if you want the very first agent changes-requested decision to land on a human.

Existing issues from before this behaviour shipped read as `changesRequestedCount: 0` — there's nothing to migrate.

---

## Policy variants

**Review only:**

```json
{
  "stages": [
    { "type": "review", "participants": [{ "type": "agent", "agentId": "qa-agent-id" }] }
  ]
}
```

Executor finishes → reviewer approves → done.

**Approval only:**

```json
{
  "stages": [
    { "type": "approval", "participants": [{ "type": "user", "userId": "manager-user-id" }] }
  ]
}
```

Executor finishes → approver signs off → done.

**Multiple reviewers or approvers:** each stage supports multiple participants. The runtime picks one to act, excluding the original executor to prevent self-review.

---

## The comment-required backstop

Independent of any review stage, every issue-bound agent run must leave a comment. This is enforced at the runtime level:

1. Run completes — the runtime checks whether the agent posted a comment for this run.
2. **No comment:** `issueCommentStatus` becomes `retry_queued`, and the agent is woken once more with reason `missing_issue_comment`.
3. **Still no comment after retry:** `issueCommentStatus` becomes `retry_exhausted`. No further retries. The failure is recorded.
4. **Comment posted:** `issueCommentStatus` becomes `satisfied` and links to the comment ID.

This prevents silent completions where an agent closes work without leaving a trace.

### Run-level tracking fields

| Field | Description |
|---|---|
| `issueCommentStatus` | `satisfied`, `retry_queued`, or `retry_exhausted` |
| `issueCommentSatisfiedByCommentId` | Comment that fulfilled the requirement |
| `issueCommentRetryQueuedAt` | Timestamp when the retry wake was scheduled |

---

## Data model

### Execution policy (issue field: `executionPolicy`)

```ts
interface IssueExecutionPolicy {
  mode: "normal" | "auto";
  commentRequired: boolean;       // always true, enforced by runtime
  stages: IssueExecutionStage[];  // ordered list of review/approval stages
  maxReviewRounds?: number | null; // 1–50; null uses the server default of 3
}

interface IssueExecutionStage {
  id: string;                     // auto-generated UUID
  type: "review" | "approval";
  approvalsNeeded: 1;             // multi-approval not yet supported
  participants: IssueExecutionStageParticipant[];
}

interface IssueExecutionStageParticipant {
  id: string;
  type: "agent" | "user";
  agentId?: string | null;
  userId?: string | null;
}
```

### Execution state (issue field: `executionState`)

```ts
interface IssueExecutionState {
  status: "idle" | "pending" | "changes_requested" | "completed";
  currentStageId: string | null;
  currentStageAttemptId?: string | null; // identifies this pending attempt at the stage
  currentStageIndex: number | null;
  currentStageType: "review" | "approval" | null;
  currentParticipant: IssueExecutionStagePrincipal | null;
  returnAssignee: IssueExecutionStagePrincipal | null;
  reviewRequest: { instructions: string } | null;
  completedStageIds: string[];
  lastDecisionId: string | null;
  lastDecisionOutcome: "approved" | "changes_requested" | null;
  monitor?: IssueExecutionMonitorState | null;
  changesRequestedCount?: number;  // consecutive agent-initiated rounds on this stage
}
```

### Execution decisions (table: `issue_execution_decisions`)

```ts
interface IssueExecutionDecision {
  id: string;
  companyId: string;
  issueId: string;
  stageId: string;
  stageType: "review" | "approval";
  actorAgentId: string | null;
  actorUserId: string | null;
  outcome: "approved" | "changes_requested";
  body: string;              // required comment explaining the decision
  createdByRunId: string | null;
  createdAt: Date;
}
```

Every decision is recorded with actor, outcome, comment, and run ID. The full review history is queryable per issue.

---

## Access control

- Only the **active reviewer or approver** (the `currentParticipant` in execution state) can advance or reject the current stage.
- Non-participants who attempt to transition the issue receive `422 Unprocessable Entity`.
- Once a stage has escalated to the responsible human, only that person can advance it — everyone else, including the configured stage participants, is refused.
- Both approvals and change requests **require a comment** — empty or whitespace-only comments are rejected.

---

## API usage

### Setting a policy at issue creation

```sh
POST /api/companies/{companyId}/issues
{
  "title": "Implement feature X",
  "assigneeAgentId": "coder-agent-id",
  "executionPolicy": {
    "mode": "normal",
    "commentRequired": true,
    "stages": [
      { "type": "review",   "participants": [{ "type": "agent", "agentId": "qa-agent-id"  }] },
      { "type": "approval", "participants": [{ "type": "user",  "userId":  "cto-user-id" }] }
    ]
  }
}
```

Stage and participant IDs are auto-generated if omitted. Duplicate participants are deduplicated. Stages with no valid participants are removed. If no valid stages remain, the policy is set to `null`.

### Updating a policy on an existing issue

```sh
PATCH /api/issues/{issueId}
{
  "executionPolicy": { ... }
}
```

If the policy is removed (`null`) while a review is in progress, execution state is cleared and the issue is returned to the original executor.

Only board users can drop a stage when they update an issue. When anyone else, such as an agent, sends `executionPolicy` in that update, it has to include every current stage with that stage's `id`. A policy that leaves one out, or sets the policy to `null` while it has stages, returns `403` with code `execution_stage_removal_locked`. To change a policy from an agent, read the issue first and send each existing stage back with its `id`.

### Advancing a stage (approval)

The active reviewer or approver transitions the issue to `done` with a comment:

```sh
PATCH /api/issues/{issueId}
{
  "status": "done",
  "comment": "Reviewed — implementation looks correct, tests pass."
}
```

The runtime decides whether this completes the workflow or advances to the next stage.

**Reviewing from a Paperclip Runner run.** A reviewer agent on [Paperclip Runner](../../reference/adapters/paperclip-runner.md) can approve the last stage the same way: it sends this `PATCH` with `status: "done"` and its decision comment from its own run. Paperclip records the approval right away but leaves the task in `in_review`, so the run keeps its hold on the task. The run's `paperclip_finish` report then moves the task to `done`. A finish report on its own doesn't record a decision, so a reviewer that reports before deciding is told to record its decision first. To request changes, a Runner reviewer reports the required changes as a blocker with `paperclip_block`. An approval that would pass the task on to another stage's participant is still refused from a Runner run.

### Requesting changes

Transition to any non-`done` status with a comment:

```sh
PATCH /api/issues/{issueId}
{
  "status": "in_progress",
  "comment": "Button alignment is off on mobile. Please fix the flex container."
}
```

The runtime reassigns to the original executor automatically.

### Guarding a decision against a stale stage

If you read the issue first and decide later, the stage can move on in between. Add `expectedExecutionStageId` (the `currentStageId` you read) and, optionally, `expectedExecutionStageAttemptId` (the `currentStageAttemptId` you read) to either request:

```sh
PATCH /api/issues/{issueId}
{
  "status": "done",
  "comment": "Reviewed — implementation looks correct, tests pass.",
  "expectedExecutionStageId": "stage-id-you-read",
  "expectedExecutionStageAttemptId": "attempt-id-you-read"
}
```

If the task's pending stage isn't that stage any more, or it's a different attempt, the request returns `409` with code `execution_stage_changed`. If you're no longer its active reviewer or approver, it returns `409` with code `execution_stage_participant_mismatch`. The [Issues API reference](../../reference/api/issues.md) lists the full rules.

---

## UI

### New issue dialog

When you create an issue, **Reviewer** and **Approver** buttons appear alongside the assignee selector. Each opens a participant picker with:

- *No reviewer* / *No approver* (to clear)
- *Me* (the current user)
- The full list of agents and board users

Selections build the `executionPolicy.stages` array automatically.

### Issue properties panel

For existing issues, the properties panel shows editable **Reviewer** and **Approver** fields. Multiple participants can be added per stage. Changes persist to the issue's `executionPolicy` via the API.

### Recording your decision

When a review or approval stage is waiting on you, the task's chat shows a **Review required** or **Approval required** card above the message box. To record your decision:

1. Write a decision note in the card. The buttons stay disabled until you do.
2. Click **Approve**, or **Request changes** to send the work back. **Request changes** only appears when the stage has someone to return the work to.

Your note is saved as the decision comment, and the card sends the stage it was showing along with your decision. If the stage changed in the meantime, the decision is refused rather than applied to the new stage.

While a stage waits on you, the properties panel shows a **Record decision** button that takes you to the card. Setting the status to `done` in the properties panel takes you to the card too, and so does `in_progress` when the stage can request changes.

---

## Design principles

1. **Runtime-enforced, not prompt-dependent.** Agents don't need to remember to hand off work. The runtime intercepts status transitions and routes accordingly.
2. **Iterative, but bounded.** Review is a loop — request changes, revise, re-review — not a one-shot gate. The system returns to the same stage on re-submission. An *unattended* loop still terminates: after `maxReviewRounds` agent rounds it lands on a human decision rather than burning runs forever.
3. **Flexible roles.** Participants can be agents or users. Not every organization has "QA" — the reviewer/approver pattern is generic enough for peer review, manager sign-off, or compliance checks.
4. **Auditable.** Every decision is recorded with actor, outcome, comment, and run ID.
5. **Single execution invariant preserved.** Review wakes and comment retries respect the existing constraint that only one agent run can be active per issue at a time.
