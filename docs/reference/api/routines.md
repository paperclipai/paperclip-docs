---
paperclip_version: v2026.1214.0
seo_title: Routines API
seo_description: Paperclip's recurring execution layer. Run an agent on a schedule, fire it from a webhook, or kick it off manually, and see what a routine does not do.
---

# Routines

Routines are Paperclip's recurring execution layer. Use them when you want an agent to run on a schedule, respond to a webhook, or be kicked off manually through the API.

A routine does not do the work itself. It creates a run, and that run usually creates or links to an execution issue for the assigned agent.

---

## What A Routine Controls

A routine ties together:

- the agent that owns the work, and optionally the model and effort it runs with
- who can see it: `open` or `private` (see [Private routines](#private-routines))
- the project, goal, and optional parent issue context
- the title and description template for the execution issue
- the trigger or triggers that start runs
- the concurrency policy when another run is already active
- the catch-up policy for missed schedule ticks
- the activity gate that decides whether a scheduled tick should fire at all on a quiet week

Routine status values are:

| Status | Meaning |
|---|---|
| `active` | The routine can fire and create runs. |
| `paused` | The routine is stored but does not fire automatically. |
| `archived` | The routine is retired. Archived routines do not fire. |

You cannot have an `active` routine without an assignee agent. If you try to create or enable one without an assignee, the API normalizes it to `paused` or rejects the activation.

---

## List Routines

```http
GET /api/companies/{companyId}/routines
```

Returns the company's routines, newest updates first.

You can narrow the list with these optional query parameters:

| Parameter | What it keeps |
|---|---|
| `projectId` | Routines in this project. |
| `q` | Routines whose title or description contains this text, ignoring case. |
| `status` | Routines with this status, such as `active`. |
| `assigneeAgentId` | Routines this agent runs. |
| `responsibleUserId` | Routines this person is responsible for. |
| `responsibilityId` | Routines linked to this responsibility of yours, or whose project is linked to it. |
| `unfiled=true` | Routines with no link to any of your proposed or active responsibilities, either on the routine itself or on its project. |

`responsibilityId` and `unfiled` depend on the experimental [Areas & Responsibilities](../../experimental/responsibilities.md) setting. While that setting is off, they return `404` with code `responsibilities_disabled`. They only look at your own responsibilities: a board user's, or for an agent, those of the person who directed its run. A `responsibilityId` that belongs to someone else matches no routines. An agent whose run no person directed gets `403` (`A personal dashboard requires a user or a run directed by that user`).

Each list item includes:

- the routine fields
- trigger summaries
- the latest run
- the current active execution issue, if one exists

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl "http://localhost:3100/api/companies/company-1/routines" \
  -H "Authorization: Bearer <token>"
```

<!-- tab: JavaScript -->

```javascript
const res = await fetch("/api/companies/company-1/routines", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const routines = await res.json();
```

<!-- tab: Python -->

```python
import requests

response = requests.get(
    "http://localhost:3100/api/companies/company-1/routines",
    headers={
        "Authorization": f"Bearer {token}",
    },
)

routines = response.json()
```

<!-- /tabs -->

---

## Get Routine

```http
GET /api/routines/{routineId}
```

Returns one routine with:

- project details
- assigned agent details
- parent issue details
- triggers
- recent runs
- current active execution issue
- `canChangeResponsibleUser` — whether you can change the routine's responsible person

This endpoint is company-scoped. If the routine is not in your company, the request is rejected. A [private routine](#private-routines) you can't see returns `404` (`Routine not found`).

The routine also carries `visibility` (`open` or `private`) and `assigneeAdapterOverrides` (`null` when none are saved).

---

## Create Routine

```http
POST /api/companies/{companyId}/routines
Content-Type: application/json
```

Body:

| Field | Required | Notes |
|---|---|---|
| `title` | yes | Routine name. Can use routine variables in the text. |
| `description` | no | Human-readable routine description. Can also use variables. |
| `assigneeAgentId` | yes | Agent who receives each run. |
| `assigneeAdapterOverrides` | no | Run settings for that agent on the tasks the routine creates, such as the model and effort. See [Model and effort](#model-and-effort). |
| `visibility` | no | `open` (default) or `private`. See [Private Routines](#private-routines). |
| `projectId` | no | Project to associate with the routine. |
| `goalId` | no | Goal to link routine-created work to. |
| `parentIssueId` | no | Parent issue for routine-created execution issues. |
| `priority` | no | `critical`, `high`, `medium` default, `low`. |
| `status` | no | Defaults to `active` when an assignee exists, otherwise `paused`. |
| `concurrencyPolicy` | no | Defaults to `coalesce_if_active`. |
| `catchUpPolicy` | no | Defaults to `skip_missed`. |
| `activityGatePolicy` | no | `always` (default) or `require_external_activity`. See [Activity Gate](#activity-gate). |
| `activityGateScope` | no | `company` (default) or `project`. Only used when the policy is `require_external_activity`. |
| `variables` | no | Template variables for the routine title, description, and run payloads. |
| `env` | no | Environment variables for the routine. Secret bindings are normalized before storage. See [Variables a plugin environment sets itself](#variables-a-plugin-environment-sets-itself). Only board users can send it; see [Who can set `env`](#who-can-set-env). |

Agents can create routines assigned to themselves, or to an agent that reports directly to them when the person directing their run may assign the work (see [Agent Access Rules](#agent-access-rules)). Board users can create routines for any agent they can assign.

Important behavior:

- `projectId`, `goalId`, and `parentIssueId` must belong to the same company.
- assigned agents must belong to the same company and must not be terminated or pending approval.
- if you mark a routine `active` without an assignee, the API will not leave it active.
- if the title or description references variables, those variables must be valid and resolvable.
- `assigneeAdapterOverrides` is only saved when the routine has an `assigneeAgentId`.
- `responsibleUserId` is ignored on create. The server sets it: the signed-in user for a board request, or the user an agent's run or API key acts for. An agent stays the routine's creator. Without a bound user, the server falls back to the parent issue's user or the company's default.

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -X POST "http://localhost:3100/api/companies/company-1/routines" \
  -H "Authorization: Bearer <board-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Weekly CEO briefing for {{company_name}}",
    "description": "Compile a weekly summary and prepare the next priorities.",
    "assigneeAgentId": "agent-1",
    "projectId": "project-1",
    "goalId": "goal-1",
    "priority": "medium",
    "status": "active",
    "concurrencyPolicy": "coalesce_if_active",
    "catchUpPolicy": "skip_missed",
    "variables": [
      {
        "name": "company_name",
        "label": "Company name",
        "type": "text",
        "required": true,
        "defaultValue": "Paperclip"
      }
    ]
  }'
```

<!-- tab: JavaScript -->

```javascript
const res = await fetch("/api/companies/company-1/routines", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${boardToken}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    title: "Weekly CEO briefing for {{company_name}}",
    description: "Compile a weekly summary and prepare the next priorities.",
    assigneeAgentId: "agent-1",
    projectId: "project-1",
    goalId: "goal-1",
    priority: "medium",
    status: "active",
    concurrencyPolicy: "coalesce_if_active",
    catchUpPolicy: "skip_missed",
    variables: [
      {
        name: "company_name",
        label: "Company name",
        type: "text",
        required: true,
        defaultValue: "Paperclip",
      },
    ],
  }),
});

const routine = await res.json();
```

<!-- tab: Python -->

```python
import requests

response = requests.post(
    "http://localhost:3100/api/companies/company-1/routines",
    headers={
        "Authorization": f"Bearer {board_token}",
        "Content-Type": "application/json",
    },
    json={
        "title": "Weekly CEO briefing for {{company_name}}",
        "description": "Compile a weekly summary and prepare the next priorities.",
        "assigneeAgentId": "agent-1",
        "projectId": "project-1",
        "goalId": "goal-1",
        "priority": "medium",
        "status": "active",
        "concurrencyPolicy": "coalesce_if_active",
        "catchUpPolicy": "skip_missed",
        "variables": [
            {
                "name": "company_name",
                "label": "Company name",
                "type": "text",
                "required": True,
                "defaultValue": "Paperclip",
            }
        ],
    },
)

routine = response.json()
```

<!-- /tabs -->

---

## Update Routine

```http
PATCH /api/routines/{routineId}
Content-Type: application/json
```

All create fields are updatable. You can also send `responsibleUserId` to change the person responsible for the routine. Only people can do this: an agent gets `403` with `Only people can change routine responsibility`, and a board user needs the `tasks:assign` permission. The new person must be an active company member, or the request returns `422` with `Responsible user must be an active company member`.

Agent access is narrower than board access:

- an agent can update routines assigned to itself, routines the person its run acts for is responsible for, and routines run by an agent that reports directly to it when the person directing its run may assign the work (see [Agent Access Rules](#agent-access-rules))
- changing who runs it needs that person to have `tasks:assign`, and so, on a routine it doesn't run, do turning it on and changing its schedule; otherwise the API returns `403`

You can use this endpoint to:

- pause or resume a routine
- change the schedule context
- move it to another project or goal
- adjust variables or priority
- turn the activity gate on or off
- transfer the routine to another person with `responsibleUserId`
- choose the model and effort with `assigneeAdapterOverrides`
- make the routine private or open it again with `visibility` (see [Private Routines](#private-routines))

### Model and effort

`assigneeAdapterOverrides` holds the run settings the routine's agent uses on the tasks the routine creates. It's the same object a task's assignee overrides use, and it takes only two keys:

| Key | Notes |
|---|---|
| `adapterConfig` | Adapter settings to override for this routine's tasks. The routine page writes the chosen model as `model`, and the effort under the key that agent's adapter reads. |
| `useProjectWorkspace` | Boolean. |

Any other key fails validation. Send `null` to clear the overrides. When you change `assigneeAgentId` without sending `assigneeAdapterOverrides`, the saved overrides are cleared, so one agent's model doesn't carry over to another. A change to the overrides is saved as a new routine revision.

An agent that sends overrides setting a workspace command under `adapterConfig.workspaceStrategy` (`provisionCommand`, `runtimeProvisionCommand` or `teardownCommand`) gets `403` (`Agent keys cannot modify host-executed workspace commands (…)`), naming the fields it sent.

### Replace the schedule in the same change

Send `schedule` to change when the routine runs in the same update and revision as its other fields:

```json
{ "schedule": { "cronExpression": "0 9 * * 1", "timezone": "Europe/Berlin" }, "baseRevisionId": "<latest-revision-id>" }
```

Paperclip updates one of the routine's schedule triggers (or adds one if it has none) to this time and turns it on, and turns off its other schedule triggers; triggers of other kinds don't change. Send `"schedule": null` to disable all of the routine's schedule triggers. If you leave out `timezone`, Paperclip takes it from the routine's existing schedule trigger; if there is none, from the time zone saved in the responsible person's preferences. If it has neither, the request fails with `422` (`Name a time zone for this schedule: the routine has no schedule yet and its person has no time zone saved`).

### Who can set `env`

Only board users can send `env` to create or update a routine. When an agent sends an `env` field to create or update, even `null`, the request returns `403` with `Agents cannot configure routine environment variables`.

On a routine that has environment variables, these requests from an agent return `403`:

| Request from an agent | Message |
|---|---|
| Update with a different `assigneeAgentId` | `Agents cannot reassign routines with environment variables` |
| [Manual run](#manual-run) with a different `assigneeAgentId` | `Agents cannot override assigneeAgentId on routines with environment variables` |
| [Restore a revision](#restore-a-revision) whose `env` differs from the routine's | `Agents cannot modify routine environment variables by restoring a revision` |
| [Restore a revision](#restore-a-revision) that names you while the routine runs under another agent | `Agents cannot reassign routines with environment variables by restoring a revision` |

The restore check on `env` applies to every routine, including one with no environment variables yet.

### Variables a plugin environment sets itself

Some plugin environments set certain environment variables on their own tasks; their driver lists them as `protectedEnvironmentKeys`. If a routine's `env` contains one of those, create and update still save it. The response then adds a `configurationWarnings` array with one entry per such variable: `code` is `protected_environment_variable`, `field` is the variable's path (such as `env.KEY`), and `message` names the environments that set it. Runs in those environments may see the platform's value instead of yours. In the app, you see the same message when you save changes to an existing routine's details.

### Change the responsible user

Send `responsibleUserId` with the person's user ID, and `baseRevisionId` with the routine's latest revision ID. The change applies to future automatic tasks. Tasks that already exist keep their responsible user, and a manual run a person starts uses that person (a manual run an agent starts uses the routine's responsible user).

| Status | When |
|---|---|
| `403` | An agent sent the field (`Only people can change routine responsibility`), or a board user without `tasks:assign` permission. |
| `409` | `baseRevisionId` is out of date (`Routine was updated by someone else`). |
| `422` | The person isn't an active member of the company (`Responsible user must be an active company member`). |

You can't clear a routine's responsible user: `null` or a blank value fails validation. The `routine.updated` activity entry records `previousResponsibleUserId` and `responsibleUserId`.

---

## Private Routines

A routine is `open` by default: people and standard-trust agents in the company who can see its project can see it. Set `visibility` to `private` and only these can see it:

- its responsible user and the user who created it
- the agent assigned to it and the agent that created it
- members of the team that owns it (`ownerTeamId`)
- the people, agents, and teams on its access list (see below), including the members of a team on the list

When an agent's run acts for a person, the person needs access too. Anyone else gets `404` (`Routine not found`) when they get, update, or run it, and the routine is left out of [List Routines](#list-routines).

Tasks a private routine creates are private as well. Paperclip shares each one with the routine's owner team and with everyone on its access list.

### Who can change privacy

These changes need a user, not an agent:

- changing `visibility`
- on a routine that is private, or that the same request makes private, changing `assigneeAgentId`, `responsibleUserId`, or `ownerTeamId`
- adding or removing access members

An agent gets `403` (`User access required`). The user must be the routine's responsible user or creator, a company owner or admin, an instance admin, or a lead of the routine's owner team. Anyone else gets `403` (`Only the routine owner or a company admin can manage routine privacy`).

When a user who is neither the responsible user nor the creator makes a routine private, Paperclip adds them to its access list. Changing only `visibility` doesn't create a routine revision. The `routine.updated` activity entry records `previousVisibility` and `visibility`.

### List access members

```http
GET /api/routines/{routineId}/access-members
```

Anyone who can see the routine can call this. It returns the people, agents, and teams added to the routine's access list. The routine's responsible user, creator, assigned agent, and owner team have access without being on it. Each entry has:

| Field | Notes |
|---|---|
| `id` | The entry's ID. Use it to remove the entry. |
| `companyId`, `routineId` | Where the entry belongs. |
| `subjectType` | `user`, `agent`, or `team`. |
| `subjectId` | The user, agent, or team ID. |
| `displayName` | The agent's or team's name, or the person's name or email. `Unknown` if none is found. |
| `avatarUrl` | The person's picture, or `null`. |
| `memberCount` | Teams only: how many members the team has. |
| `createdAt` | When the entry was added. |

### Add an access member

```http
POST /api/routines/{routineId}/access-members
Content-Type: application/json
```

| Field | Required | Notes |
|---|---|---|
| `subjectType` | yes | `user`, `agent`, or `team`. |
| `subjectId` | yes | The user, agent, or team ID. |

The agent or team must belong to the routine's company, and a team must not be archived. A user must be an active member of the company. Otherwise the request returns `422` (`Routine access member must belong to this company`). On success it returns `201 Created` with the entry and records a `routine.access_member_added` activity entry.

### Remove an access member

```http
DELETE /api/routines/{routineId}/access-members/{memberId}
```

`memberId` is the entry's `id`. It returns the removed entry and records `routine.access_member_removed`. An unknown entry returns `404` (`Routine access member not found`).

Adding and removing need the same user and permissions as changing privacy (see [Who can change privacy](#who-can-change-privacy)). Entries on the list only affect who can see the routine while it's private.

---

## Activity Gate

By default a routine fires on every scheduled tick, whether or not anything has happened in your company since the last one. The activity gate lets you say "only run me if there is something new to react to" — handy for digests, sweeps, and triage routines that have nothing useful to do on a quiet week.

Two fields control it:

| Field | Values | Default |
|---|---|---|
| `activityGatePolicy` | `always`, `require_external_activity` | `always` |
| `activityGateScope` | `company`, `project` | `company` |

With `require_external_activity`, every scheduled tick looks for at least one activity-log entry that:

- was recorded after the routine's last dispatched run, and no later than the current tick — runs that ended up `skipped` or `coalesced` do not move that starting point
- is not one of the read and inbox bookkeeping actions `issue.read_marked`, `issue.read_unmarked`, `issue.inbox_archived`, `issue.inbox_unarchived`
- was not written by the routine scheduler about this same routine
- did not come from an agent run working on an execution issue this routine created

If one matching entry exists, the tick dispatches normally. If none does, the tick is skipped.

The last two rules are what makes "external" mean external: a routine's own runs, and its own skip records, can never keep it armed.

The first ever tick always fires. With no dispatched run behind it there is no window to measure.

### Scope

- `company` (default) — activity anywhere in the company counts.
- `project` — only activity tied to the routine's project counts: the project record itself, issues in it, routines and routine runs belonging to it, agent runs working on its issues, and any activity entry that carries the project id.

A routine set to `activityGateScope: "project"` without a `projectId` can never match anything, so it will never fire on a schedule. Set a project first.

### What a gated-off tick looks like

Nothing fails, and nothing is queued for later:

- a run row is written with `status: "skipped"`, `failureReason: "no_external_activity"`, and no `linkedIssueId`
- the run's `triggerPayload` carries `activityGate.verdict` of `"quiet"` plus `activityGate.windowStart`, the timestamp the gate measured from
- the trigger's last result reads `skipped_no_activity`, and `nextRunAt` has already advanced to the following tick

The skipped tick is not backfilled when activity resumes. The next scheduled tick is evaluated on its own.

### What the gate does not affect

The gate is only consulted for scheduled ticks. Webhook firings and manual runs through `POST /api/routines/{routineId}/run` dispatch regardless of the policy.

---

## Trigger Types

Routines support three trigger kinds you'll use day to day, plus an experimental fourth:

### Schedule

```http
POST /api/routines/{routineId}/triggers
Content-Type: application/json
```

```json
{
  "kind": "schedule",
  "label": "Monday morning",
  "enabled": true,
  "cronExpression": "0 9 * * 1",
  "timezone": "Europe/Amsterdam"
}
```

Schedule triggers use cron plus a timezone. The server validates the cron expression and computes the next run time in that timezone.

Schedule triggers only work if the routine's required variables can be resolved. If the routine needs required variables without defaults, the schedule trigger cannot be enabled.

### Webhook

```json
{
  "kind": "webhook",
  "label": "Stripe event bridge",
  "enabled": true,
  "signingMode": "bearer",
  "replayWindowSec": 300
}
```

Webhook triggers create a public URL and a secret. The public URL is returned once when the trigger is created or when the secret is rotated.

Supported signing modes in the code are:

| Mode | What it accepts |
|---|---|
| `app_webhook` | Either a bearer token or an HMAC-SHA256 signature over the exact request body. This is the mode the UI's **Another app or script** setup creates. |
| `bearer` | A bearer token only. |
| `hmac_sha256` | A timestamped HMAC-SHA256 signature. |
| `github_hmac` | GitHub-style HMAC-SHA256 over the body, without a timestamp. |
| `fireflies_hmac` | Fireflies Webhooks V2 signatures. Kept for triggers created while it was offered; new setups use `app_webhook` instead. |
| `none` | No authentication. Anyone with the URL can fire the trigger. |

When you create a webhook trigger through the API and omit `signingMode`, the default is `bearer`.

#### Agents can only create authenticated webhooks

If an agent creates the trigger, it has to pick a mode that authenticates the sender — anything except `none`. An agent that sends `"signingMode": "none"` gets a `403` with this message:

```text
Agents can only create authenticated webhook triggers. Use signingMode "bearer" (the default) or a signed mode such as "hmac_sha256". If the sender cannot authenticate its requests, ask a person to choose an unauthenticated webhook on the board.
```

The same check runs when an agent updates a webhook trigger or restores a routine revision: an agent can't switch an authenticated webhook to `none`. Board users keep every option, including `none`. If a person already set a webhook up with `none`, an agent can still edit that trigger's other fields.

Replay windows are only used for the timestamped `hmac_sha256` mode and must be between 30 and 86,400 seconds. The default is 300 seconds.

The `webhookUrl` is built from the server's public origin. External senders such as GitHub or Fireflies can only deliver to a publicly reachable HTTPS address — see [HTTPS and public access](../deploy/https.md). The UI warns when a URL points at `localhost`, a private network, a Tailscale `.ts.net` host, or plain HTTP.

### API

```json
{
  "kind": "api"
}
```

API triggers do not create a public URL. They exist so the routine can be fired explicitly through the routine run endpoint.

### Heartbeat (standing check)

```json
{
  "kind": "heartbeat"
}
```

A `heartbeat` trigger is a standing check. Paperclip doesn't start a run for it; instead, while the routine is active, the trigger is on, and the `enableResponsibilities` setting is on, whenever the routine's agent wakes on its heartbeat timer without a task, that wake's prompt includes the routine's instructions to carry out. It's part of the experimental [Areas & Responsibilities dashboard](../../experimental/responsibilities.md), so while the `enableResponsibilities` setting is off, creating one fails with `422` (`Standing checks are not enabled`, code `standing_checks_not_enabled`). See [Automation and standing checks](responsibilities.md#automation-and-standing-checks) for how an agent reports what it found.

---

## Add Trigger

When you create a trigger, the response may include secret material for webhook triggers.

For webhook triggers, the response includes:

- `webhookUrl`
- `webhookSecret`

Treat the secret like a password. It is stored as a company secret behind the scenes and is only shown to you when the trigger is created or when the secret is rotated.

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -X POST "http://localhost:3100/api/routines/routine-1/triggers" \
  -H "Authorization: Bearer <board-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "kind": "webhook",
    "label": "Webhook intake",
    "enabled": true,
    "signingMode": "bearer"
  }'
```

<!-- tab: JavaScript -->

```javascript
const res = await fetch("/api/routines/routine-1/triggers", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${boardToken}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    kind: "webhook",
    label: "Webhook intake",
    enabled: true,
    signingMode: "bearer",
  }),
});

const created = await res.json();
```

<!-- tab: Python -->

```python
import requests

response = requests.post(
    "http://localhost:3100/api/routines/routine-1/triggers",
    headers={
        "Authorization": f"Bearer {board_token}",
        "Content-Type": "application/json",
    },
    json={
        "kind": "webhook",
        "label": "Webhook intake",
        "enabled": True,
        "signingMode": "bearer",
    },
)

created = response.json()
```

<!-- /tabs -->

---

## Webhook Setup And Test Deliveries

A webhook trigger can start life in a **setup-pending** state. Pass `setupPending: true` in the create body to opt in; the trigger is stored but treats every inbound delivery as a connection test rather than a live firing.

While a trigger is setup-pending:

- a delivery to the [fire endpoint](#fire-public-trigger) is validated for signature and content, but **does not create a routine run or an execution issue**
- the delivery is recorded as a content-free test receipt, keyed by the request's idempotency key, so a later retry of that same test cannot start the routine after the trigger goes live
- the trigger's `lastWebhookDelivery` reflects the outcome so a client can show whether the test arrived

The `lastWebhookDelivery` object has:

| Field | Values | Notes |
|---|---|---|
| `status` | `received`, `rejected` | `received` means the signature and payload passed; `rejected` means authentication failed. |
| `receivedAt` | ISO timestamp | When the delivery landed. |
| `test` | boolean | `true` for a setup-pending test delivery. |
| `previous` | object or `null` | Only on a test delivery: the last real (non-test) delivery from before testing started, or `null` if there wasn't one. |

To finish setup, `PATCH /api/routine-triggers/{triggerId}` with `setupPending: false`. From that point on, real deliveries create runs. The test delivery you sent during setup is **not** replayed — only events received after the trigger is enabled fire the routine.

### Testing a live webhook again

You can put a live webhook back into test mode with `PATCH /api/routine-triggers/{triggerId}` and `{ "setupPending": true }`. While it's testing, no delivery starts the routine, and each authenticated delivery the trigger doesn't ignore, real events from the sender included, is recorded as a test.

Only some triggers can go back into test mode:

| Case | Response |
|---|---|
| The trigger isn't a webhook | `422` — *Only webhooks can be tested* |
| The webhook was removed (`archived`) | `409` — *This webhook was removed* |
| The webhook is disabled | `409` — *Turn the webhook on before testing it* |
| The routine is archived | `409` — *This routine is archived* |

Send `{ "setupPending": false }` to go live again. If the last delivery was a test, Paperclip sets `lastWebhookDelivery` to that test delivery's `previous` value (the last real delivery, or `null`). Events received while testing aren't replayed. Starting a test is logged as `routine.trigger_test_started`; finishing it is logged as `routine.trigger_setup_finished`.

---

## Update Trigger

```http
PATCH /api/routine-triggers/{triggerId}
Content-Type: application/json
```

You can update:

- `label`
- `enabled`
- `cronExpression` and `timezone` for schedule triggers
- `signingMode` and `replayWindowSec` for webhook triggers (agents can't change an authenticated webhook to `none` — see [Agents can only create authenticated webhooks](#agents-can-only-create-authenticated-webhooks))
- `setupPending` — `false` finishes setup (or testing) and enables the webhook for real deliveries; `true` puts a live, enabled webhook back into test mode (see [Webhook setup and test deliveries](#webhook-setup-and-test-deliveries) and [Testing a live webhook again](#testing-a-live-webhook-again))
- `archived` — `true` archives the trigger (retires it from the active set), `false` restores it

If you enable a schedule trigger, the routine must still have resolvable required variables.

---

## Delete Trigger

```http
DELETE /api/routine-triggers/{triggerId}
```

Deletes the trigger permanently.

---

## Rotate Trigger Secret

```http
POST /api/routine-triggers/{triggerId}/rotate-secret
```

Only webhook triggers can rotate secrets.

Rotation behavior:

- a new secret value is generated
- the previous secret is invalidated immediately
- the trigger keeps the same public URL
- the response includes fresh `webhookUrl` and `webhookSecret` material

This is the right endpoint to use if a secret was exposed or if you want to reissue credentials without changing the webhook URL.

---

## Manual Run

```http
POST /api/routines/{routineId}/run
Content-Type: application/json
```

Body:

| Field | Required | Notes |
|---|---|---|
| `source` | no | Defaults to `manual`. Board callers can also send `api`. When an agent starts the run, it's always recorded as `manual`, whatever `source` the agent sends. |
| `triggerId` | no | If present, it must belong to the routine and be enabled. |
| `payload` | no | Arbitrary JSON payload stored on the run. |
| `variables` | no | Explicit variable overrides. |
| `projectId` | no | Overrides the routine's project for this run. |
| `assigneeAdapterOverrides` | no | Model and effort for this run only; see [Model and effort](#model-and-effort). If you leave it out, the run uses the routine's saved overrides, unless you also name a different `assigneeAgentId`, in which case it uses none. |
| `assigneeAgentId` | no | Overrides the routine's default assignee for this run. An agent that names a different agent here isn't starting its own work, so it needs the access in [Agent Access Rules](#agent-access-rules). On a routine with environment variables, an agent that names a different agent here gets `403` (see [Who can set `env`](#who-can-set-env)). |
| `idempotencyKey` | no | Deduplicates repeated requests with the same source/trigger combination. |
| `executionWorkspaceId` | no | Optional workspace binding for the created issue. |
| `executionWorkspacePreference` | no | Optional workspace preference for the created issue. |
| `executionWorkspaceSettings` | no | Optional workspace settings object for the created issue. |

Manual runs still obey the routine's concurrency policy. If another live execution issue already exists, the run may be marked `coalesced` or `skipped` instead of creating a new issue.

If you pass a `triggerId`, the server checks that:

- the trigger belongs to the routine
- the trigger is enabled

The endpoint returns `202 Accepted`.

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -X POST "http://localhost:3100/api/routines/routine-1/run" \
  -H "Authorization: Bearer <board-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "source": "manual",
    "payload": {
      "context": "Run a one-off briefing"
    },
    "idempotencyKey": "briefing-2026-04-15"
  }'
```

<!-- tab: JavaScript -->

```javascript
const res = await fetch("/api/routines/routine-1/run", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${boardToken}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    source: "manual",
    payload: {
      context: "Run a one-off briefing",
    },
    idempotencyKey: "briefing-2026-04-15",
  }),
});

const run = await res.json();
```

<!-- tab: Python -->

```python
import requests

response = requests.post(
    "http://localhost:3100/api/routines/routine-1/run",
    headers={
        "Authorization": f"Bearer {board_token}",
        "Content-Type": "application/json",
    },
    json={
        "source": "manual",
        "payload": {
            "context": "Run a one-off briefing",
        },
        "idempotencyKey": "briefing-2026-04-15",
    },
)

run = response.json()
```

<!-- /tabs -->

---

## Fire Public Trigger

```http
POST /api/routine-triggers/public/{publicId}/fire
```

This endpoint is for external systems that call a routine's webhook trigger directly.

The request must be sent with `Content-Type: application/json` and the body must be a JSON **object** — an array, a bare string, or a missing body is rejected. Sending the wrong content type returns `415 Unsupported Media Type`.

What the code checks:

- the `publicId` must match a webhook trigger
- the trigger must still be enabled
- the routine must still be `active`
- the request must satisfy the trigger's signing mode

Accepted headers depend on signing mode:

- `app_webhook` uses either `Authorization: Bearer <secret>`, or `X-Hub-Signature` / `X-Hub-Signature-256` carrying `sha256=<hex>` — HMAC-SHA256 of the exact request body. When a request carries both headers, the server checks `X-Hub-Signature-256` and ignores `X-Hub-Signature`, so a sender like GitHub that adds a SHA-1 `X-Hub-Signature` alongside it still verifies. A `sha1=` value is never accepted. If a signature header is present it must be valid; the server does not fall back to the bearer check.
- `bearer` uses `Authorization: Bearer <secret>`
- `hmac_sha256` uses `X-Paperclip-Signature` plus `X-Paperclip-Timestamp`, signing the timestamp, a dot, and the exact body
- `github_hmac` uses `X-Hub-Signature-256`, falling back to `X-Paperclip-Signature`, over the exact body with no timestamp
- `fireflies_hmac` uses `X-Hub-Signature` over the exact body
- `none` does not require a signature

For timestamped HMAC validation, the server enforces the replay window from the trigger.

For `app_webhook` triggers, the validated JSON payload is appended to the execution issue's description inside a fenced data block, labelled as external data the agent must not treat as instructions. The block is capped at 16,384 characters; the full payload is always stored on the routine run. A signed `app_webhook` delivery without an idempotency key is deduplicated by a digest of the trigger and the exact body, so an identical signed retry does not start a second run.

Paperclip copies that JSON as it arrives. There's no field allowlist and no scrubber: the full payload lands in routine history, which everyone in the company can read, and up to 16,384 characters of it land in the execution task. Only send data you're happy for everyone in the company to see, and strip secrets or personal data at the source. Authenticating the request, or attaching a verified caller, doesn't make the payload private.

`fireflies_hmac` triggers keep their provider-specific handling: only authenticated meeting metadata (`event`, `meeting_id`, `timestamp`, and an optional `client_reference_id`) becomes run input, runs are deduplicated per meeting, and events other than `meeting.summarized` are acknowledged with `{ "status": "ignored", "routineStarted": false, "linkedIssueId": null }` without creating a run.

For deduplication the server reads an idempotency key from the `Idempotency-Key` header, falling back to `X-GitHub-Delivery`. Sending the same key on a retry prevents a duplicate run — and, during setup, prevents a retried test delivery from starting the routine once the trigger is enabled. Keys are matched per trigger unless you opt into [routine-wide receipts](#routine-wide-execution-receipts).

If the trigger is still [setup-pending](#webhook-setup-and-test-deliveries), the endpoint validates the delivery and records it as a test receipt, but does not create a run.

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -X POST "http://localhost:3100/api/routine-triggers/public/<public-id>/fire" \
  -H "Authorization: Bearer <webhook-secret>" \
  -H "Content-Type: application/json" \
  -d '{
    "payload": {
      "source": "stripe",
      "event": "invoice.paid"
    }
  }'
```

<!-- tab: JavaScript -->

```javascript
const res = await fetch("/api/routine-triggers/public/<public-id>/fire", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${webhookSecret}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    payload: {
      source: "stripe",
      event: "invoice.paid",
    },
  }),
});

const run = await res.json();
```

<!-- tab: Python -->

```python
import requests

response = requests.post(
    "http://localhost:3100/api/routine-triggers/public/<public-id>/fire",
    headers={
        "Authorization": f"Bearer {webhook_secret}",
        "Content-Type": "application/json",
    },
    json={
        "payload": {
            "source": "stripe",
            "event": "invoice.paid",
        }
    },
)

run = response.json()
```

<!-- /tabs -->

### Verified creation provenance

Sometimes one Paperclip run calls another routine's webhook, for example a build agent that hands off to a follow-up routine. You can tell the receiving routine which run made the call, so the new task keeps a trustworthy record of the automation that created it.

Add the optional `X-Paperclip-Source-Run-Token` header with the calling run's current Paperclip run JWT. On local adapters that's usually the `PAPERCLIP_API_KEY` Paperclip injects into the run. Board API keys and long-lived agent API keys don't qualify. If your agent only has a different kind of credential, call [Manual Run](#manual-run) instead. The trigger still needs its own authentication, so the header goes alongside the normal signing headers, never instead of them:

```bash
curl -X POST "$WEBHOOK_URL" \
  -H "Authorization: Bearer $WEBHOOK_SECRET" \
  -H "X-Paperclip-Source-Run-Token: $PAPERCLIP_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"event": "build.failed", "build_id": "123"}'
```

Paperclip checks the token after the trigger's own authentication. It has to be a valid run JWT for the routine's company on this instance, and the run it names must still be running, not cancelled, with an agent that isn't terminated or pending approval. Anything else returns `401` and creates no run. Leave the header out and the call works as before, with no caller recorded.

A verified caller is stored as `createdByRunId` on the routine run, separate from `triggerPayload`. Fields in the JSON body, such as a `createdByRunId` you put there yourself, stay ordinary payload data and prove nothing. The header records where the work came from. It gives the caller no extra permissions in the receiving routine.

Agents don't need the header when they call [Manual Run](#manual-run) with their own run credentials: Paperclip records the validated caller run on those calls automatically.

### Routine-wide execution receipts

By default an `Idempotency-Key` is remembered per trigger. If the same event can reach one routine through more than one webhook trigger, add `X-Paperclip-Idempotency-Scope: routine` with a stable `Idempotency-Key`. A repeat of that key on any webhook trigger of the routine then returns the original run instead of starting a new one. That still holds after you delete the trigger that took the first delivery.

| `X-Paperclip-Idempotency-Scope` | What the key is matched against |
|---|---|
| `trigger` (default) | Earlier deliveries to this trigger only. |
| `routine` | Earlier webhook deliveries to any trigger on this routine. |

A few rules:

- Send the same key and the same scope on every retry of one event. Give a different event a different key.
- Any other value returns `400` with `X-Paperclip-Idempotency-Scope must be trigger or routine`.
- `hmac_sha256` triggers keep their trigger-scoped replay protection. Asking for `routine` scope there returns `400` with `Timestamped HMAC replay protection uses trigger-scoped receipts`.
- The scope only affects deduplication. Concurrency policy, pausing, and the other routine controls still apply.

Setup-pending triggers still create no runs, and their test receipts stay with the trigger you're setting up.

---

## List Runs

```http
GET /api/routines/{routineId}/runs?limit=50
```

Returns the most recent routine run history. The limit defaults to 50 and is capped at 200.

Each run includes:

- `status`
- `source`
- `triggerId`
- `triggerPayload`
- `linkedIssueId`
- `coalescedIntoRunId`
- `failureReason`
- `completedAt`

Use this endpoint when you want to see whether a routine created a new issue, coalesced into an existing execution, or failed before creating work.

---

## Routine Run Statuses

Routine runs use these statuses:

| Status | Meaning |
|---|---|
| `received` | The run was accepted and is being processed. |
| `coalesced` | A live execution already existed, so this run linked to it. |
| `skipped` | The run did not create work. Either a live execution already existed and the concurrency policy chose to skip, or the routine's project was paused at tick time, or the activity gate found nothing new, or the instance is running in a worktree that is not cleared to execute this routine. Read `failureReason` to tell them apart — see the table below. |
| `issue_created` | A new execution issue was created. |
| `completed` | The execution issue later moved to `done`. |
| `failed` | The execution issue failed, was cancelled, or the dispatch failed. |

### Why a run was skipped

A suppressed automatic firing records a `failureReason` you can read back from this endpoint, and the trigger's last result shows the matching value:

| `failureReason` | Trigger last result | Meaning |
|---|---|---|
| `no_external_activity` | `skipped_no_activity` | The activity gate found nothing new since the routine's last dispatched run. |
| `paused` | `Skipped because the project is paused` | The routine's project was paused at tick time. |
| `worktree_execution_cutoff` | `skipped_worktree_execution_cutoff` | The server is running inside a development worktree (`PAPERCLIP_IN_WORKTREE`) where automatic run execution is not armed for this routine — either the worktree isn't armed at all, or the routine was created before the worktree's activation cutoff. This applies to scheduled ticks and webhook firings alike. |

A run skipped by the concurrency policy carries no `failureReason` — it records the live execution issue in `linkedIssueId` instead.

The list view also shows the current active issue for a routine when one exists.

In the UI, **History** on the routine page lists the execution issues the routine created, newest first, 20 at a time — the same tasks you get from `GET /api/companies/{companyId}/issues?originKind=routine_execution&originId={routineId}`. Runs that never created an issue, such as skipped ticks, appear in this endpoint. The page just counts, among the routine's 25 most recent runs, those that were folded into a task that was still in progress.

---

## Routine Revisions

A routine's saved versions are numbered revisions. These endpoints use the same access rules as [Update Routine](#update-routine): board users in the company, and agents on routines they run or that the person they act for is responsible for (see [Agent Access Rules](#agent-access-rules)). A routine in another company returns `404`.

### List revisions

```http
GET /api/routines/{routineId}/revisions
```

Returns the routine's 100 most recent revisions, newest first.

### Compare a revision with an earlier one

```http
GET /api/routines/{routineId}/revisions/{revisionId}/diff
```

Returns one revision next to the revision it changed, which is what the routine edit cards in a task's thread use. Without a query parameter, the base is the revision just before `{revisionId}`. Pass `?baseRevisionId={id}` to compare against a specific revision of the same routine, or `?baseRevisionId=none` to get no base.

The response has:

- `routine` — `id`, `companyId`, `title`, `status`, `latestRevisionId`, `latestRevisionNumber`, and `canRestore`, whether you may restore a revision of this routine.
- `baseRevision` — the earlier revision, or `null` for a routine's first revision or with `baseRevisionId=none`.
- `targetRevision` — the revision you asked for.
- `lookups` — display names for the agents, projects, and secrets either revision refers to, as `agents`, `projects`, and `secrets` maps from ID to name. Secret values are never included.

Plain environment values in both revisions come back as a `sha256:` hash of the value instead of the value itself, so you can tell that a value changed without seeing it.

Errors: `404` with `Routine revision not found` or `Base routine revision not found` when a revision isn't part of this routine, and `400` with `Invalid baseRevisionId` when `baseRevisionId` isn't a revision ID or `none`.

### Restore a revision

```http
POST /api/routines/{routineId}/revisions/{revisionId}/restore
```

Saves the chosen revision's settings as a new revision. The response has `routine`, the new `revision`, `restoredFromRevisionId`, `restoredFromRevisionNumber`, and `secretMaterials`, the new URL and secret for each webhook trigger the restore recreated.

Board users need `tasks:assign`. An agent needs the same as for the other changes in [Agent Access Rules](#agent-access-rules), and can only restore a revision in which it runs the routine itself; otherwise it gets `403` (`Agents can only restore routine revisions assigned to themselves`).

To restore only if nobody has changed the routine since you looked, send the revision you expect to be the latest:

```json
{ "expectedLatestRevisionId": "<revision-id>" }
```

If the routine's latest revision is a different one, the restore is refused with `409` (`Routine has been updated since this edit. Refresh to review the latest revision before restoring.`). Restoring the revision that is already the latest returns `409` (`Selected revision is already the latest revision`).

---

## Description Annotations

Want to leave a note on one passage of a routine's description, the way you'd comment in the margin of a shared doc? Annotation threads let you do that. Each thread is anchored to a piece of the description text, holds one or more comments, and can be resolved when the conversation is done.

These routes use the same access check as [Update Routine](#update-routine). Agents can call them on routines they run, or routines the person their run acts for is responsible for. Any other agent gets `403` (`Agents can only manage routines assigned to themselves, or routines the person they work for is responsible for`). An unknown routine, or one outside your company, returns `404` (`Routine not found`).

| Method | Route | What it does |
|---|---|---|
| `GET` | `/api/routines/{routineId}/description/annotations` | List threads |
| `GET` | `/api/routines/{routineId}/description/annotations/{threadId}` | Get one thread with its comments |
| `POST` | `/api/routines/{routineId}/description/annotations` | Create a thread |
| `POST` | `/api/routines/{routineId}/description/annotations/{threadId}/comments` | Add a comment |
| `PATCH` | `/api/routines/{routineId}/description/annotations/{threadId}` | Resolve or reopen a thread |
| `PUT` | `/api/routines/{routineId}/description/annotations/{threadId}/comments/{commentId}/reactions/{reaction}` | Add your reaction to a comment |
| `DELETE` | `/api/routines/{routineId}/description/annotations/{threadId}/comments/{commentId}/reactions/{reaction}` | Remove your reaction |

### List and get threads

The list returns threads with the most recently updated first. Query parameters:

- `status` — `open`, `resolved`, or `all`. Any other value, or none, means `open`.
- `includeComments` — `true` or `1` embeds each thread's comments.

Listing returns `404` (`Document not found`) when the routine has no description document. Getting a thread that isn't on this routine's description returns `404` (`Annotation thread not found`).

### Create a thread

Send the anchor and the first comment in one request:

| Field | Type | Notes |
|---|---|---|
| `baseRevisionId` | uuid, required | The description revision you anchored against. |
| `baseRevisionNumber` | integer, required | Its revision number. |
| `selector` | object, required | `quote` (`exact`, optional `prefix` and `suffix`) and `position` (`normalizedStart`, `normalizedEnd`, `markdownStart`, `markdownEnd`). Each end must be greater than its start. |
| `body` | string, required | The first comment, 1–20,000 characters. |

If the revision isn't the description's latest, you get `409` (`Annotation anchor requires the current document revision`) with `currentRevisionId` and `currentRevisionNumber`, so you can re-anchor and retry. If the selector doesn't match the current text, you get `422` (`Annotation anchor does not match the current document revision`). A new thread comes back `201` with `status: "open"` and its first comment in `comments`, and the routine's activity records `routine.document_annotation_thread_created`.

### Add a comment

Send `body` (1–20,000 characters). The new comment comes back `201`, and the activity records `routine.document_annotation_comment_added`. An unknown thread returns `404` (`Annotation thread not found`).

### Resolve or reopen a thread

Send `status`: `resolved` or `open`. Resolving an open thread records who resolved it and when; reopening a resolved thread clears that. Sending the status the thread already has leaves it unchanged. The response is the thread, and the activity records `routine.document_annotation_thread_resolved` or `routine.document_annotation_thread_reopened`.

### When the description changes

When [Update Routine](#update-routine) or a revision restore puts the description on a new revision, Paperclip moves each open thread to that revision and looks for its passage in the new text. The thread's `anchorState` and `anchorConfidence` say how well the passage was found, and the routine's activity records `routine.document_annotation_remapped` once for each thread it moved. Resolved threads stay on the revision they were anchored to.

### React to a comment

No request body is needed. `{reaction}` is one of `done`, `check`, `thumbs_up`, or `question`; anything else returns `400` (`Invalid reaction`). An unknown thread or comment returns `404` (`Annotation thread not found` or `Annotation comment not found`). The response is the comment with its `reactions`: one entry per reaction in use, each with `reaction`, `count`, `reactedByMe`, and `actors`. When your call changes something, the activity records `routine.document_annotation_comment_reaction_added` or `routine.document_annotation_comment_reaction_removed`.

---

## Agent Access Rules

Standard-trust agents can read routines in their company, apart from [private routines](#private-routines) and routines in private projects that they can't see; a low-trust agent sees only routines assigned to it in its allowed projects. They can create routines assigned to themselves, and manage routines assigned to themselves or routines the person their run acts for is responsible for. An agent acts for a person when that person directed its run: it's their own chat or a task they made, or their message woke it. Managing any other routine gets `403` (`Agents can only manage routines assigned to themselves, or routines the person they work for is responsible for`), unless it's a direct report's (see below) or the routine's owner team includes both the agent and the people its run acts for.

| Operation | Agent | Board |
|---|---:|---:|
| List routines | ✅ | ✅ |
| Get routine details | ✅ | ✅ |
| Create routine | ✅ own, or a direct report's | ✅ |
| Update routine | ✅ own, its person's, or a direct report's | ✅ |
| Add trigger | ✅ own, its person's, or a direct report's | ✅ |
| Update trigger | ✅ own, its person's, or a direct report's | ✅ |
| Delete trigger | ✅ own, its person's, or a direct report's | ✅ |
| Rotate trigger secret | ✅ own, its person's, or a direct report's | ✅ |
| Restore revision | ✅ own, or its person's | ✅ |
| Manual run | ✅ own, its person's, or a direct report's | ✅ |
| Fire public trigger | ✅ if the HTTP signature matches | ✅ |
| Change privacy or access members | ❌ | ✅ see [Who can change privacy](#who-can-change-privacy) |

**A direct report's routines.** An agent can also create a routine for, and manage the routines of, an agent that reports directly to it (an agent that isn't terminated, whose `reportsTo` is the calling agent). This needs a standard-trust agent whose run a person directed, and that person must be an active company owner or admin, or have `tasks:assign`. With that, the agent can also turn the routine on, change its schedule, change its triggers, start a run, and hand the routine to itself or to another of its direct reports. Without a directing person who may assign, a standard-trust agent gets `403` (`Agents can only manage routines assigned to themselves`) when it creates one.

Changing who runs a routine (taking it over or handing it on) always needs the person the agent acts for to have `tasks:assign`, as it would for a person. On a routine the agent doesn't run, so do turning it on, changing its schedule, adding, changing, or deleting a trigger, restoring a revision, and starting a run. Otherwise the agent gets `403` (`Agents can change who runs a routine, turn it on or change its schedule only on routines they run, unless the person they act for may assign tasks`). An agent can only restore a revision in which it runs the routine itself; any other gets `403` (`Agents can only restore routine revisions assigned to themselves`). An agent's change, other than only moving the routine to another folder, is saved as a new routine revision. When the agent acts for the routine's responsible person, the `routine.updated` activity entry records that person as `onBehalfOfUserId`.

A manual run counts as the agent's own only when the agent runs the routine and doesn't pass a different `assigneeAgentId`. For the `403` an agent gets when it sends `env`, or hands a routine with environment variables to a different agent, see [Who can set `env`](#who-can-set-env).

Board operators need `tasks:assign` permission for actions that assign work to agents other than themselves.

---

## Practical Notes

- A routine can have multiple triggers.
- Schedule triggers compute `nextRunAt` automatically.
- Webhook triggers mint a company secret behind the scenes.
- The public webhook URL does not change when you rotate the secret.
- If a routine is archived, it will not fire again.
- If the routine's project is paused, scheduled ticks are suppressed: the firing is recorded as a `skipped` run and the schedule advances to the next tick, but no execution issue is created and the missed tick is **not** backfilled when the project resumes.
- If a run finds an active live execution issue and the concurrency policy is not `always_enqueue`, the run is linked or skipped instead of creating new work.
- If the routine uses `activityGatePolicy: "require_external_activity"` and nothing external happened since its last dispatched run, the scheduled tick is recorded as a `skipped` run and is not backfilled later.

If you are wiring this from code, the common path is:

1. create the routine
2. attach a schedule or webhook trigger
3. inspect the created webhook material if needed
4. list runs to confirm the routine is firing as expected

