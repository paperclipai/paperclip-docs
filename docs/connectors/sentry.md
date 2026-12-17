---
paperclip_version: v2026.1207.0
seo_title: Sentry Connector
seo_description: Let agents investigate Sentry errors, releases, and production issues. Organization and project reach, a safe read test, and troubleshooting.
---

# Sentry

Agents can investigate errors in Sentry — reading issues, stack traces, releases, and the context around a production problem.

This is a good connector to give a debugging agent, because the useful work is almost entirely reading.

## Before you connect

- A Sentry account with access to the organization and projects you want agents to investigate.
- If your Sentry organization restricts third-party integrations, an administrator may need to approve the connection first.

## Connect Sentry

1. Open **Plugins**, select **Sentry**, then select **Connect**.
2. Read the access line above the main button. It says who the connection signs in as and which agents can use it. To pick a different identity, narrow the agents, or use another sign-in method, select **Change**.
3. Complete Sentry's browser sign-in and choose the organization when prompted.

Paperclip registers its client with Sentry automatically, so there is nothing to configure in a developer console. This is the quickest path.

### Connect with a user auth token instead

A browser sign-in grant eventually expires, and then the person who signed in has to sign in again. If an agent works unattended — a nightly triage routine, for example — you can connect with a Sentry user auth token instead. It keeps working until you revoke it.

1. In Sentry, create a user auth token in your account settings. Give it these scopes: `org:read`, `project:read`, `project:write`, `team:read`, `team:write`, and `event:write`.
2. In Paperclip, open **Plugins**, select **Sentry**, select **Connect**, and select **Change** on the access line.
3. Under **How do you want to connect?**, choose **Use a user auth token**.
4. Paste the token into **Your Sentry key**. The **Where do I find this?** link opens Sentry's auth token settings.
5. Select **Connect**.

> **Warning:** A user auth token acts as the Sentry user who created it. Every agent with access to this connection reaches what that person can reach, and Paperclip cannot add scopes to a token after the fact — if you missed one, create a new token. Consider creating the token from an account whose team membership matches what agents should see.

## Choose access

> **Note:** The connector's definition mentions organization, project, and environment scope, but those are descriptive — Paperclip does not enforce a project or environment filter on top of what Sentry grants. If an agent should only see one project, authorize with an account whose team membership is limited to it.

Most Sentry work is reading. Issue mutations — resolving, ignoring, assigning, deleting — change what your on-call engineers see, so keep them on **Ask first** or **Off**. An agent resolving an issue it misdiagnosed hides a live problem. See [Set action permissions](action-permissions.md).

Every discovered action starts **Allowed** when setup finishes. That includes issue mutations, so set them before an agent works unattended.

After the first discovery, an action that Sentry adds or changes is held back instead of switching on, and agents can't call it until you turn it on from the connection's **Review** tab. See [What happens to a brand-new action](action-permissions.md#what-happens-to-a-brand-new-action).

A new connection also comes with suggested guidance for agents under **Agent instructions** on the **Permissions** tab, switched on. You can edit it or switch it off; see [Saved connection instructions](connection-instructions.md).

> **Warning:** Stack traces and error context routinely contain user data, request payloads, and sometimes secrets that were logged by accident. An agent reading Sentry can surface those into a task transcript. Prefer **Just agents I pick** over **Any agent** for this connector.

## Try it

```txt
Find the most frequent unresolved Sentry issue from the last 24 hours and summarize the error and where it happens. Do not resolve or assign anything.
```

Compare against the Sentry dashboard. Reading a known issue confirms the credential, the organization, and the agent's permission without changing your team's triage state.

> **Note:** Illustrative task, not a recorded test result.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Authorization is refused or stays pending | The Sentry organization restricts third-party integrations | Ask a Sentry administrator to approve it |
| The connection is healthy but finds no issues | The wrong organization was selected during sign-in | Reconnect and choose the correct organization |
| Some projects are invisible | The authorizing account's team membership does not include them | Add the account to those teams in Sentry |
| An issue cannot be resolved by the agent | The action is **Off**, or the account's role does not permit it | Check the **Permissions** tab, then the Sentry role |
| An issue was resolved unexpectedly | A mutation was set to **Allowed** | Re-open it in Sentry and tighten the action settings |
| **Needs attention** | The grant expired or was revoked | Select **Reconnect**, or switch to a [user auth token](#connect-with-a-user-auth-token-instead) so it does not expire |

Limitations: one organization per connection. No project or environment filter inside Paperclip. Sentry's data retention bounds how far back an agent can look.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/sentry/)

- [PagerDuty](pagerduty.md) — incident response, often used alongside error tracking.
- [Repair failed runs reported by Sentry](../guides/projects-workflow/routines.md#example-repair-failed-runs-reported-by-sentry) — a routine that opens a repair task when Sentry alerts on a failed Paperclip run. A repair agent with this connector can look deeper into the Sentry event behind it.
- [Set action permissions](action-permissions.md)
- [How connector access works](access-model.md)
- [Sentry MCP server](https://mcp.sentry.dev/)
