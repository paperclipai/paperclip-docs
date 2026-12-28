---
paperclip_version: v2026.1207.0
seo_title: How Connector Access Works
seo_description: Which access controls apply depends on the kind of connector. This explains the four gates on tool connections, and what governs channels and models.
---

# How connector access works

Connecting a service and letting an agent use it are not the same act. Paperclip separates them — but **how** it separates them depends on what kind of connector you are looking at. Start here.

## First: which kind of connector is this?

Four shapes, with genuinely different controls. Reading the wrong section is the most common way to end up with a wrong expectation.

| Shape | Examples | What governs access |
| --- | --- | --- |
| **App tools** | Notion, Jira, Stripe, Supabase | The four gates below. This is the majority of the catalog and the rest of this page is about it |
| **Messaging channels** | Slack chat, Discord, Telegram, Microsoft Teams, iMessage Photon, GitHub Code Review Bot, AgentMail | **No action list and no per-action switches.** Reach is where the app is installed and which senders are linked. See the connector's own page |
| **Model providers** | Anthropic, OpenAI, OpenRouter, Grok | **No tools at all.** These supply the credential a model runs on. There is nothing to permit; what matters is credential sharing, the responsible user, and agent eligibility. See [Anthropic](anthropic.md) for the full rule |
| **Mixed purpose** | [GitHub](github.md), [Slack](slack.md) | Two separate connections with separate credentials — one tool, one channel. Each follows its own row above |

> **Warning:** Do not carry an assumption across rows. "Set the writes to Ask first" is meaningless on a channel or a model connection, and a channel's reach cannot be narrowed from the **Permissions** tab.

### The control channels do have

Channels have no action switches, but they are not ungoverned. Each one has an **Access** tab with **External identity access**, and one toggle on it decides what happens when someone Paperclip does not recognize sends a message:

| **Allow unlinked people** | Effect |
| --- | --- |
| **On** | The sender is a restricted guest. Their tasks run only with an isolated workspace and sandbox environment, and Paperclip refuses the request when that is unavailable. Guests cannot approve, hire, spend, manage access, or reassign agents |
| **Off** | Only senders linked to a Paperclip person can start work |

Linked identities act as their current Paperclip user, with that person's permissions.

[iMessage Photon](imessage-photon.md) is the exception: it does not permit unlinked senders at all, so linking there is a required setup step rather than a policy choice.

## The four gates on a tool connection

The rest of this page describes **app tool** connections. They separate access into four decisions, made at different moments by different people, and every tool call is checked against all four.

```txt
      credential                   who it belongs to              which agents           which actions
  ┌──────────────────┐         ┌──────────────────────┐      ┌──────────────────┐   ┌──────────────────┐
  │ the connection   │────────▶│ the grant            │─────▶│ agent access     │──▶│ action           │
  │ token or key,    │         │ personal, org, or    │      │ any agent, or    │   │ Allowed /        │
  │ server URL,      │         │ dedicated to one     │      │ just the ones    │   │ Ask first /      │
  │ transport        │         │ agent                │      │ you pick         │   │ Off              │
  └──────────────────┘         └──────────────────────┘      └──────────────────┘   └──────────────────┘
```

A call has to clear all four gates. Holding the credential is not enough; being an allowed agent is not enough.

## The connection

The connection is the stored credential plus everything needed to reach the service: the transport, the server URL, and how it authenticates (`oauth`, `api_key`, or `none`). Tool connections use `mcp_remote`, `rest_api`, or `local_stdio`; the `chat_sdk` and `runtime_auth` transports belong to the channel and model shapes above, which is why the action gate does not apply to them.

Each connection carries a company-scoped identity — a `uid` like `google-sheets/finance-sheet-1a2b3c4d` — that survives renaming. That identity is what the rest of Paperclip references, which is why renaming a connection in the UI never breaks a policy pointed at it.

Secrets are never part of the connection record you can read back. Credential values are stored as secrets and referenced; the API returns metadata.

## The grant: who the credential belongs to

A grant answers "whose account is this?". There are three kinds you choose between in setup, and a fourth, the team grant, described below the table. Available choices and UI labels depend on the connector and method; the table describes the data model, not options offered by every setup screen:

| Setup choice | Grant kind | Credential policy | What it means |
| --- | --- | --- | --- |
| **Just me** | `user` | `per_user` | Your account. Agents use it only for runs where you are the responsible person. |
| **Any human in the organization** | `organization` | shared | One account for the company. Eligible agents use it for runs whose responsible person is in the credential's human audience. |
| **A dedicated account for an agent** | `agent` | `per_agent` | An account that belongs to one agent and is always used by that agent, regardless of who started the run. |

