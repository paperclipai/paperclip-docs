---
paperclip_version: v2026.1221.0
seo_title: GrowthBook Connector
seo_description: Feature flags, experiments, and metrics. Agents read them through GrowthBook's API; changes go through a separate action marked destructive.
---

# GrowthBook

Feature flags, experiments, and metrics. Agents read them through GrowthBook's API; changes go through a separate action marked destructive.

> **Warning:** All read and write actions start Allowed; adjust any tool to Ask first or Blocked on the Permissions screen.

## Before you connect

- A GrowthBook account with access to the resources you want agents to use.
- For key-based setup, **GrowthBook API key** from [GrowthBook](https://app.growthbook.io/settings/keys).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect GrowthBook

GrowthBook supports 2 connection methods. The setup screen opens on **Use a GrowthBook API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **GrowthBook**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use a GrowthBook API key** — Connect with a GrowthBook Secret API key for instant, zero-redirect access to GrowthBook's hosted MCP server. Connects to `https://mcp.growthbook.io/mcp`.
- **Sign in with GrowthBook** — Sign in to GrowthBook in your browser for hosted MCP access. Connects to `https://mcp.growthbook.io/mcp`.

## What agents can do

Paperclip classifies GrowthBook's tools by risk level:

- **Read** — `growthbook_api_read`, `growthbook_list_skills`, and `growthbook_read_skill`.
- **Destructive** — `growthbook_api_write`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using GrowthBook, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/growthbook/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [GrowthBook documentation](https://docs.growthbook.io/integrations/mcp)
