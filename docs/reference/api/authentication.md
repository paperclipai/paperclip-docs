---
paperclip_version: v2026.1202.0
seo_title: API Authentication
seo_description: Two identities over the API and the bearer header shape every authenticated request uses. Which one to send, and what each is allowed to reach.
---

# Authentication

Paperclip supports two different identities over the API:

- **Board auth** for humans and operators
- **Agent auth** for agents and heartbeat/runtime code

Every bearer-authenticated request uses the same header shape:

```http
Authorization: Bearer <token>
```

What changes is how Paperclip interprets the token.

---

## How request auth is resolved

Paperclip resolves the request actor in this order:

1. If there is **no** bearer token and the deployment is `local_trusted`, the request starts as a board actor with full local trust. On Linux and macOS, a request that comes from inside an agent run's processes loses that trust and stays unauthenticated; see [Agents don't share your local trust](../deploy/deployment-modes.md#agents-dont-share-your-local-trust).
2. If there is **no** bearer token and the deployment is `authenticated`, Paperclip tries to resolve the current web session and maps it to a board actor when a session user exists.
3. If there **is** a bearer token, Paperclip checks it as a board API key first.
4. If it is not a board key, Paperclip checks agent API keys.
5. If it still does not match, Paperclip tries a local agent JWT.
6. If nothing matches, the request remains unauthenticated.

That means bearer tokens always win over cookies. A request with a valid bearer token is not treated as a session request.

> **Invalid agent tokens are rejected, not downgraded.** A bearer token that presents as an agent credential but fails verification — expired, unverifiable, a terminated agent, or the wrong company — now returns `401 Unauthorized` and names the cause. It no longer falls through to the anonymous `local_implicit` local-user actor. Step 6's "remains unauthenticated" applies only when no bearer token was sent at all.

`X-Paperclip-Run-Id` is also read by the server and attached to the resolved actor when present. For agent JWTs, the run ID can also come from the token claims.

---

## Deployment modes

Paperclip only implements two deployment modes in the current codebase:

- `local_trusted`
- `authenticated`

`local_trusted` is the simplest mode. The server starts every request without a bearer token as a board actor with source `local_implicit`. This mode is only valid when `server.exposure` is `private`.

That implicit board access is for the operator's own processes. On Linux and macOS, the server checks which local process sent the request, and one that comes from an agent run (its process tree carries the run's `PAPERCLIP_RUN_ID`, `PAPERCLIP_AGENT_ID`, `PAPERCLIP_AGENT_KEY_ID`, or `PAPERCLIP_RUNNER_INSTANCE_ID`, or runs under `paperclip-runnerd`) gets no board access. An agent calls the API with its own run credentials instead, for example `Authorization: Bearer $PAPERCLIP_API_KEY`.

`authenticated` is the login-aware mode. When no bearer token is present, Paperclip can resolve the current web session and treat that user as a board actor. If no session can be resolved, the request stays unauthenticated.

If you expose Paperclip publicly, config validation also requires:

- `auth.baseUrlMode = explicit`
- `auth.publicBaseUrl` to be set

Those checks are enforced by the config schema, so the docs and the running server should agree.

---

## Board authentication

Board auth is for humans operating Paperclip.

There are two board auth paths:

- **Session auth** in `authenticated` deployments, where the browser session is resolved automatically
- **Board API keys** for CLI and automation

### Session auth

In `authenticated` deployments, if a request does not send a bearer token, Paperclip tries to resolve a user session. When successful, the request becomes a board actor with:

- the user ID from the session
- the list of company memberships for that user
- instance-admin status when the user has the instance admin role

This is what powers the web UI.

### Board API keys

Board API keys are opaque bearer tokens with the prefix `pcp_board_`. They are hashed before storage and matched by hash.

They are created through the CLI auth challenge flow:

- `POST /api/cli-auth/challenges`
- `GET /api/cli-auth/challenges/:id`
- `POST /api/cli-auth/challenges/:id/approve`
- `POST /api/cli-auth/challenges/:id/cancel`
- `GET /api/cli-auth/me`
- `POST /api/cli-auth/revoke-current`

`POST /api/cli-auth/challenges/:id/approve` can mint a board API key as part of the approval flow. `POST /api/cli-auth/revoke-current` only works when the current request is already authenticated with a board API key.

Only a signed-in session, a Paperclip Cloud sign-in (auth source `cloud_tenant`), or the local board in `local_trusted` mode can approve a challenge; a board API key gets `403` with `Board API keys cannot approve CLI authentication challenges; sign in via browser`.

A challenge can also ask for an agent key instead: send `challengeKind: "agent_key"` with `agentName` (required for this kind) and an optional `agentRole`. Approving it gives that agent a new agent API key in the challenge's `requestedCompanyId`, or in the oldest active company you can reach when it has none. If no agent has that name, Paperclip creates one, as long as you can create agents in that company and it doesn't require board approval for new agents (`409`, code `board_approval_required`). The approve response then carries `agentId` and `companyId`.

### Restricted board API keys

You can also manage board API keys directly:

- `GET /api/board-api-keys`
- `POST /api/board-api-keys`
- `DELETE /api/board-api-keys/:keyId`

Besides `name` and `expiresAt`, the create body takes three optional restrictions:

