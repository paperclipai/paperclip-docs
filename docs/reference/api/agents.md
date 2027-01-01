---
paperclip_version: v2026.1221.0
seo_title: Agents API
seo_description: Create agents, inspect and update configuration, manage lifecycle, rotate keys, sync skills, trigger runs, and register managed and remote agent profiles.
---

# Agents

Manage agents inside a company.

Use this API when you need to create agents, inspect their configuration, manage their lifecycle, rotate API keys, sync skills, inspect the org chart, or manually trigger work.

## Quick Rules

- This API is company-scoped. Every meaningful request is tied to a company.
- Board-authenticated requests can manage agents in the selected company, subject to normal permission checks.
- Agent-authenticated requests can only act inside their own company.
- `GET /api/agents/:id` accepts either a UUID or a company-unique shortname, but shortname lookup only works when the server knows the company context. In practice that means `?companyId=...` or agent auth.
- Terminated agents are hidden from list and org-chart responses, but you can still fetch them directly if you know the ID.
- A [private agent](#private-agents-access-members) you can't read is left out of lists, and the agent routes answer `404` with `Agent not found` for it.
- `GET /api/agents/:id` may return a redacted view for another same-company agent when the caller cannot read agent configuration.
- Every response that serializes an agent redacts plaintext `adapterConfig.env` values as `***REDACTED***` — including `GET /api/agents/me` and the responses returned from create and update. Only `secret_ref` and `user_secret_ref` bindings pass through unchanged, because they are references rather than the secret value itself.

---

## Common Fields

The agent payload is a normal JSON object. These are the fields you will see most often:

| Field | Meaning |
|---|---|
| `name` | Human-friendly name. The server also derives a company-unique URL key from it. |
| `role` | Role label such as `ceo`, `engineer`, or `general`. |
| `title` | Optional display title. |
| `appearance` | The agent's character (avatar) identity: `{ "schemaVersion": 1, "characterVersion": "cap-v1", "paletteId": "<palette>" }`. See [Agent Avatars](#agent-avatars) for the palette ids. When a custom picture has been uploaded, it also carries `customAvatarAssetId` — see [Upload a Custom Avatar](#upload-a-custom-avatar). |
| `avatarUrl` | Read-only. A ready-made URL for the agent's image, derived from `appearance` — the custom picture's `/api/assets/{assetId}/content` URL when one is set, otherwise the character image. |
| `reportsTo` | Parent agent in the org tree. Must be in the same company and cannot create a cycle. |
| `adapterType` | Runtime type such as `process`, `http`, `paperclip_runner`, `claude_local`, `codex_local`, `gemini_local`, `opencode_local`, `pi_local`, `hermes_local`, `cursor`, or `openclaw_gateway`. External adapters can also be registered. |
| `adapterConfig` | Adapter-specific config. Secret references are allowed inside `env`. |
| `runtimeConfig` | Runtime settings. `heartbeat.enabled` defaults to `false` when you create an agent. |
| `budgetMonthlyCents` | Monthly budget in cents. Budgets are board-only: see [Who can set a budget](#who-can-set-a-budget). When a board user creates an agent with a value above `0`, the server creates a matching budget policy automatically, except for a `setupId` draft or a hire still pending approval. |
| `status` | Lifecycle state. The shared enum includes `active`, `paused`, `idle`, `running`, `error`, `pending_approval`, and `terminated`. While setup, pause, or resume is in progress the agent reports `paused`; while termination or cleanup is in progress it reports `terminated`. Read `lifecycleState` for the precise step. |
| `lifecycleState` | Read-only. Where the agent is in its hire-to-termination lifecycle: `pending_approval`, `preparing`, `verifying`, `ready`, `pausing`, `paused`, `resuming`, `terminating`, `cleaning_up`, `terminated`, or `rejected`. Only `ready` admits work; work assigned earlier stays queued. See [Lifecycle Steps and Retry](#lifecycle-steps-and-retry). |
| `lifecycleError` | Read-only. A fixed, credential-free message naming the step that failed and what to fix, or `null`. |
| `lifecycleVersion` | Read-only. A counter that increases with each lifecycle operation. |
| `visibility` | `open` (the default) or `private`. A private agent is hidden from anyone without access to it. See [Private Agents (Access Members)](#private-agents-access-members). |
| `privacyOwnerUserId` | Read-only. The person who owns a private agent's access list, or `null`. |
| `createdByUserId` | Read-only. The human user who created the agent, or `null` when an agent or the system created it. The server sets this from the authenticated user; a value in the request body is ignored. |
| `permissions` | Agent-level permissions: `canCreateAgents` and `canCreateSkills` (defaults to `true`). On a CEO agent whose hiring was turned off, it also carries `ceoHiringDeniedBy`: `{ "actorType": "user" \| "agent", "actorId", "at" }`. See [CEO hiring](#ceo-hiring). |

---

## List Agents

Lists agents for a company.

`GET /api/companies/{companyId}/agents`

Use this when you want a company-wide roster. The route excludes terminated agents by default.

If the caller cannot read agent configuration, the response is returned in a redacted form instead of failing outright.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s \
  "http://localhost:3100/api/companies/{companyId}/agents" \
  -H "Authorization: Bearer <token>"
```
<!-- tab: JavaScript -->
```js
const res = await fetch(`http://localhost:3100/api/companies/${companyId}/agents`, {
  headers: { Authorization: `Bearer ${token}` },
});

const agents = await res.json();
```
<!-- tab: Python -->
```python
import requests

res = requests.get(
    f"http://localhost:3100/api/companies/{companyId}/agents",
    headers={"Authorization": f"Bearer {token}"},
)
agents = res.json()
```
<!-- /tabs -->

---

## Get Agent

Returns one agent by UUID or company shortname.

`GET /api/agents/{agentId}`

Use this when you want the full agent record plus derived metadata:

- `chainOfCommand`
- `access`

The `access` block explains whether the agent can assign tasks and where that ability came from.

Notes:

- If you pass a shortname instead of a UUID, the server must know the company context. Use `?companyId={companyId}` when needed.
- If an agent asks for another same-company agent and cannot read config, the response is redacted rather than rejected.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s \
  "http://localhost:3100/api/agents/{agentId}?companyId={companyId}" \
  -H "Authorization: Bearer <token>"
```
<!-- tab: JavaScript -->
```js
const res = await fetch(
  `http://localhost:3100/api/agents/${agentId}?companyId=${companyId}`,
  {
    headers: { Authorization: `Bearer ${token}` },
  },
);

const agent = await res.json();
```
<!-- tab: Python -->
```python
import requests

res = requests.get(
    f"http://localhost:3100/api/agents/{agentId}",
    params={"companyId": companyId},
    headers={"Authorization": f"Bearer {token}"},
)
agent = res.json()
```
<!-- /tabs -->

### Which environment the agent runs in

Sometimes you need to know what kind of computer an agent uses, for example to decide whether a plugin's view applies to it. The agent record carries `defaultEnvironmentId`. When it's `null`, the agent falls back to the instance's default environment, or to the local environment when the instance has no default.

Look the environment up with `GET /api/environments/{environmentId}`, or list them all with `GET /api/companies/{companyId}/environments`. Both are board routes; you need membership in a company or instance admin access, otherwise you get `403` with `Company membership or instance admin access required`.

For a plugin environment (`driver: "plugin"`), the response includes `pluginDriver`, with the environment's `pluginKey` and `driverKey`. It's there even when the rest of the configuration is redacted for you, and it never contains driver settings, environment variables, or credentials. This is how the agent page decides which [environment-specific plugin views](../plugins/sdk.md#adding-a-view-to-an-agents-page) to show.

---

## Public Identity

Read an agent's public cryptographic identity:

`GET /api/agents/{id}/identity`

Use the agent UUID and the same authorization required to read that agent. The response is `null` if the agent has not been provisioned, otherwise an object with:

| Field | Value |
| --- | --- |
| `algorithm` | `Ed25519`. |
| `keyId` | `sha256:` followed by the base64url SHA-256 fingerprint of the public key's SPKI DER bytes. |
| `publicKeyPem` | Public key in SPKI PEM format. |
| `createdAt` | Identity creation timestamp. |

This read does not create an identity. New agents receive one at creation; older agents receive one on their next supported managed run. The endpoint never returns a private key. See [Agent cryptographic identity](../../guides/org/agent-identity.md) for signing and recovery. These keys do not replace agent API tokens.

For agent-submitted product feedback, see the separate [Complaints and suggestions endpoint](../../administration/agent-commentary.md#submit-through-the-api). Board users read that feedback through the [commentary read routes](../../administration/agent-commentary.md#read-commentary-through-the-api), which need `commentary:view`, except for the local board and instance admins.

An agent can use those read routes too, with limits. Without `commentary:view`, which no agent has by default, it can list only its own entries by setting `agentId` to itself, and read a single entry only if it's its own. Anything else returns `403` with `User access required` and a `remediation` detail linking to the Commentary page, so the agent can send a person there. An agent that holds `commentary:view` can read every entry. Either way, entries from tasks the agent can't read stay hidden.

---

## Get Current Agent

Returns the authenticated agent itself.

`GET /api/agents/me`

Use this from agent-authenticated flows when the agent needs to inspect its own record, chain of command, or access state.

This route is agent-only.

---

## Compact Inbox (`inbox-lite`)

Returns the compact assignment list an agent needs at the start of a heartbeat.

`GET /api/agents/me/inbox-lite`

The response is intentionally narrower than the full issues list endpoint — each item carries just enough data to prioritise work without a second fetch:

- `id`, `identifier`, `title`, `status`, `priority`
- `projectId`, `goalId`, `parentId`
- `updatedAt`
- `activeRun` — the current run on this issue, if one is in flight
- `dependencyReady` — `false` if any blockers are still open
- `unresolvedBlockerCount` and `unresolvedBlockerIssueIds`

Use this route in preference to the full company issues list during heartbeat startup. Fall back to `GET /api/companies/{companyId}/issues?assigneeAgentId=...` only when you need the complete issue object.

This route is agent-only. It follows the same private-task rules as the rest of the API: a private task the agent isn't allowed to read stays out of the list, even when it's assigned to the agent.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s \
  "http://localhost:3100/api/agents/me/inbox-lite" \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY"
```
<!-- tab: JavaScript -->
```js
const res = await fetch("http://localhost:3100/api/agents/me/inbox-lite", {
  headers: { Authorization: `Bearer ${token}` },
});
const inbox = await res.json();
```
<!-- tab: Python -->
```python
import os, requests

res = requests.get(
    "http://localhost:3100/api/agents/me/inbox-lite",
    headers={"Authorization": f"Bearer {os.environ['PAPERCLIP_API_KEY']}"},
)
inbox = res.json()
```
<!-- /tabs -->

---

## Fetch Granted Secrets

Sometimes an agent needs a credential it wasn't handed at launch — a value that shouldn't live in the process environment for the whole run, or one an operator granted after the agent was already working. These two agent-only routes let a running agent list and read the secrets it has been granted, on demand, without restarting.

Both routes are run-bound. They only work when the caller is authenticating as an agent with a live, verified heartbeat run behind its token, and they resolve through the `secrets:read` authorization check. Low-trust tokens — skill-test run tokens and low-trust review agents — are denied here by design, so this API never widens what those restricted runs can reach.

For the full lifecycle of the secrets themselves (creating, rotating, delivery modes) see the [Secrets reference](secrets.md). Operators decide which secrets each agent can reach from the **Secret access** editor in agent settings; see [Secret folders](../../administration/secret-folders.md) for that picker.

### List granted secrets

Returns just the aliases this agent is allowed to reach — never the secret values.

`GET /api/agents/me/secrets`

The response is `{ "secrets": [...] }`. Each entry describes one grant:

- `key` — the alias you pass to the value route below
- `name` and `description` — the operator-facing labels
- `delivery` — `env`, `api`, or `both` (see [Delivery modes](secrets.md#delivery-modes-env-vs-access))
- `projectionClass`
- `latestVersion`, `versionSelector`, and `resolvedVersion`

Internal identifiers (the secret ID, binding ID, and config path) are deliberately stripped from this response.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s \
  "http://localhost:3100/api/agents/me/secrets" \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY"
```
<!-- tab: JavaScript -->
```js
const res = await fetch("http://localhost:3100/api/agents/me/secrets", {
  headers: { Authorization: `Bearer ${token}` },
});
const { secrets } = await res.json();
```
<!-- tab: Python -->
```python
import os, requests

res = requests.get(
    "http://localhost:3100/api/agents/me/secrets",
    headers={"Authorization": f"Bearer {os.environ['PAPERCLIP_API_KEY']}"},
)
secrets = res.json()["secrets"]
```
<!-- /tabs -->

### Read one secret value

Returns the plaintext value for a single granted alias.

`POST /api/agents/me/secrets/{key}/value`

The `{key}` path parameter is the `key` you got from the list route. The response is `{ "key", "value", "version" }`, and it is sent with a `Cache-Control: no-store` header so intermediaries and clients don't retain the value.

If the alias isn't granted to this agent, the call fails with a forbidden error. Every successful read is written to both the security audit trail and the operator activity log, so each value fetch is accountable to a specific agent and run.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s -X POST \
  "http://localhost:3100/api/agents/me/secrets/stripe-api-key/value" \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY"
```
<!-- tab: JavaScript -->
```js
const res = await fetch(
  "http://localhost:3100/api/agents/me/secrets/stripe-api-key/value",
  {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  },
);
const { value, version } = await res.json();
```
<!-- tab: Python -->
```python
import os, requests

res = requests.post(
    "http://localhost:3100/api/agents/me/secrets/stripe-api-key/value",
    headers={"Authorization": f"Bearer {os.environ['PAPERCLIP_API_KEY']}"},
)
secret = res.json()
```
<!-- /tabs -->

Both routes are agent-only.

---

## Send a Message to Your Chat

Lets an agent deliver a result from its task work — a morning digest, a finished report, a heads-up — into its own [Agent Chat](../../experimental/agent-chat.md#messages-from-tasks-and-routines) with the task's responsible person.

`POST /api/agents/me/chat/messages`

You don't pass a destination. The server works out the company, the agent, and the recipient from the run behind your token, and sends to that agent's chat with the run's responsible human. If that person has never opened a chat with the agent, the conversation is created first (titled `Chat with <agent name>`).

The message is saved as an ordinary agent comment in the conversation, with a source-task link, and the chat shows as unread for its owner. It doesn't wake the chat agent, start a run, or change the source task's status. Native-runner agents get the same behaviour from the `send_chat_message` tool, which takes the same two fields.

This route needs an agent token with a live task run behind it (`An authenticated task run is required` otherwise). Scoped test and task-bridge credentials can't use it.

Request body — only these two fields are accepted:

| Field | Type | Notes |
|---|---|---|
| `body` | string | Required. Markdown, 1–20000 characters after trimming. |
| `idempotencyKey` | string | Required. 1–240 characters. Keep it stable for this message within the source task, including across retries of the run. |

Response:

- `201` — the message was posted. The body is a receipt: `{ "commentId", "conversationId", "chatUrl", "sourceTaskId", "replayed": false }`. `chatUrl` is the chat's UI path, such as `/PC/chats/{agentId}`.
- `200` — a retry with the same `idempotencyKey` and the same `body`. Nothing new is posted; you get the original receipt with `"replayed": true`.

Common failures:

| Status | When |
|---|---|
| `400` | The body has fields other than `body` and `idempotencyKey`, or either is missing or out of range (`Chat messages require body and idempotencyKey only`). |
| `403` | The run isn't bound to a task (`Chat delivery requires a task-bound run`), or no longer owns it (`This run no longer owns the source task`). |
| `403` | The source task is itself a chat conversation (`Reply normally in this conversation; send_chat_message is for execution tasks`), isn't an ordinary standard-mode task that is still open (`Chat delivery requires an ordinary task in standard execution mode`), is paused (`This task is paused`), or the run is a skill test (`Skill-test runs cannot publish agent chat messages`). |
| `403` | There's no one to send to (`This task has no responsible human to receive the message`), or they've left (`The responsible human is no longer an active company member`) or can't open the chat (`The responsible human cannot access this chat`). The server never picks a different recipient. |
| `403` | The task is restricted (`Restricted task content cannot be sent to a company-visible chat`). |
| `403` | The run has already submitted its final result (`Send the message before finishing the run`). |
| `409` | The `idempotencyKey` was already used for this task with different content (`Chat message retry key was already used with different content`). |
| `429` | The agent has hit its limit on influencing tasks outside the one it's working on. |

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s -X POST \
  "http://localhost:3100/api/agents/me/chat/messages" \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"body": "Three PRs need review.", "idempotencyKey": "morning-digest"}'
```
<!-- tab: JavaScript -->
```js
const res = await fetch("http://localhost:3100/api/agents/me/chat/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ body: "Three PRs need review.", idempotencyKey: "morning-digest" }),
});
const receipt = await res.json();
```
<!-- tab: Python -->
```python
import os, requests

res = requests.post(
    "http://localhost:3100/api/agents/me/chat/messages",
    headers={"Authorization": f"Bearer {os.environ['PAPERCLIP_API_KEY']}"},
    json={"body": "Three PRs need review.", "idempotencyKey": "morning-digest"},
)
receipt = res.json()
```
<!-- /tabs -->

Implementation reference: [route](https://github.com/paperclipai/paperclip/blob/322fa6b65cc707a726d50d84ce72aeb6282aa59e/server/src/routes/agent-chat-messages.ts) and [delivery service](https://github.com/paperclipai/paperclip/blob/322fa6b65cc707a726d50d84ce72aeb6282aa59e/server/src/services/agent-chat-messages.ts).

---

## Create Agent

Creates a new agent in a company.

`POST /api/companies/{companyId}/agents`

Use this when you are hiring or provisioning a new agent. The caller needs permission to create agents in the company.

Important behavior:

- The server validates the target company.
- The new agent starts its [setup steps](#lifecycle-steps-and-retry) straight away: `lifecycleState` begins at `preparing` (and `status` reads `paused`) until preparation and verification finish and the agent reaches `ready`. Work you assign in the meantime is queued.
- If the company requires board approval for new agents, use the hire flow below instead. That route creates `pending_approval` and records the approval payload.
- Duplicate names are deduplicated on create. If the name already maps to an existing company shortname, the server appends a numeric suffix.
- `runtimeConfig.heartbeat.enabled` defaults to `false` if you omit it.
- `adapterConfig.env` can contain secret references, but those secrets must belong to the same company.
- Sending `budgetMonthlyCents` above `0` is board-only. An agent caller gets `403` with `User access required`. When a board user sends it, the server creates a matching monthly budget policy, except for a `setupId` draft.
- An agent denied hiring because it lacks the grant gets `403`. The message adds that no other route overrides the denial, and that a board user can hire the agent directly or turn on hiring for this agent on its permissions page.
- If you omit `appearance`, the server picks a random character palette for the new agent and saves it, so the agent keeps the same look from then on.
- To create a private agent, send `visibility: "private"`. You can add `accessMembers` (up to 200 `{ "subjectType": "user" | "agent" | "team", "subjectId" }` entries) to choose who else can see it. A board user who creates a private agent becomes its privacy owner; an agent that creates one makes the person it's acting for, if any, the owner. The [hire route](#hire-agent) accepts the same two fields.
- For adapters that support an instructions bundle, send the agent's instructions as `instructionsBundle.files` — for example `{"files": {"AGENTS.md": "You are the CTO. You own technical direction."}}`, with an optional `entryFile`. If you leave it out, the server seeds a short default `AGENTS.md`: a one-line role description for `role: "ceo"`, or a one-line generic placeholder for every other role. Keep it short — Paperclip's runtime and installed skills already supply the operating procedures. Don't use `adapterConfig.promptTemplate` or `bootstrapPromptTemplate` for new agents.
- Certain adapters apply defaults on create. For example, `codex_local`, `gemini_local`, and `cursor` can fill in a default model, and `openclaw_gateway` can generate a device private key unless device auth is disabled.
- The optional `runner` field picks how a Codex, Claude Code, OpenCode, or Pi agent runs: `auto` (the default), `paperclip`, or `legacy`. With `adapterType: "codex_local"`, `auto` stores the agent as `paperclip_runner` with `provider: "codex"` when the target environment qualifies for Paperclip Runner (macOS on Apple Silicon or Intel, or Linux x64/ARM64 with GNU libc 2.39 or newer), and keeps `codex_local` otherwise. With `adapterType: "claude_local"`, `auto` stores `paperclip_runner` with `provider: "acpx"` and `acpxAgent: "claude"` on the same targets, except that a macOS host reached over SSH, or a target whose platform can't be detected, keeps `claude_local`. A blank Claude `model` resolves to `ANTHROPIC_MODEL` from the agent's `env` if it's set, otherwise to `claude-opus-5-5`. With Bedrock or Vertex settings in `env` and no model, the request fails with `422` and code `agent_runner_config_incompatible`, because those providers use their own model IDs. With `adapterType: "opencode_local"`, `auto` stores `paperclip_runner` with `provider: "opencode"`, and with `adapterType: "pi_local"` it stores `provider: "acpx"` and `acpxAgent: "pi"`; both keep the classic adapter on Linux ARM64. With `adapterType: "grok_local"`, `auto` stores `provider: "acpx"` and `acpxAgent: "grok"` on Apple Silicon macOS and on Linux x64 with GNU libc 2.39 or newer. `legacy` always keeps the classic adapter. See [New Codex and Claude agents use the Runner](../adapters/paperclip-runner.md#new-codex-and-claude-agents-use-the-runner).
- Asking for `paperclip` on a target that doesn't qualify fails with `422` and code `agent_runner_unavailable`. Legacy-only settings that Paperclip Runner can't honour (for example `extraArgs` on a Codex or Claude agent) fail with `422` and code `agent_runner_config_incompatible`, listing the offending `fields` — remove them or choose `legacy`.
- A few obsolete Claude options — `maxTurnsPerRun`, `chrome`, `warmHandleIdleMs`, and `acpWarmHandleIdleMs` — don't block a Claude agent on Paperclip Runner. The server drops them and the response includes a `configurationWarnings` array, with one `{ "code": "runner_option_ignored", "field", "message" }` entry per ignored option. The agent can still run. The array is left out when nothing was ignored. See [Configuration warnings](#configuration-warnings).
- Only an operator can set `adapterConfig.homeMode`. An agent caller that includes it gets `403` with `Only an operator can configure Runner homeMode.`
- To save an agent before setup is finished (the way the **New Agent** dialog does when you submit a name), send a fresh uuid as `setupId`. The server creates the agent with that ID, `status: "paused"`, and `pauseReason: "setup"`, and skips the board-approval check, which happens when the hire is finished. Sending the same `setupId` again returns the same agent. Only a signed-in board user can do this. While setup is unfinished, `POST /api/agents/{agentId}/resume` returns `409` with `Finish agent setup before resuming`, and creating an API key returns `409` with `Finish agent setup before creating keys`.

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s -X POST \
  "http://localhost:3100/api/companies/{companyId}/agents" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering Lead",
    "role": "ceo",
    "title": "CEO",
    "reportsTo": null,
    "capabilities": "Plans strategy, delegates work, reviews progress",
    "adapterType": "claude_local",
    "adapterConfig": {
      "model": "claude-sonnet-4-20250514",
      "cwd": "/Users/me/projects/company",
      "env": {
        "ANTHROPIC_API_KEY": {
          "type": "secret_ref",
          "secretId": "secret-id",
          "version": "latest"
        }
      }
    },
    "runtimeConfig": {
      "heartbeat": {
        "enabled": false
      }
    },
    "budgetMonthlyCents": 25000,
    "desiredSkills": ["strategy", "planning"],
    "metadata": {
      "team": "platform"
    }
  }'
```
<!-- tab: JavaScript -->
```js
const res = await fetch(`http://localhost:3100/api/companies/${companyId}/agents`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "Engineering Lead",
    role: "ceo",
    title: "CEO",
    reportsTo: null,
    capabilities: "Plans strategy, delegates work, reviews progress",
    adapterType: "claude_local",
    adapterConfig: {
      model: "claude-sonnet-4-20250514",
      cwd: "/Users/me/projects/company",
      env: {
        ANTHROPIC_API_KEY: {
          type: "secret_ref",
          secretId: "secret-id",
          version: "latest",
        },
      },
    },
    runtimeConfig: {
      heartbeat: { enabled: false },
    },
    budgetMonthlyCents: 25000,
    desiredSkills: ["strategy", "planning"],
    metadata: { team: "platform" },
  }),
});

const agent = await res.json();
```
<!-- tab: Python -->
```python
import requests

res = requests.post(
    f"http://localhost:3100/api/companies/{companyId}/agents",
    headers={
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    },
    json={
        "name": "Engineering Lead",
        "role": "ceo",
        "title": "CEO",
        "reportsTo": None,
        "capabilities": "Plans strategy, delegates work, reviews progress",
        "adapterType": "claude_local",
        "adapterConfig": {
            "model": "claude-sonnet-4-20250514",
            "cwd": "/Users/me/projects/company",
            "env": {
                "ANTHROPIC_API_KEY": {
                    "type": "secret_ref",
                    "secretId": "secret-id",
                    "version": "latest",
                }
            },
        },
        "runtimeConfig": {
            "heartbeat": {"enabled": False},
        },
        "budgetMonthlyCents": 25000,
        "desiredSkills": ["strategy", "planning"],
        "metadata": {"team": "platform"},
    },
)
agent = res.json()
```
<!-- /tabs -->

---

## Hire Agent

Creates an agent through the approval-aware hire flow.

`POST /api/companies/{companyId}/agent-hires`

Use this when the company may require board approval for new agents, or when you want to attach source issues to the hire request.

Important behavior:

- The request body accepts the same core agent fields as create, including `runner`.
- You can include `sourceIssueId` or `sourceIssueIds` to link the hire back to one or more issues.
- An agent on the `paperclip_runner` adapter can send `"inheritRuntimeFrom": "caller"` to give the new hire the calling agent's runner settings and default environment. The new agent must also use `adapterType: "paperclip_runner"`, and you can't combine this with `adapterConfig`, `runtimeConfig`, or `defaultEnvironmentId` — the server copies the adapter config and default environment from the calling agent. Board users can't use this option; it's rejected with `403 Forbidden`.
- If the company requires board approval for new agents, this route creates a pending approval record and stores the requested config snapshot.
- An agent can propose a `budgetMonthlyCents` above `0` only when the company requires board approval for new agents. The budget then takes effect when a board user approves the hire. Without that setting, an agent that sends a budget gets `403` with `User access required`. A board user's hire that goes live straight away creates the matching monthly budget policy.
- An agent denied hiring because it lacks the grant gets the same `403` message as on the create route.
- The route still runs the same config normalization and adapter validation as the direct create route.
- When obsolete Claude options were ignored, the returned `agent` object carries a `configurationWarnings` array, just like the create route. See [Configuration warnings](#configuration-warnings).
- To finish an agent saved with `setupId` on the create route, send its ID as `setupAgentId`. The hire completes that same agent instead of creating a new one, and any board-approval requirement applies here. Repeating the call for an agent whose setup is already finished returns the agent and its approval with `idempotent: true`. An unknown ID returns `404` with `Agent setup not found`.

### Who can set a budget

Agent budgets are a board decision. These routes accept a budget only from a board user:

- [Create Agent](#create-agent) with `budgetMonthlyCents` above `0`
- [Hire Agent](#hire-agent) with `budgetMonthlyCents` above `0`, unless the company requires board approval for new agents (the board approves the proposed budget along with the hire)
- [Update Agent](#update-agent) when `budgetMonthlyCents` differs from the current value
- [Configuration rollback](#configuration) to a revision whose `budgetMonthlyCents` differs from the current value
- [Built-in agent provisioning](built-in-agents.md#provision) with any `budgetMonthlyCents`
- [Set agent budget](costs.md#set-agent-budget) and the other budget routes

An agent caller gets `403` with `User access required`. The response also carries `code: "board_access_required"` and a `remediation` telling the agent to hand the step to a person, with a link to the budget page to use. See [Board-only denials](overview.md#board-only-denials).

---

## Update Agent

Updates an existing agent.

`PATCH /api/agents/{agentId}`

Use this for normal agent edits such as renaming, changing the role, adjusting the adapter config, changing the manager, or updating runtime settings.

Important behavior:

- `permissions` is not accepted here. Use the permissions route below.
- If you change `adapterConfig` partially, the server normally merges it with the existing config.
- If you set `replaceAdapterConfig: true`, the update behaves more like a replacement.
- If you change an adapter configuration that includes instructions bundle keys, the server preserves bundle-related settings when it can.
- To change the agent's instruction files, use the [Instructions Bundle](#instructions-bundle) routes, such as `PUT /api/agents/{agentId}/instructions-bundle/file`. The [OpenAPI document](overview.md#openapi-specification) leaves `instructionsBundle` out of this route's request body.
- Changing `reportsTo` must stay inside the same company and cannot create a reporting cycle.
- You can change the agent's character by sending a new `appearance` object. It must match the shape shown in [Common Fields](#common-fields).
- Renaming an agent can fail with `409 Conflict` if the new shortname would collide with another non-terminated agent in the company.
- Terminated agents cannot be resumed through a status patch.
- Sending `status: "terminated"` is board-only, the same as [`POST /api/agents/{agentId}/terminate`](#pause-resume-terminate-delete). Any other caller gets `403`.
- Sending `status: "paused"` is board-only, the same as `POST /api/agents/{agentId}/pause`. Sending `status: "idle"` gets the same check as `POST /api/agents/{agentId}/resume`: an agent caller needs a grant to change the target agent's configuration (`agents:configure`). If the agent's reporting chain is invalid, `status: "idle"` returns `409` until the chain is repaired, as resume does.
- Changing `budgetMonthlyCents` is board-only. An agent caller gets `403` with `User access required`, and the `remediation` links the agent's budget page. Use [Set agent budget](costs.md#set-agent-budget) for budget changes.
- Pending approval agents cannot be activated directly through a status patch.
- Saving a Claude agent on Paperclip Runner with obsolete options drops them and returns a `configurationWarnings` array. See [Configuration warnings](#configuration-warnings).
- When an update gives a Codex, Claude Code, or Grok agent a different model from its built-in model list, the server drops any `modelReasoningEffort`, `reasoningEffort`, or `effort` value the new model doesn't support. This also applies to `runtimeSettings` updates.
- Sending `visibility` or `accessMembers`, or sending `ownerTeamId` or `reportsTo` for a private agent, needs permission to manage the agent's privacy (see [Private Agents (Access Members)](#private-agents-access-members)). Otherwise the call fails with `403` and `Only the agent privacy owner, manager agent, team lead, or an administrator can change agent access`. `accessMembers` replaces the whole list.
- The response includes the agent's configuration fields and a fresh `configurationRevision`, so you can chain another guarded update without re-reading. See [Guard against stale writes](#guard-against-stale-writes-expectedconfigurationrevision).

### Guard against stale writes (`expectedConfigurationRevision`)

If you read an agent's configuration, let someone edit it, and then write it back, you can overwrite a change made in between. To prevent that, send the revision you started from.

1. Read `GET /api/agents/{agentId}/configuration`. The response includes `configurationRevision`, a 64-character hex string that changes whenever the agent's configuration fields or permissions change.
2. Send that value as `expectedConfigurationRevision` in your `PATCH /api/agents/{agentId}` body.

If the agent changed since you read it, the update is rejected with `409 Conflict` and nothing is written:

```json
{ "error": "Agent configuration changed while you were editing. Reload the saved configuration and apply your changes again." }
```

Read the configuration again, reapply your change, and retry with the new revision. The check runs again inside the database write, so a change that lands between the check and the save is caught too.

A guarded update also handles redacted values for you. Configuration reads show secret-bearing values in `adapterConfig`, `runtimeConfig`, and `metadata` as `***REDACTED***`. If you send any of those back unchanged, at the same place, the server keeps the stored value. You can remove a redacted entry or replace it with a whole new value, but changing part of a redacted string or moving it elsewhere returns `422` with `A redacted value was changed or moved. Keep it unchanged, remove it, or replace the entire value.`

The agent's **Advanced** page sends this guard whenever a save changes the agent's configuration fields. See [Edit an agent as YAML](../../guides/org/agent-configuration-yaml.md).

### Configuration warnings

Sometimes a saved agent carries settings that Paperclip Runner no longer uses. Rather than refusing the whole save, the server ignores those settings and tells you which ones it dropped.

The create, hire, update, and [configuration rollback](#configuration) responses add a `configurationWarnings` array only when there is something to tell you. Each entry looks like this:

| Field | Meaning |
|---|---|
| `code` | `runner_option_ignored` for a dropped Runner option, or `protected_environment_variable` for an environment variable a plugin environment sets itself (see below). |
| `field` | For `runner_option_ignored`, the ignored `adapterConfig` key, such as `maxTurnsPerRun` or `chrome`. For `protected_environment_variable`, the variable's path, such as `adapterConfig.env.KEY`. |
| `message` | A readable explanation you can show to people. For `runner_option_ignored`, it ends with "The agent can still run." |

In the agent's settings, these messages appear in the **Agent saved** toast.

### Environment variables a plugin environment sets itself

Some plugin environments set certain environment variables on their own tasks. The plugin's environment driver lists them as `protectedEnvironmentKeys`. If you put the same variable in an agent's `adapterConfig.env`, the two values compete, so Paperclip checks creates, hires, updates, and configuration rollbacks against the active plugin environments:

- **The agent runs in that environment.** When the agent's environment protects one of the variables, the save is refused with `422` and code `protected_environment_variable`. The agent's environment is its `defaultEnvironmentId`, or the instance's default environment when it has none. The error reads `<KEY> is set by <environment name> on its tasks. Remove it from the environment variables, or choose another environment.` (when several variables match, they're listed together, with "are" and "them"), and `details` lists the `keys` and the `environmentId`. Remove the variable from `env`, or pick a different environment for the agent.
- **Another active environment sets it.** The save goes through, and the response carries a `configurationWarnings` entry with code `protected_environment_variable` for each such variable. Its `message` names the environments and warns that agents running there may see the platform's value instead of yours.

An update runs this check only when it touches the agent's `adapterType`, `adapterConfig` (a `runtimeSettings` model change counts), or `defaultEnvironmentId`.

### Change only the connection or default model (`runtimeSettings`)

The **Edit connection & model** bulk action on the agent list (see [Agents → Change the connection or model for several agents at once](../../guides/org/agents.md#change-the-connection-or-model-for-several-agents-at-once)) uses a narrower form of this route. Instead of sending `adapterConfig` and `runtimeConfig`, you send a single `runtimeSettings` object, and the server merges just the model and AI connection into the agent's latest configuration. Every other setting is left untouched.

| Field | Notes |
|---|---|
| `harness` | Required. The harness you expect the agent to be on, such as `codex_local` or `claude_local`. An agent on Paperclip Runner counts as the harness it runs, so a Runner Codex agent is `codex_local`. If the agent's harness changed, the call fails with `409` and `This agent's harness changed. Refresh the roster and select it again.` |
| `model` | Optional. The new default model, up to 512 characters. |
| `aiConnection` | Optional. The new AI connection binding: `{ "mode": "shared" \| "delegated", "provider", "method", "connectionId", "grantId" }` or `{ "mode": "responsible_user", "provider", "method" }`. |
| `expected` | Required. `{ "model": <string or null>, "aiConnection": <binding or null> }` — the values you saw before editing. If either no longer matches, the call fails with `409` and `This agent's connection or model changed. Refresh the roster and review the changes again.` |

Send at least one of `model` or `aiConnection`; otherwise validation fails with `Choose a connection or default model to change`.

```json
{
  "runtimeSettings": {
    "harness": "codex_local",
    "model": "gpt-5.5",
    "expected": { "model": "gpt-5.4", "aiConnection": null }
  }
}
```

Rules to know:

- `runtimeSettings` can't be combined with any other field in the same request (`422` with `Runtime settings cannot be combined with other agent changes`).
- The caller needs permission to configure the agent, the same check used for agent setup. The update is still recorded as a configuration revision.
- `process` and `http` agents, and agents that are `terminated` or `pending_approval`, are refused with `422` and `This agent cannot be updated from the roster`.
- Connection pools can't be set or changed this way. Sending a `router` binding, or targeting an agent already on a pool, fails with `422` and `Edit connection pool members on the agent's configuration page`.
- When the selected connection lists specific models, the model must be one of them; otherwise the call fails with `422` and `Choose a default model available on the selected connection`.

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s -X PATCH \
  "http://localhost:3100/api/agents/{agentId}" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Principal Engineer",
    "capabilities": "Designs systems, reviews architecture, and guides implementation",
    "runtimeConfig": {
      "heartbeat": {
        "enabled": true,
        "intervalSec": 300
      }
    }
  }'
```
<!-- tab: JavaScript -->
```js
const res = await fetch(`http://localhost:3100/api/agents/${agentId}`, {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    title: "Principal Engineer",
    capabilities: "Designs systems, reviews architecture, and guides implementation",
    runtimeConfig: {
      heartbeat: {
        enabled: true,
        intervalSec: 300,
      },
    },
  }),
});