A grant you read through the API can also have the kind `team`: the credential belongs to a [team](../experimental/teams.md). For an agent's run with a responsible person, Paperclip uses a team grant only when both the agent and that person are on the team.

You do not have to answer this before you connect. Setup states the identity it will use in one line above the main button, and **Change** opens these choices. A new connection starts on the organization identity when the method allows it; a method that only supports personal or dedicated-agent access starts on one of those. When an agent asked for the connection from a task, setup starts on **Just me** and on that agent alone.

Creating a personal connection is available to any active member. Creating an organization or dedicated-agent grant is a manager operation — Paperclip rejects the request with *"Only a connection manager can share this credential with the organization"* if you lack the permission, and it enforces that on the server rather than trusting the browser.

AgentMail is a setup exception: its new key defaults to everyone in the company and only the selected inbox owner. Reusing a key retains its existing grants.

An organization grant has its own human audience, set on the connector's identity card: **Any human in the company**, or **Humans I pick** with a named member list. That audience governs which people's runs the shared credential will back.

### Scopes recorded on a sign-in grant

When you connect with a provider sign-in, the grant also records the OAuth scopes. Not every provider says what it actually granted, so the record notes where the list came from. If you read grants through the API, look under `providerTenant.oauth`:

- `scopeSource: "provider"` — the provider stated these scopes when it issued the token.
- `scopeSource: "requested_fallback"` — the provider said nothing, so the list is only what Paperclip asked for. Treat it as unknown, not as proof of a narrow grant.
- `requestedScopes` — what Paperclip asked for on this grant.
- `unrequestedScopes` — scopes the provider stated that Paperclip never asked for. Empty unless the provider reported more.

These fields are a record, not a control. A scope list does not decide which actions an agent may call — action permissions do, as described below. Grants made before this record existed keep their scope list without a source.

[Use separate accounts for people and agents](separate-accounts.md) walks through choosing between them.

## Agent access: which agents may use it

Independently of the grant, each connection says which agents may use it at all. Two options, under **Which agents can use this connection?** — behind **Change** while you connect, and on the **Permissions** tab afterwards:

- **Any agent** — *"Available across your company."*
- **Just agents I pick** — *"Available only to selected agents."* You then choose the agents.

New tool connections default to `all_agents`, whether you start from **Plugins** or from a connection card on a task. On a card you can narrow the list, but the agent that asked has to stay on it; otherwise setup stops with *"Include the requesting agent or choose all agents to continue this task."* Reusing an account you already connected from a card adds the requesting agent's access. AI account and inbox setup stay scoped to the agent that asked. Methods and saved connections can carry more specific access. Changing this list updates what those agents can actually reach in the same save. None of this bypasses approval: creating the connection is itself an authorized, audited operation, and every individual action still has its own permission.

For a dedicated agent identity the question narrows to *"Which agent owns this GitHub account?"* — the identity and the agent are the same decision.

## Saved connection guidance

Some connections also contribute editable instructions to an eligible agent's task context. The five experimental memory providers include defaults; saved instructions can be used with other connections too.

Guidance never grants access or removes an approval requirement. Turning it off retains tool access, and a connection must still have an accessible tool and current grant before its enabled guidance is delivered. See [Saved connection instructions](connection-instructions.md).

## Action permission: which calls are allowed

Once connected, Paperclip reads the service's action list and gives each entry one of three states:

| State | Meaning in the UI |
| --- | --- |
| **Allowed** | *"Runs without approval."* |
| **Ask first** | *"A human must approve each call."* |
| **Off** | *"Agents cannot run this action."* |

Every discovered action is also classified by risk, which is what "set all writes to Ask first" operates on:

- **read** — no known mutation.
- **write** — creates or changes something.
- **destructive** — deletes, removes, or is otherwise not reversible. An explicit `destructiveHint` annotation from the provider forces this classification.

Classification is deliberately conservative for providers with broad, fast-moving catalogs. PostHog is the clearest example: an unannotated PostHog tool is treated as a **write**, not a read, because silently assuming "read" for an unknown tool is the failure mode worth avoiding. Its `exec` tool is hard-classified **destructive**.

One family of connectors has a limit that no permission setting can widen:

**Google Workspace** connectors — Gmail, Drive, Docs, Sheets, Slides, Calendar, Chat, People, and Workspace Search — are limited to the reviewed read and write operations of the capability group you connected. A tool Google adds that is not on the reviewed list is switched off rather than allowed by default.

This is why [Gmail](gmail.md) cannot send. Its draft group requests Google's `gmail.compose` scope, which does permit sending at Google's end, but the reviewed write list for that group contains exactly one operation, `create_draft`. The credential could send; the connector will not offer it. The same mechanism is why [Google Drive](google-drive.md) can copy and create files but has no delete or share operation.