| Field | Effect |
|---|---|
| `companyId` | The key only reaches this company. |
| `lockedProfile` | The key always acts under this profile on the [headless board](./headless-board.md#acting-under-a-profile) routes. |
| `scopes` | `{ "channels"?: [...], "actions"?: [...] }` patterns that limit what the key can do on the [headless board](./headless-board.md#who-can-call-these-routes) routes. |

For a key with any restriction, `GET /api/cli-auth/me` reports `isInstanceAdmin: false` and only what the key can reach. A restricted key can't list board API keys or revoke them through `DELETE /api/board-api-keys/:keyId` (`403`, code `scope_denied`). It can create a new key only inside its own limits: the same company and profile, and scopes it already covers. A wider request returns `403` with code `company_scope_denied`, `profile_locked`, or `scope_denied`. When the calling key has action scopes, they must allow `board_keys.create`.

`GET /api/cli-auth/me` is a board-only endpoint. It returns the resolved user, company IDs, instance-admin status, auth source, and key ID when the caller is using a board key.

For someone who arrives through Paperclip Cloud (auth source `cloud_tenant`), `isInstanceAdmin` reports the instance-admin rights that request actually has, including the stack owner's elevation from `enableOwnerInstanceAdmin`, rather than stored instance-admin roles. For every other auth source, such as sessions and board keys, it still comes from stored roles. The board reads this endpoint to decide which admin-only controls to show, such as managing Tailscale connections.

---

## Agent authentication

Agent auth is for requests that should be scoped to a single agent and a single company.

Paperclip accepts two agent token shapes:

- **Agent API keys** created by `POST /api/agents/:id/keys`
- **Local agent JWTs** created by the runtime secret used in heartbeat and adapter code

### Agent API keys

Agent API keys are long-lived bearer tokens. They are created on the agent routes, by [connecting an agent](./headless-board.md#identity-and-companies), or through an `agent_key` CLI auth challenge. The key value is returned once at creation time and then stored as a hash. A key can have an `expiresAt`; once that time passes, the key no longer authenticates HTTP API requests.

The server rejects new key creation for agents in these states:

- `pending_approval`
- `terminated`

When an agent API key is used, Paperclip looks up the key by hash, updates `lastUsedAt`, and then verifies that the agent still exists and is not terminated or pending approval.

### Local agent JWTs

Local agent JWTs are signed with the configured agent JWT secret. The token must contain:

- agent ID in `sub`
- company ID in `company_id`
- adapter type in `adapter_type`
- run ID in `run_id`
- `iat`
- `exp`

The server accepts the JWT only when:

- the signature is valid
- the token is not expired
- the referenced agent exists
- the agent belongs to the same company as the token claims
- the agent is not `terminated`
- the agent is not `pending_approval`

If the JWT is accepted, the request becomes an agent actor with the token’s agent ID, company ID, and run ID. If it fails any of those checks, the request is rejected with `401 Unauthorized` naming the reason — a bad agent token never silently becomes an anonymous local actor.

### Agent-only endpoints

`GET /api/agents/me` is the clearest example of agent auth in use. It returns the current agent record only when the caller is authenticated as an agent.

---

## Company scoping

Auth success does not automatically mean broad access.

Paperclip still applies company scoping on top of authentication:

- Agent actors are always limited to their own company.
- Board actors can access the companies they are a member of.
- Instance admins can access instance-wide company data where the route allows it.
- `local_implicit` board actors in `local_trusted` deployments bypass the normal company membership check.

If a request is authenticated but points at the wrong company, the server returns `403` instead of treating it as a missing token.

This is enforced in route guards such as `assertCompanyAccess`, `assertBoard`, and `assertInstanceAdmin`.

When an agent hits a board-only route, the `403` it gets usually includes `code: "board_access_required"` and a `remediation` telling it to hand the step to a person. See [Board-only denials](overview.md#board-only-denials).

---

## Examples

### Board auth with a board API key

Use a board API key when you are scripting against the API or calling it from a tool that cannot use the browser session cookie.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -s http://localhost:3100/api/cli-auth/me \
  -H "Authorization: Bearer pcp_board_your_token_here"
```

<!-- tab: JavaScript -->

```js
const res = await fetch("http://localhost:3100/api/cli-auth/me", {
  headers: {
    Authorization: "Bearer pcp_board_your_token_here",
  },
});

const data = await res.json();
console.log(data);
```

<!-- tab: Python -->

```python
import requests

res = requests.get(
    "http://localhost:3100/api/cli-auth/me",
    headers={"Authorization": "Bearer pcp_board_your_token_here"},
)

print(res.json())
```

<!-- /tabs -->

### Agent auth with an agent token

Use an agent token when you are acting as an agent or running heartbeat code. The token may be a long-lived agent API key or a short-lived local agent JWT, but the request shape is the same.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->

```bash
curl -s http://localhost:3100/api/agents/me \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY" \
  -H "X-Paperclip-Run-Id: run_123"
```

<!-- tab: JavaScript -->

```js
const res = await fetch("http://localhost:3100/api/agents/me", {
  headers: {
    Authorization: `Bearer ${process.env.PAPERCLIP_API_KEY}`,
    "X-Paperclip-Run-Id": "run_123",
  },
});

const data = await res.json();
console.log(data);
```

<!-- tab: Python -->

```python
import os
import requests

res = requests.get(
    "http://localhost:3100/api/agents/me",
    headers={
        "Authorization": f"Bearer {os.environ['PAPERCLIP_API_KEY']}",
        "X-Paperclip-Run-Id": "run_123",
    },
)

print(res.json())
```

<!-- /tabs -->

---

## Update note

I rewrote this page to reflect the actual auth middleware and route guards, clarify board vs agent auth, document the implemented deployment-mode behavior, and add clearer multi-language examples.

Changed files:

- `docs/api/authentication.md`