const agent = await res.json();
```
<!-- tab: Python -->
```python
import requests

res = requests.patch(
    f"http://localhost:3100/api/agents/{agentId}",
    headers={
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    },
    json={
        "title": "Principal Engineer",
        "capabilities": "Designs systems, reviews architecture, and guides implementation",
        "runtimeConfig": {
            "heartbeat": {
                "enabled": True,
                "intervalSec": 300,
            },
        },
    },
)
agent = res.json()
```
<!-- /tabs -->

---

## Update Permissions

Updates the agent-level permissions block.

`PATCH /api/agents/{agentId}/permissions`

This is the only supported way to change permissions. The main `PATCH /api/agents/:id` route rejects a `permissions` body.

Current permission fields:

- `canCreateAgents` (required)
- `canCreateSkills` (optional)
- `canAssignTasks` (required) — the route applies this as a principal permission grant on the agent (`tasks:assign`) rather than storing it on the agent record.

Board sessions can call this route. Agent sessions can only call it when the caller is the company CEO agent.

Setting `canCreateAgents: false` on any agent also removes an explicit `agents:create` grant the agent holds, so the switch really turns hiring off.

### CEO hiring

A CEO agent can hire by default. You can still turn that off: save `canCreateAgents: false` on the CEO through this route, and Paperclip records who did it and when in `permissions.ceoHiringDeniedBy`. From then on, the CEO role alone no longer lets it hire. Save `canCreateAgents: true` here to turn hiring back on, which also clears the record.

A few details:

- Only this route, or importing a package that carries a recorded denial, records one. A `false` saved by other writes, such as an import whose manifest leaves the field out, doesn't restrict a CEO. A CEO with no recorded denial reads as `canCreateAgents: true`, unless it's low-trust.
- When a CEO agent calls this route and changes any agent's `canCreateAgents` from its saved value, the CEO must itself be allowed to hire. A CEO whose hiring is off can't turn it back on for itself or hand it to another agent.
- Exporting a company keeps a CEO's recorded denial. Importing that package brings the denial along, and any `agents:create` grant the package lists for that CEO is skipped.
- An agent importing a package that would create new agents needs permission to hire. A CEO's role doesn't override a denial there either; the message says a board user can import them instead.

When you toggle `canAssignTasks`, the server ensures the agent has an active `companyMembership` row and writes (or clears) the `tasks:assign` entry in `principalPermissionGrants`. The CEO role and the legacy `canCreateAgents` flag both keep their implicit assignment authority — `canAssignTasks` only adds an explicit grant on top.

## Grant or Revoke One Permission

`PATCH /api/agents/{agentId}/permission-grants`

Adds or removes a single [permission key](#permission-keys) on an agent and leaves its other grants alone. The CLI wraps it as `agent permission:grant` and `agent permission:revoke`.

```json
{ "permissionKey": "commentary:view", "enabled": true }
```

| Field | Type | Notes |
|---|---|---|
| `permissionKey` | string | One of the permission keys. Unknown keys are rejected. |
| `enabled` | boolean | `true` writes an unscoped, company-wide grant (replacing any existing scope for that key). `false` deletes the key. |

This is a board route: the caller needs `users:manage_permissions` in the agent's company. The response is `{ agentId, companyId, permissionKey, enabled }`, and the change is logged as `agent.permission_grant_updated`.

| Status | When |
|---|---|
| `403` | `Missing permission: users:manage_permissions`. |
| `409` | Granting to an agent that's pending approval or terminated (`Cannot grant permissions to an unapproved or terminated agent`), or whose membership isn't active (`Agent company membership is not active`). |

## Interaction Permissions

`GET /api/agents/{agentId}/interaction-permissions`
`PATCH /api/agents/{agentId}/interaction-permissions`

Reads or changes an agent's [interaction permissions](../../administration/roles-and-permissions.md#limiting-how-one-agent-works-with-other-agents): optional switches that stop specific agent-to-agent actions. The eleven keys are `canAssignTasksToAgents`, `canReceiveAssignmentsFromAgents`, `canAssignTasksToHumans`, `canMentionAgents`, `canReceiveMentionsFromAgents`, `canCommentOnOtherTasks`, `canReceiveCommentsFromAgents`, `canEditOtherTasks`, `canReceiveTaskEditsFromAgents`, `canConfigureOtherAgents`, and `canReceiveConfigurationChangesFromAgents`. A missing key means allowed.

Both routes return:

| Field | Meaning |
|---|---|
| `agentId`, `companyId` | The agent. |
| `overrides` | Only the keys someone has set explicitly. |
| `effective` | All eleven keys resolved to `true` or `false`. This describes this restriction layer only, not the result of every other permission check. |

**Reading** follows the same rule as reading the agent's configuration.

**Changing** takes a non-empty partial map of keys to `true`, `false`, or `null`. `null` removes the override; keys you leave out are kept. Unknown keys and non-boolean values are rejected. Only a board user with `users:manage_permissions` can change these, never an agent: an agent gets the board-access `403`, and a plugin call made on an agent's behalf gets `Only human permission managers can change interaction permissions`, even when it carries board authority. An agent that's still pending approval returns `409`. Each change is logged as `agent.interaction_permissions_updated` with the before and after values.

```json
{ "canReceiveCommentsFromAgents": false, "canMentionAgents": null }
```

This route is the only way to change them. Including `interactions` in `PATCH /api/agents/{agentId}/permissions` returns a `400` validation error. Including `permissions.interactions` in `PATCH /api/agents/{agentId}` returns `422` (`Use /api/agents/:id/interaction-permissions to change interaction permissions`). Including it when you create or hire an agent, or sending a different value through another configuration save, returns `403` with code `agent_interaction_permissions_separate_endpoint`. Saves that leave `interactions` out keep the stored settings.

When an agent's action is blocked, it gets a `403` with code `agent_interaction_denied`, a message such as `Agent interaction is disabled by canReceiveCommentsFromAgents. A human permission manager can change this setting.`, and details naming the `operation`, `permission`, `direction` (`incoming` or `outgoing`), `policyAgentId`, `actorAgentId`, `targetAgentId`, and `issueId`.

## Private Agents (Access Members)

A private agent (`visibility: "private"`) is visible only to its privacy owner, the people, agents, and teams on its access list, and the members of its owning team. Anyone else gets `404` with `Agent not found` from the agent routes, and the agent is left out of lists and the org chart. An agent can always read itself. When an agent makes a request on behalf of a person, both the agent and that person need access. Instance admins see private agents too, unless they reach the instance through Paperclip Cloud.

```
GET    /api/agents/{agentId}/access-members
POST   /api/agents/{agentId}/access-members
PUT    /api/agents/{agentId}/access-members
DELETE /api/agents/{agentId}/access-members/{memberId}
```

- `GET` lists the members to anyone who can read the agent. Each entry has `id`, `agentId`, `subjectType` (`user`, `agent`, or `team`), `subjectId`, `createdAt`, and a display `label`.
- `POST` adds one member, `{ "subjectType": "agent", "subjectId": "<agent-id>" }`, and returns it with `201 Created`.
- `PUT` replaces the whole list and can change the visibility in the same call: `{ "visibility": "private", "accessMembers": [ … ] }` (`visibility` is optional, `accessMembers` takes up to 200 entries). It returns `agentId`, `visibility`, `privacyOwnerUserId`, and the new `accessMembers`.
- `DELETE` removes one member and returns it.

Every member must belong to the company — an active member for people, an agent of the same company, or a team that isn't archived — otherwise you get `422` with `Agent access member must belong to this company`. While the agent is private, Paperclip keeps the agent itself, its privacy owner, and you on the list, so you can't lock yourself out. `DELETE` refuses those with `422`: `The agent privacy owner cannot be removed`, `Cannot remove the agent itself from a private agent's access members`, `Cannot remove yourself from a private agent's access members`, or, for an agent caller, `Cannot remove a responsible user from a private agent's access members`.