[Set action permissions](action-permissions.md) is the how-to.

## When an Ask-first call happens

An agent calling an **Ask first** action does not get an error and does not get the result. The call becomes an action request, and the agent waits.

You answer it from the **Review** tab on the connection's page, where it shows as **Waiting for your OK**, or from the company-wide **Reviews** page, which opens from the shortcut at the top of **Plugins**. Three answers:

- **Allowed once** — the call runs this time, and nothing else changes.
- **Always allowed** — the call runs, and Paperclip creates a **trust rule** so matching calls stop asking. This answer isn't offered for a destructive action.
- **Declined** — the call does not run.

Trust rules are visible and revocable afterwards. [Answer a connector review request](review-requests.md) covers the flow from both sides.

## The one exception worth knowing

Per-tool **Ask first** governs tool calls that go through Paperclip's tool gateway. It does not govern a shell.

When a GitHub connection is bound to an agent as a dedicated identity, that identity is also handed to the run's shell. Paperclip states this plainly at the moment you change a GitHub permission: *"Shell Git and gh use this account for the run and are not constrained by per-tool Ask-first controls."* An agent that can run `git push` or `gh pr merge` in its workspace is limited by what the GitHub account can do, not by the connector's action switches.

This is not a general sandbox claim, and it is not a claim in the other direction either. Nothing about it says other connectors are sandboxed, and human approval of a tool call is a different thing from a code review on a pull request. [GitHub](github.md) has the detail.

## When an agent sets up a connection for you

You don't have to click through every setup step yourself. When you ask an agent to connect something, it can do most of the work on its own task: find the right connector, create or resume the saved setup, choose which agents get it, adjust profiles and policies, run a test call, and check on running tool processes. This covers tool connections, chat endpoints, email inboxes, and AI accounts.

