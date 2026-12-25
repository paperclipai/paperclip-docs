---
paperclip_version: v2026.1221.0
seo_title: Honeycomb Connector
seo_description: Traces, datasets, SLOs, triggers, and boards. Agents run queries. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Honeycomb

Traces, datasets, SLOs, triggers, and boards. Agents run queries.

## Before you connect

- A Honeycomb account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Honeycomb

1. Open **Plugins**, select **Honeycomb**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Honeycomb.

Sign in to your Honeycomb account in the browser and authorize the environments and datasets your Paperclip agents should inspect.

Paperclip connects to `https://mcp.honeycomb.io/mcp`.

## What agents can do

Paperclip classifies Honeycomb's tools by risk level:

- **Read** — 27 actions, including `find_columns`, `find_queries`, `get_aiconversation`, `get_dataset`, `get_dataset_columns`, `get_environment`, `get_finding`, `get_query_results`, `get_signals`, `get_slos`, and 17 more.
- **Write** — `feedback`, `goal_agent_invoke`, `investigation`, and `record_onboarding_state`.
- **Destructive** — `canvas`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Honeycomb, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/honeycomb/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Honeycomb documentation](https://docs.honeycomb.io/troubleshoot/product-lifecycle/mcp/)