#### Who can change access

Changing the list or the visibility needs permission to manage the agent's privacy. Anyone else gets `403` with `Only the agent privacy owner, manager agent, team lead, or an administrator can change agent access`.

- **People:** among those who can read the agent, its privacy owner, the person who created it, a company owner or admin, the lead of its owning team, or an instance admin who doesn't reach the instance through Paperclip Cloud.
- **Agents:** only the agent's direct manager (the agent it `reportsTo`), on standard trust, and only if it can read the agent. Each person the manager is acting for must be an active company member who isn't a `viewer`. If the agent already has a privacy owner, each of those people other than the owner and the person who created the agent must also be a company owner or admin, the lead of its owning team, or an instance admin.

Changes are logged as `agent.access_member_added`, `agent.access_members_updated`, and `agent.access_member_removed`.

---

## Allowed Projects (Project Access)

Lets an operator see and extend the projects a low-trust agent may work in.

`GET /api/agents/{agentId}/project-access`
`POST /api/agents/{agentId}/project-access`

An agent on the `low_trust_review` preset can only reach projects listed in its trust boundary (`permissions.authorizationPolicy.trustBoundary.projectIds`). When it's assigned a task in any other project, workspace setup stops the run before it starts. These routes are how the **Allowed projects** editor reads that list and adds to it — see [Trust & Low-Trust Review → Allowed projects](../../administration/trust-and-low-trust-review.md#allowed-projects).