For a tool connection, Paperclip steers the agent to do this when your latest message opens by asking to set up that app, for example "Please hook up Linear". If you ask how to connect an app you haven't saved a connection for yet, the agent answers with a link to its setup page. If you ask for something that needs an app you haven't connected, such as "Read my Notion", the agent shows you a setup card on the task, and you can connect or decline. In both cases Paperclip tells the agent not to create a connection or a saved draft on its own. [Connection Intents](../reference/api/connection-intents.md#setup-card-setup-link-or-setup-by-the-agent) has the details.

The agent does this with **delegated authority**. It always acts for the run's responsible user — the person the work is for — and never reaches further than that person could. Every change has to pass two checks:

1. **The agent holds the matching permission key.**
2. **The responsible user could make the same change themselves.** If you can't, the agent working for you can't either.

| What the agent is doing | Key the agent needs | What the responsible user needs |
| --- | --- | --- |
| Creating, editing, reconnecting, or removing a connection | `tools:manage_connections`, plus `tools:manage_profiles` when the request also sets who can use it (its agents, installs, access, or ownership) | `tools:manage_connections`, or it's a connection they created or their own personal one. When the request also sets who can use it, they also need `tools:manage_profiles` (an Owner or Admin can rely on `tools:admin` instead) unless it's their own connection |
| Changing profiles, company tool policies, or trust rules | `tools:manage_profiles` | `tools:manage_profiles` (an Owner or Admin can rely on `tools:admin` instead) |
| Choosing which agents a connection is installed on | `tools:manage_profiles` and `tools:manage_connections` | `tools:manage_connections`, plus `agents:configure` and access to the connection. When the change adds or removes the company-wide install, they need `tools:manage_profiles` (an Owner or Admin can rely on `tools:admin` instead) in place of `agents:configure` and connection access. None of these keys is needed for a connection they created or their own personal one |
| Running a test call | `tools:use` | `tools:use` or `tools:manage_connections` |
| Stopping or restarting a tool runtime | `tools:manage_runtime` | `tools:manage_runtime` |
| Reading a connection's activity or the gateway audit | `tools:view_audit` | `tools:view_audit` |
| Creating or changing a named MCP gateway or its tokens | `tools:manage_connections` | `tools:admin` |

When a change reaches other agents — installing a connection on them, or binding a profile that applies to them — both the acting agent and the responsible user also need permission to configure each of those agents. [Roles & Permissions](../administration/roles-and-permissions.md#the-permission-keys) explains the keys.

### How an agent gets this authority

New standard agents already hold `tools:manage_connections`, `tools:manage_profiles`, `tools:use`, `tools:manage_runtime`, and `tools:view_audit` when they're created or their hire is approved. Low-trust agents and managed built-in agents don't get them, and existing agents aren't backfilled, so grant the keys yourself to any other agent you want helping with setup.

To keep an agent on a short leash, scope the grant. A connection-setup grant can be limited by `connectionId`, `profileId`, `gatewayId`, `provider`, `purpose`, or `operation`, and a request outside that scope is refused. The [Agents API](../reference/api/agents.md#grant-scope) covers grant scopes.

### Where delegated authority stops

Even with the keys, Paperclip refuses connection changes when:

- The run has no responsible user, or that person is no longer an active member.
- The agent is paused, terminated, or still waiting for hire approval.
- The run no longer owns its task — it was reassigned, finished, or cancelled.
- The task is in Ask or Plan mode. The agent can still read the setup, but not change it.
- The run is a skill test, or uses a skill-test or task-bridge key.
- The run is under the [low-trust review preset](../administration/trust-and-low-trust-review.md).

An agent also can't give a personal credential to anyone but its responsible user, or use someone else's personal connection.

### The steps that stay with you

An agent never signs in for you. When setup reaches something only a person can do — signing in to the provider, approving consent, entering a secret, or confirming an identity — the agent saves its progress and hands just that step to the responsible user. The link it gives you is a relative link to the saved setup, so it opens on the same Paperclip address you're already using, and you start the provider sign-in from your own browser session. For a chat setup you'll see a card on the task that reads *"Complete the human sign-in step in the saved setup. Your task continues when the connection is ready."*, with **Continue authentication** and **Not now**. If the agent picked Google Workspace services, they're already selected when you open the sign-in.

The same goes for tokens on a named MCP gateway. An agent can create a client token for you, and revoke one, but it never sees the token's value — so it can't paste it into a chat by mistake. Instead it links you to the gateway's **Tokens** tab, where the token waits under **Waiting for you to reveal**. Click **Reveal token**, copy the value, and give it to your client. You can reveal each token only once, and only you — the person the agent was working for — can reveal it. If the new token replaces an old one, keep the old one until the client works on the new value, then revoke the old one on the same tab. The [Tool Gateway reference](../reference/api/tool-gateway.md#who-receives-the-token-value) has the details.

Some actions are still yours alone, whatever keys an agent holds. Approving or declining an **Ask first** call, typing the browser code for a local AI sign-in, linking your own GitHub identity to a chat endpoint, and replaying or resolving chat deliveries all need a signed-in person.

## Where this is enforced

Access decisions resolve at call time, not at setup time. The tool gateway holds the effective policy for an agent — the connection's own settings, plus any tool profiles and company tool policies that apply — and decides allow, ask, or deny before the request reaches the provider. Changing a permission takes effect on the next call; it does not require reconnecting.

> **Note:** Custom `tools:use` permission grants — the stored per-agent or per-person kind, not the connection identities described above — are enforced exactly as written. A grant whose `scope.allow` list names a different tool, connection, or application doesn't cover the call, and a grant with an unrecognised selector or a malformed restriction covers nothing. A broad grant, such as the unscoped `tools:use` that new standard agents receive, also doesn't turn on an action that a connection's own settings leave **Off** for an agent those settings apply to. Review custom grants after upgrading: if an agent loses a tool it used before, check its grant first. The [Tool Gateway reference](../reference/api/tool-gateway.md#explicit-tool-grants) lists the matching rules.

## Related

- [Connectors](../connectors.md)
- [Share a connector with people and agents](share-access.md)
- [Set action permissions](action-permissions.md)
- [Tool Gateway](../reference/api/tool-gateway.md)
- [Prompt injection prevention](prompt-injection-prevention.md)
- [Trust and low-trust review](../administration/trust-and-low-trust-review.md)

## Sources

- [Connection setup](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/features/connections/ConnectionSetupFlow.tsx) — one-screen access choices and setup behavior.
- [Remote MCP setup](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/features/connections/remote-mcp/RemoteMcpConnectionSetup.tsx) — provider-specific connection controls.
- [Connection grant type](https://github.com/paperclipai/paperclip/blob/abbd88007f059dbadbd3f266febf264577b6ee78/packages/shared/src/types/tool-access.ts) — recorded OAuth scopes and their source.
- [Connection management policy](https://github.com/paperclipai/paperclip/blob/cff331f6ca0a652b5e41641c68dfa5fa584c22ae/server/src/services/connection-management-policy.ts) — the permission key behind each connection-setup action.
- [Connection management checks](https://github.com/paperclipai/paperclip/blob/cff331f6ca0a652b5e41641c68dfa5fa584c22ae/server/src/services/connection-management.ts) — the responsible-user, task, and target-agent checks an agent's changes pass.
