---
paperclip_version: v2026.1221.0
seo_title: LaunchDarkly Connector
seo_description: Feature flags, projects, environments, targeting rules, and observability. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# LaunchDarkly

Feature flags, projects, environments, targeting rules, and observability.

## Before you connect

- A LaunchDarkly account with access to the resources you want agents to use.

## Connect LaunchDarkly

1. Open **Plugins**, select **LaunchDarkly**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in LaunchDarkly.

Connect your LaunchDarkly account in the browser using OAuth 2.0 DCR against LaunchDarkly's official hosted MCP server (`https://mcp.launchdarkly.com/mcp`). Paperclip stores your OAuth tokens in its encrypted vault and lets you manage individual tool permissions.

Paperclip connects to `https://mcp.launchdarkly.com/mcp`.

## What agents can do

Paperclip classifies LaunchDarkly's tools by risk level:

- **Read** — 83 actions, including `find-o11y-project`, `get-agent-config-approvals`, `get-agent-configs`, `get-agent-graphs`, `get-agent-skills`, `get-ai-model-configs`, `get-ai-tools`, `get-alert-firing-history`, `get-alerts`, `get-approval-requests`, and 73 more.
- **Write** — 30 actions, including `create-agent-config`, `create-agent-config-approval`, `create-agent-graph`, `create-agent-skill`, `create-ai-model-config`, `create-ai-tool`, `create-alert`, `create-approval-request`, `create-assignment-data-source`, `create-automated-rollout-config`, and 20 more.
- **Destructive** — 59 actions, including `apply-agent-config-approval`, `apply-approval-request`, `archive-automated-rollout-config`, `archive-flag`, `copy-flag-config`, `create-flag-release`, `create-trace-annotation`, `delete-agent-config`, `delete-agent-graph`, `delete-agent-skill`, and 49 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using LaunchDarkly, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/launch-darkly/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [LaunchDarkly documentation](https://launchdarkly.com/docs/home/getting-started/mcp)