Both routes are board-only. An agent caller gets `403`, and an agent outside your companies returns `404` with `Agent not found`.

### Read project access

`GET` returns the current list and whether you may change it:

```json
{
  "projectIds": ["7f0c1d2e-0000-4000-8000-000000000001"],
  "canManage": true
}
```

| Field | Meaning |
|---|---|
| `projectIds` | The projects already in the agent's trust boundary. Empty when none are set. |
| `canManage` | `true` only when you have permission to create agents in the company, the agent isn't `pending_approval`, and the agent is on the `low_trust_review` preset with no trust boundary, or a `low_trust_review` boundary that isn't tied to another company. |

### Add projects

`POST` adds projects. It never removes any.

```json
{
  "projectIds": ["7f0c1d2e-0000-4000-8000-000000000002"]
}
```

- `projectIds` is required: between 1 and 100 project UUIDs. No other fields are accepted.
- Projects already allowed are skipped, and duplicates are collapsed.
- Every other part of the agent's permissions and trust boundary stays as it was, except that the boundary is marked as a `low_trust_review` boundary for this company if it wasn't already. The new ids are appended to the existing list.
- The response has the same shape as `GET`, with the full updated `projectIds` and `canManage: true`.
- When something new is added, the activity log records `agent.project_access_added` with the `addedProjectIds`.
- Saving access doesn't start or retry any work. Retry the task separately.

Errors:

| Status | When |
|---|---|
| `403` | You don't have permission to create agents in the company, or you can't read one of the selected projects (`A selected project is unavailable`). |
| `404` | One of the selected projects isn't in the agent's company (`A selected project is unavailable`). |
| `409` | The agent is still `pending_approval` (`Pending approval agent permissions cannot be changed before approval`), its trust settings can't be read (`The agent’s trust settings need review before adding project access.`), or it's no longer on the `low_trust_review` preset, or it has a trust boundary that isn't a `low_trust_review` boundary for this company (`The agent’s trust settings changed. Refresh before adding project access.`). |

---

## Qualify the Agent's Computer for Paperclip Runner

Checks that an agent's saved computer can run Paperclip Runner, and records the result.

`POST /api/agents/{agentId}/qualify-runner`

Use this when you're moving a `claude_local`, `codex_local`, or `grok_local` agent onto Paperclip Runner, or re-testing a `paperclip_runner` agent's saved computer, and its default environment is a sandbox. Send the environment id you expect the agent to use:

```json
{
  "expectedEnvironmentId": "5b6a7c8d-0000-4000-8000-000000000003"
}
```

- `expectedEnvironmentId` is required and must be a UUID. No other fields are accepted.
- You need permission to update the agent — the same check as editing its configuration. You don't need to be an instance admin.
- The server probes the environment (for a `paperclip_runner` agent whose computer already has a valid saved qualification, it reuses that instead) and returns a result with `ok`, `driver: "sandbox"`, a `summary`, and `details.platformQualificationRecorded`, which is `true` only when the computer was qualified.
- Every completed probe, whether it passes or fails, is logged as `agent.runner_qualification_tested`.

Errors:

| Status | When |
|---|---|
| `409` | The agent's computer can't be resolved or has changed since you loaded it (`The agent's computer changed. Save any environment changes, reload, and retry the upgrade.`, or for a `paperclip_runner` agent `The agent's computer changed. Save the computer selection, reload, and run its test again.`). |
| `422` | The agent isn't a `claude_local`, `codex_local`, `grok_local`, or `paperclip_runner` agent (`This agent does not support computer qualification.`), or its computer isn't a sandbox (`This computer does not need sandbox qualification.`). |

---

## Scoped Permissions and Authorization

Agents and board users share one authorization service. Every mutation that touches an agent or an issue assignment runs through `authorizationService.decide`, which evaluates company membership, explicit permission grants, scope rules, and any protected-agent or protected-project policy attached to the target.

### Permission keys

The `permissionKey` field on a grant is one of:

| Key | What it allows |
|---|---|
| `agents:create` | Hire or create new agents in the company, and run adapter environment tests. It doesn't let an agent read a peer's configuration; that takes `agents:read`, `agents:configure`, or `agents:suggest-changes`. |
| `agents:read` | Read an agent's redacted configuration, skill settings, instruction content, and configuration and instruction history. It doesn't allow changes, rollback, or environment tests. |
| `agents:configure` | Read and directly change another agent's configuration, instructions, and profile. |
| `agents:suggest-changes` | Read an agent's configuration. An agent holding it can also apply an accepted change to instructions or profile fields (`name`, `role`, `title`, `capabilities`). |
| `skills:create` | Create and manage company skills. Skill writes are decided by the [company skill policy](./company-skill-policy.md), where this grant counts as a compatibility allow under a default-deny policy. |
| `skills:suggest-changes` | Propose changes to company skills. It counts toward the same compatibility allow as `skills:create`. |
| `tools:admin` | Set up shared tool plumbing, such as MCP gateways and their tokens. Board members only. |
| `tools:manage_connections` | Manage company connections, including which agents and projects a tool connection is installed on. |
| `tools:manage_profiles` | Edit tool profiles, company tool policies, and trust rules. Together with `tools:manage_connections`, it also turns a connection's company-wide install on or off. |
| `tools:view_audit` | Read the tool gateway's audit trail and a connection's activity history. |
| `audit:view_agent_actions` | Read the company's audit feed of agent actions and export it. Board members only. |
| `commentary:view` | Read all agent [commentary](../../administration/agent-commentary.md#read-commentary-through-the-api). Every human company role has it by default. No agent does by default; without it, an agent reads only its own entries. |
| `tools:use` | Try a connection's tools from the board. In tool access decisions, it also counts as an explicit allow for the tools its scope covers, once no policy has already decided the call. |
| `tools:manage_runtime` | Inspect, stop, and restart tool runtime slots. |
| `inbox:manage` | Let an agent act on the inbox of a user other than its responsible user, when the grant's scope covers that user. New standard agents hold it scoped with `responsibleUserOnly`, which doesn't reach other users. |
| `tasks:assign` | Assign any issue in the company to any active agent or human member. |
| `tasks:assign_scope` | Assign issues only when the scope matches the grant (see below). Requires a structured scope on the grant. |
| `tasks:manage_active_checkouts` | Force-release or otherwise manage a checkout owned by another agent. |
| `tasks:retry` | Let an agent request `POST /api/issues/{id}/retry` as the board user who saved the grant. Only an unscoped grant counts, and only while that person is an active member of the company. Each agent gets 3 Retries per task in any 24 hours. New agents don't receive it by default. See [Letting an agent press Retry](../../administration/roles-and-permissions.md#letting-an-agent-press-retry). |
| `environments:manage` | Reserved for managing execution environments. Roles carry it, but the environment routes don't check it yet. Reading the environment list or one environment needs a board user with company membership or instance admin access; full details and changes need instance admin access. |
| `users:invite` | Invite new humans to the company. |
| `users:manage_permissions` | Edit roles and grants for other members. |
| `joins:approve` | Approve pending join requests. |

A new standard agent gets `canCreateAgents: true` and `canCreateSkills: true` when it is created; low-trust agents get `canCreateAgents: false`. Stored agents without an explicit `canCreateAgents` value are treated as `false`, except CEO agents, which are treated as `true` unless they're low-trust. A CEO keeps its hiring authority unless it was turned off through the permissions route, or a package import brought that restriction along; see [CEO hiring](#ceo-hiring). New standard agents also receive fifteen direct grants when they are created or their hire is approved: `agents:read`, `agents:configure`, `agents:suggest-changes`, `skills:create`, `skills:suggest-changes`, `tools:manage_connections`, `tools:manage_profiles`, `tools:view_audit`, `audit:view_agent_actions`, `tools:use`, `tools:manage_runtime`, `inbox:manage` (scoped `{ "responsibleUserOnly": true }`), `tasks:assign`, `tasks:assign_scope` (scoped `{ "subtreeRootAgentId": "<the new agent's id>" }`), and `tasks:manage_active_checkouts`. Low-trust agents and managed built-in agents don't receive them. Existing agents aren't backfilled, with one exception: a one-time migration adds only `agents:read` to eligible existing standard agents. See [Reading agent configuration](../../administration/roles-and-permissions.md#reading-agent-configuration) for who it skips. A company's single root CEO agent and the Reflection Coach have separate default grants, which Paperclip keeps in place.

Role-default human grants are applied automatically when a user joins. `owner` and `admin` receive the agent, skill, environment, invite, task-assignment, join-approval, and four tool keys (`owner` adds `users:manage_permissions`). `operator` receives company editing, invite, tool, and audit keys, but not `joins:approve` or `users:manage_permissions`. All four roles, `viewer` included, receive `commentary:view`, and it's added to accepted invites whose saved grant list leaves it out. The exact lists are in [Roles & Permissions](../../administration/roles-and-permissions.md#the-four-company-roles).

### Grant scope

A grant can either be company-wide (no scope) or scoped to a subset. The scope is a JSON object on the grant and the authorization service understands these keys:

- `projectId` or `projectIds` — restrict the grant to specific projects. The shorthand `project:<id>` inside an `allow` array also works.
- `agentId`, `agentIds`, `assigneeAgentId`, `assigneeAgentIds`, `targetAgentId`, `targetAgentIds` — restrict to specific assignees. Shorthand `agent:<id>` is accepted.
- `managerAgentId`, `subtreeRootAgentId`, and similar keys — restrict to a manager's reporting subtree. Shorthand `subtree:<id>` is accepted.

`tasks:assign_scope` always requires at least one structured constraint. A grant of `tasks:assign` with an empty scope is treated as company-wide.

### The `access` block on an agent

`GET /api/agents/{agentId}` includes an `access` object that summarizes the agent's assignment authority:

| Field | Meaning |
|---|---|
| `canAssignTasks` | Whether the agent can currently assign work in the company. |
| `taskAssignSource` | `ceo_role`, `agent_creator`, `explicit_grant`, `simple_default`, or `none`. |
| `membership` | The agent's `companyMembership` row, if any. |
| `grants` | All principal permission grants attached to the agent. |

Use this block to render UI without having to replay the authorization rules yourself.

### Protected agents, projects, and issues

Agents, projects, and issues can carry an `authorizationPolicy` block (inside `permissions`, `executionWorkspacePolicy`, or `executionPolicy`). The service understands three shapes:

- `agentVisibility.mode: "private"` — the target is hidden from the simple company-wide assignment default. Assigning to it requires an explicit grant.
- `assignmentPolicy.mode: "protected"` — assignment requires an explicit `tasks:assign` or matching `tasks:assign_scope` grant; the simple membership default is rejected.
- `protectedAgent.requiresApproval: true` (or `assignmentPolicy.protectedAgentRequiresApproval: true`) — assignment is blocked entirely until an approval flow is attached, regardless of grants.

When the service can't classify a policy object (unknown top-level keys or unsupported mode strings), it falls back to "unknown" and blocks the assignment with a `deny_policy_restricted` decision. Treat unrecognized policy data as a hard block.

### Decision reasons

When an assignment is rejected, the server returns one of these reasons in the error payload. The list is also useful when you're debugging:

| Reason | Meaning |
|---|---|
| `allow_local_board` | The local implicit board is always allowed. |
| `allow_instance_admin` | Instance admins bypass company-level checks. |
| `allow_explicit_grant` | A matching `principalPermissionGrants` row covered the action. |
| `allow_legacy_agent_creator` | The legacy `canCreateAgents` flag covered the action. |
| `allow_self` | An agent acting on its own assignment or its own config. |
| `allow_company_agent` | An agent acting on an issue with no agent assignee. |
| `allow_simple_company_member` | Simple-mode default — any active non-viewer can assign. |
| `allow_manager_chain` | Manager allowed because the target reports to them. |
| `deny_unauthenticated` | No actor or no agent id on the request. |
| `deny_company_boundary` | Cross-company access, or target agent not active in the company. |
| `deny_missing_membership` | Principal has no active company membership. |
| `deny_missing_grant` | No grant matched the requested permission key. |
| `deny_policy_restricted` | A protected agent, project, or issue blocked the action. |
| `deny_scope` | A grant exists but does not cover the requested project, assignee, or subtree. |
| `deny_unsupported_action` | No permission mapping exists for the action and actor. |

### Managing member roles and grants

`PATCH /api/companies/{companyId}/members/{memberId}/role-and-grants`

Use this route to change a human member's role and replace their grant set in one transaction. The caller needs the `users:manage_permissions` permission on the company.

Request body:

| Field | Type | Notes |
|---|---|---|
| `membershipRole` | `owner`, `admin`, `member`, `viewer` (optional) | When omitted, the existing role is kept. The route refuses to demote the last active owner. |
| `status` | `active` or `inactive` (optional) | Defaults to the current status. |
| `grants` | array (optional) | Replaces the member's full grant set. Each entry is `{ permissionKey, scope? }`. |

The route deletes the member's existing `principalPermissionGrants` rows before inserting the new ones, so always send the complete set you want — partial updates are not supported. Activity is logged as `company_member.updated`.

---

## Pause, Resume, Terminate, Delete

These routes manage the agent lifecycle.

`POST /api/agents/{agentId}/pause`
`POST /api/agents/{agentId}/resume`
`POST /api/agents/{agentId}/terminate`
`DELETE /api/agents/{agentId}`

Use them like this:

- Pause when the agent should stop taking work temporarily.
- Resume when the agent should become available again.
- Terminate when the agent should never be invoked again, but you want to keep its record.
- Delete when you want a hard delete and cleanup of related runtime state, runs, sessions, wakeups, and key material. Cost and finance history is never deleted, so an agent with any of that history stays terminated instead (see below).

Important edge cases:

- Pausing a terminated agent fails.
- Resuming a terminated agent fails.
- Resuming a pending approval agent fails.
- Only a board user can terminate an agent, through this route or by sending `status: "terminated"` to `PATCH /api/agents/{agentId}`. Any other caller gets `403`. The message starts with `User access required: only a user can terminate an agent.` and asks for someone with user access to open the agent's profile (linked when the company has an issue prefix) and choose Terminate from its actions menu.
- Terminating an agent revokes all of its API keys.
- Terminating an agent that is still `pending_approval` rejects its hire instead (its `lifecycleState` becomes `rejected`).
- Pause, resume, and terminate record the request and return straight away. The external steps finish in the background — poll `GET /api/agents/{agentId}` and watch `lifecycleState`.
- Deleting an agent is destructive and removes a lot more than the agent row itself.
- You can only delete an agent once termination has fully finished (or its hire was rejected). Otherwise the call returns `409 Conflict` with `Complete termination before deleting the agent`.
- An agent referenced by cost or finance events, directly or through one of its runs, can't be deleted. The call returns `409 Conflict` with code `agent_cost_history_retained` and `Cost history requires this agent record. Keep the agent terminated instead of permanently deleting it`. Nothing is deleted, and the agent stays terminated.
- A lifecycle request that doesn't fit the agent's current step (for example resuming an agent that is still terminating) returns `409 Conflict` with a message like `Cannot resume an agent in state terminating`.

### Clear an Agent's Error

`POST /api/agents/{agentId}/clear-error`

Returns an agent in `error` status to `idle` so it takes work again. This is what **Clear error** on the agent's page does. It needs a board user with the `agents:create` permission in the agent's company, there's no request body, and the response is the updated agent. The change is logged as `agent.error_cleared`.

The call returns `409 Conflict` when the agent isn't in `error` or its `lifecycleState` isn't `ready` (`Only agents in error status can have their error cleared`), is terminated, or is still pending approval. It also returns `409` when the agent's reporting chain is broken; repair the chain first.

### Lifecycle Steps and Retry

Every hire, pause, resume, and termination runs through a short sequence of steps, shown in `lifecycleState`:

| Command | Steps |
|---|---|
| Hire (direct, or after approval) | `preparing` → `verifying` → `ready` |
| Pause | `pausing` → `paused` |
| Resume | `resuming` → back to the step saved before the pause (usually `ready`) |
| Terminate | `terminating` → `cleaning_up` → `terminated` |

`preparing` gives any required [plugins](../plugins/sdk.md#required-agent-lifecycle-work) a chance to set up resources; `verifying` tests the agent's saved runtime configuration. Messages and tasks accepted before the agent reaches `ready` stay queued and dispatch once it does.

If a step fails, `lifecycleError` names it and suggests a fix — for example `Execution configuration check failed. The selected model is unavailable. Choose a model supported by the agent's AI connection in Configuration, then retry.` Paperclip retries failed steps automatically about a minute later. To try again immediately (for example after you've fixed the configuration):

`POST /api/agents/{agentId}/lifecycle/retry`

This is board-only and needs permission to update the agent. It returns the updated agent and records an `agent.lifecycle_retried` activity entry.

```bash
curl -s -X POST \
  "http://localhost:3100/api/agents/{agentId}/lifecycle/retry" \
  -H "Authorization: Bearer <token>"
```

---

## API Keys

Agents can have API keys for runtime access.

`GET /api/agents/{agentId}/keys`
`POST /api/agents/{agentId}/keys`
`DELETE /api/agents/{agentId}/keys/{keyId}`

Use keys when an agent or worker needs long-lived authentication that belongs to a specific agent.

Important edge cases:

- A key token is shown only once at create time.
- You cannot create keys for pending approval agents.
- You cannot create keys for terminated agents.
- Revoking a key marks it revoked; it is not hard-deleted.

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s -X POST \
  "http://localhost:3100/api/agents/{agentId}/keys" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"deploy-bot"}'
```
<!-- tab: JavaScript -->
```js
const res = await fetch(`http://localhost:3100/api/agents/${agentId}/keys`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ name: "deploy-bot" }),
});

const key = await res.json();
```
<!-- tab: Python -->
```python
import requests

res = requests.post(
    f"http://localhost:3100/api/agents/{agentId}/keys",
    headers={
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    },
    json={"name": "deploy-bot"},
)
key = res.json()
```
<!-- /tabs -->

---

## Wake an Agent

Queues or coalesces a wakeup with context.

`POST /api/agents/{agentId}/wakeup`

Use this when you want to trigger work manually and include extra context such as an issue ID, reason, comment ID, or a payload object.

The request body supports:

- `source`: `timer`, `assignment`, `on_demand`, or `automation`
- `triggerDetail`: `manual`, `ping`, `callback`, or `system`
- `reason`
- `payload`
- `idempotencyKey`
- `forceFreshSession`

Important behavior:

- The route is company-scoped.
- Agent auth can only invoke the same agent.
- The endpoint returns `202 Accepted`.
- If the server skips the wakeup, it still returns `202` with a skipped payload.
- A `paperclip_runner` agent only runs on a task. A wakeup with no task is skipped with `reason: "task_required"` and *"Paperclip Runner requires a task to run. Assign or open a task for this agent instead of starting a standalone heartbeat."* See [Paperclip Runner](../adapters/paperclip-runner.md#before-you-start).
- If an issue already has an active execution run, the wakeup may be deferred or coalesced instead of enqueued.
- If the agent is paused, terminated, or pending approval, the call fails with a conflict.
- Timer wakes can be disabled by heartbeat policy.
- Non-timer wakes can also be disabled by policy.

### Example

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s -X POST \
  "http://localhost:3100/api/agents/{agentId}/wakeup" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "source": "assignment",
    "triggerDetail": "manual",
    "reason": "Issue assigned",
    "payload": {
      "issueId": "issue-123",
      "commentId": "comment-456"
    },
    "idempotencyKey": "issue-123-assignment",
    "forceFreshSession": false
  }'
```
<!-- tab: JavaScript -->
```js
const res = await fetch(`http://localhost:3100/api/agents/${agentId}/wakeup`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    source: "assignment",
    triggerDetail: "manual",
    reason: "Issue assigned",
    payload: {
      issueId: "issue-123",
      commentId: "comment-456",
    },
    idempotencyKey: "issue-123-assignment",
    forceFreshSession: false,
  }),
});

const result = await res.json();
```
<!-- tab: Python -->
```python
import requests

res = requests.post(
    f"http://localhost:3100/api/agents/{agentId}/wakeup",
    headers={
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    },
    json={
        "source": "assignment",
        "triggerDetail": "manual",
        "reason": "Issue assigned",
        "payload": {
            "issueId": "issue-123",
            "commentId": "comment-456",
        },
        "idempotencyKey": "issue-123-assignment",
        "forceFreshSession": False,
    },
)
result = res.json()
```
<!-- /tabs -->

### Common skipped responses

The exact skip reason depends on why the wakeup could not be queued. Common examples include:

- `wakeup_skipped`
- `task_required` (Paperclip Runner agents, when the wakeup has no task)
- `issue_execution_deferred`
- `heartbeat.disabled`
- `heartbeat.wakeOnDemand.disabled`
- `budget.blocked`

---

## Invoke Heartbeat

Triggers a simple on-demand heartbeat.

`POST /api/agents/{agentId}/heartbeat/invoke`

Use this when you want a straightforward manual tick without the richer wakeup payload.

Behavior is similar to wakeup, but the response is simpler:

- `202 Accepted`
- either a run object, or `{ "status": "skipped" }`
- agent auth can only invoke itself

---

## List Runs

`GET /api/companies/{companyId}/heartbeat-runs`

Returns the company's runs, newest first. Pass `agentId` to list one agent's runs. The list returns 200 runs by default; `limit` asks for up to 1,000, and `offset` skips that many runs. Add `summary=true` for lighter rows.

An `agentId` that isn't a single UUID, such as a truncated ID or one with spaces around it, gets `400` with `"Agent ID filter must be an agent UUID"`.

The caller needs access to the company and `company_scope:read` on it. A caller with company access but without `company_scope:read` gets `403` with `"Run telemetry is outside this actor's authorization boundary"`.

A run you aren't allowed to read comes back as a reduced row with `redacted: true`.

A run that a routine dispatched includes `triggeredByRoutine: true`, even when its `invocationSource` is `assignment`. Other runs and redacted rows don't include the field.

---

## Provider Usage Limits

`GET /api/agents/{agentId}/runtime-state`

Returns the agent's saved runtime state. It's board-only and needs permission to manage agents in the company.

Once a Codex or Claude agent on Paperclip Runner has reported its provider's limits, `stateJson.providerRateLimits` holds the latest snapshot:

| Field | Meaning |
|---|---|
| `schema` | `paperclip.provider.rate_limits.v1`. |
| `provider` | `openai` or `anthropic`. |
| `windows` | Up to eight windows, each with `id`, `label` (such as `5-hour window`), `shortLabel` (such as `5h`), `windowMinutes`, `usedPercent`, `resetsAt`, and `status` (`allowed`, `warning`, `rejected`, or `null`). |
| `credits` | `hasCredits`, `unlimited`, and `balance`, or `null`. |
| `limitReached` | `windowId`, `reason`, and `resetsAt` while the provider is refusing work, or `null`. |
| `observedAt` | When this snapshot was reported. |

While the provider's limit is active, a queued automatic run for the agent is cancelled with `errorCode: "provider_limit_wait"` and retried at the reset. The hold counts limits recorded on the account this run would use: a run set to use a different account starts normally, and a limit recorded on an account that is no longer active is ignored. When Paperclip can't tell which connected account the run would use, a limit recorded on any connected account that's still active holds it. A limit on the host's own account doesn't count in that case. The cancelled run's `resultJson.providerLimitWait.grantId` names the limited connection grant, or is `null` when no single grant is recorded, as with the host's own account.

Waiting work rechecks right away, instead of at the reset, when:

- the agent's AI connection (`runtimeConfig.aiConnection`) changes,
- the limited account is revoked or removed,
- you change your default personal connection away from the limited account, or
- a person wakes the agent on the waiting task, for example by replying on it.

Each recheck is logged as `issue.scheduled_retry_retry_now` with `source: "provider_limit_recheck"`. The recheck looks only at the limit Paperclip already recorded, before any work begins, so if the same account is still limited the run goes straight back to waiting. See [When a provider usage limit is reached](../../guides/org/agents.md#when-a-provider-usage-limit-is-reached). To compact an agent's context from a task, see [Context Window and Compaction](./issues.md#context-window-and-compaction).

---

## Reset a Runtime Session

When an agent is stuck on stale session state, reset it:

`POST /api/agents/{agentId}/runtime-state/reset-session`

It's board-only and needs permission to manage agents in the company. The body takes one optional field:

| Field | Meaning |
|---|---|
| `taskKey` | Reset only the task sessions for this key. Leave it out or send `null` to clear all of the agent's task sessions. The key is trimmed, and a blank or whitespace-only key returns `400` (`Validation error`) instead of resetting everything. |

Either way, the agent's current session ID and last error are cleared. The response is the updated runtime state plus `clearedTaskSessions`, and the reset is recorded as an `agent.runtime_session_reset` activity entry with the `taskKey` it used. From the CLI, use [`agent runtime-state:reset-session`](../cli/agent.md#runtime-state-and-task-sessions).

---

## Check for Stranded Assigned Work

`GET /api/companies/{companyId}/assigned-work-invariant`

An open task assigned to an agent is healthy when a live run is queued or running for it (unless the task is blocked with nothing to wait on), when Paperclip already has a run lined up for it, or when it's waiting on someone else, such as an answer to a question or an approval. A task with none of those is stranded unless it is still settling (see `settling` below). Paperclip looks for stranded tasks in the background and starts them again on its own. This report lets you see how that's going, for example right after you upgrade or redeploy, when the count should drop back to zero.

The route is read-only and board-only; agents can't call it. It looks at open tasks (`todo`, `in_progress`, or `blocked`) assigned to an agent, newest-updated first, and only counts tasks you're allowed to read; the sample is drawn from those same tasks.

The response contains:

| Field | Meaning |
|---|---|
| `checked` | How many tasks the report classified. It reads at most 2,000. |
| `openTasks` | How many open, agent-assigned tasks you can read in total. |
| `truncated`, `violationCountIsLowerBound` | Both `true` when there were more than 2,000 tasks. The counts then cover only the 2,000 newest, so the real number of stranded tasks can be higher, never lower. |
| `ok` | Healthy tasks, counted by why they're fine: `live_run`, `pending:<intent>` (for example `pending:queued_wake` or `pending:scheduled_retry`), or `waiting:<reason>` (for example `waiting:question` or `waiting:approval`). |
| `violations` | Stranded tasks, counted by reason (see below). |
| `violationCount` | The total number of stranded tasks. Aim for `0`. |
| `heldByRecoveryOwner` | Stranded tasks that are `blocked` under a recovery hold the background check doesn't continue itself. It mostly leaves those to the hold's owner. |
| `staleBlocked` | Stranded blocked tasks that have been blocked for more than 7 days. They're reported here and not counted in `violationCount`, and Paperclip doesn't restart them on its own. |
| `settling` | Tasks that changed moments ago: their last run just ended, they were just created and haven't run yet, or a task blocking them just finished. They're checked again shortly. |
| `sample` | Up to 20 stranded tasks, each with its `identifier`, `status`, and `reason`. |
| `agentsWithStalledSlots` | Up to 20 agents whose run slots are held by stalled runs, each with `agentName`, `stalledRuns`, and `queuedRuns` (the work waiting behind them). |
| `automaticWork` | Whether Paperclip is holding back automatic work for the company (see below): `state` (`closed`, `open`, or `half_open`), `pausedSince`, `nextTryAt` (only while `open`), `recentAutomaticRuns`, `failedBeforeStarting`, and a plain-language `summary`. |

The reasons in `violations` and `sample` are:

- `no_pending_path`: no run is active, nothing is scheduled to start one, and no reason to wait applies.
- `retry_offered`: the task shows a failure that's the system's to fix, with a Retry available.
- `recovery_block`: the task is `blocked`, and the block came from Paperclip's automatic recovery rather than a person.
- `unknown_block`: the task is `blocked`, but there's no record of the reason.
- `blocked_with_live_run`: the task is blocked with no reason to wait, while a run is still active on it.
- `run_owner_gone`: a run is still marked `running`, but its server has been confirmed gone.
- `native_run_stalled`: a native run is still marked `running`, but its claim hasn't been renewed for 5 minutes. Until native recovery ends that run, the agent's run slot stays taken.
- `saved_work_recovery_overdue`: the task can't run until its saved files are recovered, and the recovery queue missed its deadline to start that. The fix is to start the recovery; Paperclip doesn't send the agent a wake for it.
- `queued_run_stalled`: the task's run is its agent's oldest waiting run, it has waited past the aging limit, and the agent keeps starting other runs ahead of it. Work a person asked for going first doesn't count against a run nobody asked for.

A task whose saved files are due for recovery, while that recovery still has time to start, counts as healthy, under `pending:saved_work_recovery`.

### When automatic work is paused

If most of a company's recent automatic runs fail before the agent even starts, for example while a sandbox provider refuses to create sandboxes, Paperclip stops starting new automatic runs for that company instead of piling up failures. Automatic here means runs nobody asked for: recovery continuations and automatic retries. Work a person asked for, such as a **Retry** click or a reply on a task, isn't held back.

Automatic runs that are already waiting in line stay queued while the pause is on. Paperclip tries one run now and then, lets a few more through once runs start normally again, and then goes back to full speed by itself. Nobody needs to act. `automaticWork.summary` says what's happening, for example *Automatic work is paused for this company since … because 12 of 14 recent automatic runs failed before starting; next try at ….*, *Automatic work is resuming gradually since … because recent runs started normally again.*, or *Automatic work is running normally.*

---

## Org Chart

Returns the company org structure.

`GET /api/companies/{companyId}/org`
`GET /api/companies/{companyId}/org.svg`
`GET /api/companies/{companyId}/org.png`

Use the JSON route when you want to build your own visualizations.
Use the SVG or PNG routes when you want the server to render the chart directly.

Notes:

- These routes omit terminated agents.
- They also omit private agents you can't read. Any of their reports you can read move up to the hidden agent's place in the tree.
- `style` is optional for the SVG and PNG variants.

---

## Primary Agent

Each person can choose one **primary agent** per company — their personal default for new tasks and Chat. The preference is private to the signed-in user. See [Your primary agent](../../guides/org/agents.md#your-primary-agent) for how the app uses it.

`GET /api/companies/{companyId}/primary-agent/me`
`PUT /api/companies/{companyId}/primary-agent/me`

Both routes need a signed-in board user with active access to the company (viewers included, since it's a personal preference). Agent credentials can't call them.

`GET` returns:

```json
{
  "companyId": "...",
  "userId": "...",
  "primaryAgentId": "...",
  "initialized": true
}
```

- `primaryAgentId` is `null` when you have no primary, or when your primary is an agent you can no longer read.
- `initialized` becomes `true` once a primary has been set — automatically when you create your first agent in the company, or explicitly with `PUT`. It stays `true` even if the primary is later cleared, so Paperclip doesn't silently pick a new one for you.

`PUT` takes exactly one field:

```json
{ "primaryAgentId": "<agent-uuid>" }
```

It returns the updated preference. Setting a primary also joins you to that agent. The agent must be in this company (`404 Agent not found` otherwise), readable by you (`403`), and neither `terminated` nor `pending_approval` (`422 Choose an active, approved agent as your primary.`). There's no delete route — set a different agent to change it.

```bash
curl -s -X PUT \
  "http://localhost:3100/api/companies/{companyId}/primary-agent/me" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{ "primaryAgentId": "{agentId}" }'
```

Changes are recorded in the activity log as `primary_agent.updated` without revealing which agent you picked.

---

## Upload a Custom Avatar

Replace an agent's illustrated character with your own picture, or go back to the character.

`PUT /api/companies/{companyId}/agents/{agentId}/avatar`

```json
{ "imageBase64": "<raw image bytes, base64-encoded>" }
```

- `imageBase64` is the image file itself, base64-encoded — not a URL and not a `data:` URL. Send `null` to remove the custom picture and restore the Paperclip character.
- Use a static PNG, JPEG, or WebP image of at most 512 KiB and 16 megapixels. SVGs and animated images are refused. Paperclip re-encodes the picture as a PNG no larger than 512×512, dropping any metadata.
- **Who can call it:** a board user with permission to update the agent's configuration (viewers can't), or the agent itself with its own key. An agent can only change its own avatar, and task-scoped credentials can't change it at all.
- Terminated agents and agents awaiting approval can't be changed (`409`).

The response is `{ agentId, appearance, avatarUrl }`. The change is recorded as an `agent.avatar_updated` activity entry and as a configuration revision.

```bash
curl -s -X PUT \
  "http://localhost:3100/api/companies/{companyId}/agents/{agentId}/avatar" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d "{ \"imageBase64\": \"$(base64 < avatar.png | tr -d '\n')\" }"
```

---

## Agent Avatars

Renders the character image for an agent's `appearance`.

`GET /api/agent-avatars/{version}/{palette}/{pose}.png`

You rarely need to build this URL yourself — agent responses include a ready-made `avatarUrl`, and live-run lists include `agentAppearance` and `avatarUrl` for each run. Reach for this route when you want a different size or pose.

The route only serves preset artwork. It doesn't look up any agent or company, so the URL tells it everything it needs:

| Part | Values |
|---|---|
| `version` | `cap-v1` |
| `palette` | One of `bubblegum-sky`, `pink-lemonade`, `orchid-peach`, `coral-mint`, `lime-lagoon`, `arctic-blue`, `solar-flare`, `violet-ember`, `deep-tide`, `coral-current`, `golden-hour`, `tangerine-cobalt`, `electric-grove`, `flamingo-jade`, `cherry-pop`, `turquoise-cherry`, `ultraviolet-tide` — or `muted-dream` for the greyed-out version. |
| `pose` | One of `rest`, `idle`, `listening`, `thinking`, `working`, `success`, `confused`, `sleepy`, `loading`. |
| `size` (query) | Pixel size: `16`, `20`, `24`, `32`, `40`, `48`, `64`, `96`, `128`, `256`, or `512`. Defaults to `512`. |
| `scale` (query) | `1` or `2` (for high-density screens). Defaults to `1`. |
| `background` (query) | `transparent` or `paperclip-dark`. Defaults to `transparent`. |

```bash
curl -s -o ada.png \
  "http://localhost:3100/api/agent-avatars/cap-v1/arctic-blue/working.png?size=128&scale=2"
```

Notes:

- Images are cached for a year and carry an `ETag`, so repeat requests can come back as `304 Not Modified`.
- Any other query parameter, or a value outside the lists above, returns `400 Bad Request`.
- If you send too many requests at once you get `429 Too Many Requests`, and if a render fails you get `503 Service Unavailable`. Both carry a `Retry-After` header — wait and try again.

---

## Adapter Helpers

These routes help you inspect and validate adapter environments.

`GET /api/companies/{companyId}/adapters/{type}/models`
`GET /api/companies/{companyId}/adapters/{type}/detect-model`
`POST /api/companies/{companyId}/adapters/{type}/test-environment`

Use them when you are choosing a model, auto-detecting a recommended model, or checking whether an adapter config is valid before you create or update an agent.

Important notes:

- The adapter type must be known to the server.
- For `opencode_local` and `paperclip_runner`, add `?provider=openrouter` or `?provider=boundless` to the models route to list that provider's models; add `refresh=true` to skip the cached list. Each entry has an `id` and a `label`, and Boundless entries can also carry an `access` string.
- The test-environment route needs permission to create agents in the company — the same check as the create and hire routes.
- The server resolves secrets before running the test.
- To test a saved agent, pass its `agentId` in the test-environment body. The server fills in any environment values that came back redacted from the saved config, so you don't have to re-enter them. If you're testing a switch to a different adapter, re-enter those values instead — the server won't carry hidden values across to an unrelated adapter.
- If you leave `environmentId` out, the test runs in the saved agent's default environment (when you passed `agentId`), or else the instance's default environment. Send `environmentId: null` to test against the instance default explicitly.
- A plugin environment that runs Runner tasks only accepts agents on a managed AI connection in an isolated Runner home. Testing a `paperclip_runner` config there without an AI connection, or with `homeMode: "preconfigured"`, returns `status: "fail"` with the check code `ai_connection_required`, before any secret is resolved or a computer is allocated. Adopting an AI connection from a task's connection card fails with `422` and the same code for a preconfigured-home Runner agent on such an environment, as does a re-verification on save for a legacy-adoption or Copilot connection. Ordinary saves aren't checked, and the run fails instead.

---

## Skills

These routes inspect and sync the skills attached to an agent.

`GET /api/agents/{agentId}/skills`
`POST /api/agents/{agentId}/skills/sync`

Use them when the agent's adapter supports skill discovery and sync. The `GET` route follows the same read rules as [Configuration](#configuration). `/skills/sync` is a change, so a read grant alone isn't enough.

### Sync request

Send the desired skill set plus a `mode` that tells the server how to apply it, relative to the agent's current desired skills. The `mode` field is required.

| Field | Required | Notes |
|---|---|---|
| `desiredSkills` | yes | Array of references. Each entry is a company-skill UUID, canonical `key`, or unique slug. Mix and match is fine. |
| `mode` | yes | One of `"add"`, `"remove"`, or `"replace"`. Chooses how `desiredSkills` merges with the current set. |

`mode` decides the merge, keyed by skill key:

- `"add"` — union: keeps the agent's other skills and adds the ones named in `desiredSkills` (a named skill already present is updated in place).
- `"remove"` — removes only the named skills from the current set; everything else stays.
- `"replace"` — destructively overwrites the complete desired set with exactly `desiredSkills`. This is the reconciling "send the full set" behaviour: anything missing is added and anything not in the list is removed.

If `mode` is missing or not one of those three values, the route returns `422` with the message: `Skill sync requires mode: "add", "remove", or "replace". Use "replace" only to overwrite the complete desired skill set.`

`desiredSkills` is also accepted at hire time on `POST /api/companies/{companyId}/agents` and `POST /api/companies/{companyId}/agent-hires`, so the agent comes online with skills already assigned. Those hire/create routes do **not** take `mode` — it applies only to `/skills/sync`.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -s -X POST \
  "http://localhost:3100/api/agents/{agentId}/skills/sync" \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "desiredSkills": ["paperclip", "improve-skill"], "mode": "add" }'
```
<!-- tab: JavaScript -->
```js
await fetch(`http://localhost:3100/api/agents/${agentId}/skills/sync`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ desiredSkills: ["paperclip", "improve-skill"], mode: "add" }),
});
```
<!-- tab: Python -->
```python
import os, requests
requests.post(
    f"http://localhost:3100/api/agents/{agent_id}/skills/sync",
    headers={"Authorization": f"Bearer {os.environ['PAPERCLIP_API_KEY']}",
             "Content-Type": "application/json"},
    json={"desiredSkills": ["paperclip", "improve-skill"], "mode": "add"},
)
```
<!-- /tabs -->

Important notes:

- Some adapters do not implement skill sync yet.
- Unsupported adapters still return a useful snapshot with warnings.
- Sync requires update permission on the target agent.
- Skills must already be installed at the company level. The full company-skill lifecycle (file shape, import, scoping, versioning) is documented in the [Skills reference](../skills.md).
- A plugin environment can require skills of its own. When you create or hire an agent, or change its `defaultEnvironmentId`, Paperclip tries to install the skills the agent's environment requires into the company. If that fails, the request still succeeds.

---

## Configuration

These routes are for reading and managing agent configuration history.

`GET /api/agents/{agentId}/configuration`
`GET /api/agents/{agentId}/config-revisions`
`GET /api/agents/{agentId}/config-revisions/{revisionId}`
`POST /api/agents/{agentId}/config-revisions/{revisionId}/rollback`
`GET /api/companies/{companyId}/agent-configurations`

Use them when you need to:

- inspect the effective agent configuration
- audit prior config changes
- roll back to a previous revision
- review all company agent configs in one place

Important notes:

- `GET /api/agents/{agentId}/configuration` and each entry from `GET /api/companies/{companyId}/agent-configurations` include a `configurationRevision`. Pass it as `expectedConfigurationRevision` on [Update Agent](#update-agent) to reject stale writes with `409`.
- If you are a board (human) member of the company, configuration and config-revision reads need only your company membership.
- An agent needs no grant of its own to read its own configuration and config revisions, unless it's [low-trust](../../administration/trust-and-low-trust-review.md). To read a peer, it needs `agents:read`, `agents:configure`, or `agents:suggest-changes`, and that grant's scope has to cover the target agent. A target outside the agent's company returns `404`.
- For an agent, `GET /api/companies/{companyId}/agent-configurations` needs a company-wide grant. A grant scoped to certain agents returns `403`.
- If the agent acts for a responsible user, that person needs one of the same three keys, even when the agent is reading itself, or the read returns `403` with code `RESPONSIBLE_USER_UNAUTHORIZED`. See [Reading agent configuration](../../administration/roles-and-permissions.md#reading-agent-configuration).
- `agents:read` doesn't cover changes. Changing or rolling back another agent's configuration needs `agents:configure`; `agents:suggest-changes` with an accepted change covers only instructions and profile fields. An agent can change or roll back its own configuration without a grant, subject to its responsible user's access and the limits on what agents may set; a low-trust agent can't. `POST /api/companies/{companyId}/adapters/{type}/test-environment` needs permission to create agents. Testing a saved agent by passing `agentId` also needs permission to change it.
- Revisions redact secret-bearing fields before returning them, so reads never expose secrets regardless of who you are.
- A rollback can fail if the target revision contains redacted secret values.
- A rollback gets the same [protected environment variable](#environment-variables-a-plugin-environment-sets-itself) check as an update: it's refused with `422` when the revision's `env` sets a variable that the revision's environment (or the instance default, when the revision has none) sets itself, and it returns `configurationWarnings` when another environment sets one.

---

## Instructions Bundle

These routes manage the agent's instruction files:

`PATCH /api/agents/{agentId}/instructions-path`
`GET /api/agents/{agentId}/instructions-bundle`
`PATCH /api/agents/{agentId}/instructions-bundle`
`GET /api/agents/{agentId}/instructions-bundle/file`
`PUT /api/agents/{agentId}/instructions-bundle/file`
`DELETE /api/agents/{agentId}/instructions-bundle/file`

Use them when the agent's prompt instructions are stored as files instead of only inline config.

For a **managed** bundle, these files are the agent's persistent folder: it holds the entry file (usually `AGENTS.md`) plus any notes, subfolders, or binary files the agent or you add. Paperclip keeps the current files only — there's no revision history for new saves. The bundle response marks this with `persistence: "agent_files"`. See [Agents → Agent files persist across tasks](../../guides/org/agents.md#agent-files-persist-across-tasks) for how runs read and save the folder.

### Changing the bundle location

`PATCH /api/agents/{agentId}/instructions-bundle`

| Field | Notes |
|---|---|
| `mode` | Optional. `managed` (Paperclip stores the files) or `external` (the files live in a folder you point at). Any request that sets `mode` to `external`, or changes an agent that is already external, needs an instance admin. |
| `rootPath` | Optional. The folder for an `external` bundle; leave it out to keep the current one. Must be an absolute path (a path starting with `~` is expanded to your home folder). |
| `entryFile` | Optional. The file the agent reads first, e.g. `AGENTS.md`. |
| `clearLegacyPromptTemplate` | Optional. `true` also clears the agent's old inline prompt template. |
| `requireExistingEntry` | Optional. Only applies to `external` bundles. `true` makes Paperclip check that the folder and its entry file already exist before it creates or copies anything. |

By default, pointing an agent at an external folder is forgiving: Paperclip creates the folder if it's missing, copies the agent's current files into it if it's empty, and writes an entry file if there isn't one. That's handy for a fresh folder, but a typo in the path quietly gives you a duplicate bundle in the wrong place, and the agent reads from that copy from then on.

Send `requireExistingEntry: true` when you mean "use the files that are already there". If the folder doesn't exist, the request fails with `422` and `No directory exists at <rootPath>`. If the folder exists but the entry file doesn't, it fails with `422` and `<entryFile> was not found in <rootPath>`. Either way, nothing is created and the agent's settings stay as they were.

```bash
curl -s -X PATCH http://localhost:3100/api/agents/{agentId}/instructions-bundle \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "external",
    "rootPath": "/srv/agents/release-writer",
    "entryFile": "AGENTS.md",
    "requireExistingEntry": true
  }'
```

### Reading files

`GET /api/agents/{agentId}/instructions-bundle/file?path=AGENTS.md`

The `path` query parameter is required. The response includes the file's `content` and its `contentHash` — keep the hash, because you need it to save or delete the file. It can also include `createdAt` or `updatedAt` when Paperclip knows when the file was last saved, so treat both as optional.

For a managed bundle, add `download=true` to stream the raw bytes as an attachment instead. Use this for binary files, or files too large for the editor:

```bash
curl -s -o notes.png \
  "http://localhost:3100/api/agents/{agentId}/instructions-bundle/file?path=notes/diagram.png&download=true" \
  -H "Authorization: Bearer <token>"
```

### Saving files

`PUT /api/agents/{agentId}/instructions-bundle/file`

| Field | Notes |
|---|---|
| `path` | File path inside the bundle, e.g. `AGENTS.md` or `notes/today.md`. |
| `content` | The full text content, up to 1 MiB. |
| `baseHash` | The `contentHash` you read. Send `null` when you're creating a new file. Required for the entry file and for managed bundles. |
| `clearLegacyPromptTemplate` | Optional. `true` also clears the agent's old inline prompt template. Needs permission to manage the instructions path. |

Saves are guarded against lost updates: if the file changed since you read it, the save is rejected with `409 Conflict` and nothing is written. Read the file again, reapply your change, and retry with the new hash. A save with no `baseHash` returns `422` for the entry file in any bundle mode, and for any file in a managed bundle.

```bash
curl -s -X PUT http://localhost:3100/api/agents/{agentId}/instructions-bundle/file \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "path": "AGENTS.md",
    "content": "You are the CTO. You own technical direction and the engineering team.",
    "baseHash": "<contentHash from your last read>"
  }'
```

To delete a file from a managed bundle, pass the same hash as a query parameter: `DELETE /api/agents/{agentId}/instructions-bundle/file?path=notes/old.md&baseHash=<contentHash>`. The entry file can't be deleted.

### Storage limits

Managed bundles accept regular files and directories, including binary files. Symlinks and special files are rejected. The instruction entry remains a valid UTF-8 file of at most 1 MiB; other persisted files can use the larger per-file limit below.

A managed folder holds up to 100,000 files and folders, 256 MiB per file, and 2 GiB in total. An API save that would go over a limit returns `422` and leaves the saved files unchanged. When a *run* goes over, its folder changes aren't saved; the run's save receipt reports `AGENT_FILES_LIMIT_EXCEEDED`, and the run detail shows a storage warning. The agent keeps running either way.

Run synchronization saves only changed or deleted files. If separate runs or a browser save modify the same path, the last completed synchronization wins. Unchanged files remain intact. Current bytes live under `<paperclipInstanceRoot>/companies/<companyId>/agents/<agentId>/instructions/`, so include the instance filesystem in your backup as well as the database. Temporary working copies are cleaned up when their session stops and provide no new revision history.

Implementation reference: [file store](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/server/src/services/agent-file-store.ts), [managed directory path](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/server/src/services/agent-instructions.ts), and [instruction entry validation](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/server/src/services/agent-instruction-files.ts).

### Instruction history

`GET /api/agents/{agentId}/instructions-bundle/history?path=AGENTS.md&cursor={id}`
`GET /api/agents/{agentId}/instructions-bundle/revision/{revisionId}?path=AGENTS.md`
`GET /api/agents/{agentId}/instructions-bundle/diff?from={id}&to={id}&path=AGENTS.md`

Saves of a managed bundle's files show up in its history, whether they came from the board, the API, or an agent's tool. `history` returns `{ revisions, nextCursor }`, newest first, up to 50 at a time; pass `nextCursor` back as `cursor` for the next page. Leave out `path` to use the agent's entry file.

Each entry carries `actorAgentId`, `actorUserId`, `responsibleUserId`, the run (`sourceRunId`), `source`, and `createdAt`. Simply reading a file never makes you its writer.

A history entry's `id` is either a revision from before agent files arrived or a save record. `revision` and `diff` accept either, plus the ID of the current content, which `GET .../instructions-bundle/file` reports as the file's revision. A malformed ID returns `422`, and one that isn't in this file's history returns `404`. A save record doesn't keep its own content, so reading a save whose content has since changed returns `404` with code `INSTRUCTION_REVISION_CONTENT_NOT_RETAINED`. The save itself stays in the history list.

### Older revision and conflict routes

`GET /api/agents/{agentId}/instructions-bundle/history`
`GET /api/agents/{agentId}/instructions-bundle/revision/{revisionId}`
`GET /api/agents/{agentId}/instructions-bundle/diff?from={revisionId}&to={revisionId}`
`POST /api/agents/{agentId}/instructions-bundle/restore`
`GET /api/agents/{agentId}/instructions-bundle/candidates`
`POST /api/agents/{agentId}/instructions-bundle/candidates/{runId}/resolve`

The first three are the current history routes described in [Instruction history](#instruction-history). The rest exist for compatibility with instances that saved instruction revisions before agent files arrived. `restore` takes `path`, `revisionId`, and `baseRevisionId`. The `candidates` routes list and resolve edits preserved from older instruction-only sessions; `resolve` takes `baseRevisionId` and `content`.

Notes:

- `PATCH /api/agents/{agentId}/instructions-path` is board-only and needs `agents:configure`. `PATCH /api/agents/{agentId}/instructions-bundle` needs `agents:configure` too, or, for an agent, `agents:suggest-changes` with an accepted change. Being the target agent or its manager isn't enough.
- An agent can read its own files and save its own entry file within what its responsible user is currently allowed to do. Saving or deleting its other files through these routes needs `agents:configure`, or `agents:suggest-changes` with an accepted change. Reading another agent's files and instruction history needs `agents:read`, `agents:configure`, or `agents:suggest-changes`. Saving them or restoring a revision needs `agents:configure`, or `agents:suggest-changes` with an accepted change.
- Agents need a current responsible user to read instruction files, including their own.
- A [low-trust](../../administration/trust-and-low-trust-review.md) agent can't save its own instructions from ordinary work. The exception is an edit its user asks for directly in their own Agent Chat — see [Instruction edits from your own chat](../../administration/trust-and-low-trust-review.md#instruction-edits-from-your-own-chat).
- Relative instructions paths require `adapterConfig.cwd`.
- External bundles keep their existing behaviour, apart from the entry file, which always needs `baseHash`. `download=true` and the other `baseHash` rules above apply to managed bundles.

---

## Claude Login

`POST /api/agents/{agentId}/claude-login`

This is board-only and only works for `claude_local` agents.

---

## Claude subscription login (setup-token)

Instead of pasting an `ANTHROPIC_API_KEY`, a company owner can log Claude in with a Claude subscription using a **setup-token** flow. The flow is company-and-environment scoped (on a sandbox environment you don't need an agent, so you can run it during a hire before any agent exists), and the server derives the owner from the authenticated actor. When the environment is a plugin environment that hosts sign-in on an existing agent computer, also send `agentId` to choose that computer; the rules and errors match [adapter device login](./adapters.md#adapter-device-login). The chosen agent doesn't become the token's owner.

| Route | Purpose |
|---|---|
| `GET /api/companies/{companyId}/claude-oauth-token-status` | Read whether a stored Claude OAuth token exists for the authenticated owner. Returns only the secret id and latest version — never a token. A missing or foreign value returns the same fixed `404`. |
| `POST /api/companies/{companyId}/setup-token-login-sessions` | Start a login session. Body: `{ "environmentId": "<uuid>", "adapterType": "claude_local", "agentId"?: "<uuid>", "overwrite"?: { … } }`. Returns `201`. |
| `GET /api/companies/{companyId}/setup-token-login-sessions/active` | Rediscover the caller's own active session without a session id — handy after a browser reload with no local state. Returns the panel mode and the one-time prompt (plus `agentId` when the session targets an agent computer), sent with `Cache-Control: no-store, private`. A non-owner, a foreign company, or no active session all return the same fixed `404`. |
| `GET /api/companies/{companyId}/setup-token-login-sessions/{sessionId}` | Read the session status. |
| `GET /api/companies/{companyId}/setup-token-login-sessions/{sessionId}/prompt` | Read the one-time login prompt (the authorization URL to open in a browser). |
| `POST /api/companies/{companyId}/setup-token-login-sessions/{sessionId}/code` | Submit the code the browser hands back. Body: `{ "browserCode": "…" }`. |
| `POST /api/companies/{companyId}/setup-token-login-sessions/{sessionId}/completion` | Read the completion claim. Returns the non-secret `storedSessionId` — never a token. |
| `POST /api/companies/{companyId}/setup-token-login-sessions/{sessionId}/cancel` | Cancel the session. Idempotent: a missing, terminal, or foreign session id all return `200`, so the route never confirms a session exists. |

Two things to know:

- **No response ever carries a token.** The completion returns only the opaque `storedSessionId` claim; the stored value lives in the company's secrets.
- **The prompt, code, and completion calls require a confidential transport.** Over a non-confidential connection the guard returns `403` — these steps move the login material, so they refuse to run in the clear.

---

## Managed and Remote Agent Profiles

Not every agent runs from an editable adapter config. Sometimes an operator qualifies a fixed backend once — a Claude Managed Agent, or a remote runner such as AWS Bedrock AgentCore — and stores it as a company-scoped **profile**. Runtime inputs then copy the immutable resource identity from the profile row instead of trusting an agent's own adapter config. Credentials never live in the profile itself: managed profiles link a company secret by id, and remote profiles carry no credential at all.

Both profile APIs are board-only and company-scoped, and both `POST` routes upsert (keyed by `profileKey`) and return `201`.

### Managed agent profiles

`GET /api/companies/{companyId}/managed-agent-profiles`
`POST /api/companies/{companyId}/managed-agent-profiles`

The request body accepts:

| Field | Notes |
|---|---|
| `profileKey` | Company-unique key for the profile. |
| `displayName` | Human-friendly label. |
| `anthropicAgentId` | The managed agent's immutable public id. |
| `agentVersion` | The qualified agent version. |
| `environmentId` | The managed environment id. |
| `defaultModel` | Model id. Defaults to `claude-sonnet-5`. |
| `defaultMaxListCostUsd` | Per-list cost ceiling in US dollars. Defaults to `1` and must be positive; the server stores it internally as `defaultMaxListCostCents`. |
| `apiKeySecretId` | Id of the company secret that holds the API key. The credential stays in the secret store. |
| `enabled` | Whether the profile is active. Defaults to `false`. |
| `retentionAcknowledged` | Whether the operator has acknowledged data retention. Defaults to `false`. |
| `qualification` | Free-form qualification-evidence object. |

The stored profile also exposes `service` (always `anthropic_managed_agents`), `betaVersion`, `qualifiedAt`, `qualifiedRevision`, and the usual timestamps. A profile can only be qualified/enabled once its qualification is attested. Upserts are logged as `managed_agent_profile.upserted`.

### Remote agent profiles

`GET /api/companies/{companyId}/remote-agent-profiles`
`POST /api/companies/{companyId}/remote-agent-profiles`

The list route accepts an optional `?service=` filter. The request body accepts:

| Field | Notes |
|---|---|
| `profileKey` | Company-unique key for the profile. |
| `displayName` | Human-friendly label. |
| `service` | Remote runner service. Currently only `aws_bedrock_agentcore_harness` is accepted. |
| `configuration` | Service-specific configuration object. |
| `enabled` | Whether the profile is active. Defaults to `false`. |
| `retentionAcknowledged` | Whether the operator has acknowledged data retention. Defaults to `false`. |
| `qualification` | Free-form qualification-evidence object. |

AWS AgentCore authenticates through the runner environment's workload identity, so the profile stores no credential. Sending a `credentialSecretId` is rejected with `422 Unprocessable Entity`, and an unsupported `service` value is rejected the same way. The stored profile also exposes `qualifiedAt`, `qualifiedRevision`, and timestamps. Upserts are logged as `remote_agent_profile.upserted`.

---

## Common Edge Cases

- Agent shortname lookup without company context returns `422 Unprocessable Entity`.
- A shortname collision returns `409 Conflict`.
- Updating `permissions` through the main update route returns `422`.
- Creating a key for a terminated or pending approval agent returns `409`.
- Pause and resume are not available for terminated agents.
- A heartbeat-run route called with a run ID that isn't a valid UUID returns `400 Bad Request` (`Invalid heartbeat run ID`).
- Wakeup can be skipped even when the request is accepted, especially when policy or execution state blocks it.
