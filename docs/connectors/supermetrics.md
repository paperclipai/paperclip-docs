---
paperclip_version: v2026.1221.0
seo_title: Supermetrics Connector
seo_description: Marketing and advertising analytics from the data sources linked to your Supermetrics account. Set up access and per-action permissions in Paperclip.
---

# Supermetrics

Marketing and advertising analytics from the data sources linked to your Supermetrics account. Agents discover sources, accounts, and fields, run queries, and manage campaigns, dashboards, and business context.

> **Warning:** The connection inherits the authorizing Supermetrics user's team and connected data source permissions. Campaign names, social posts, and ad creative metadata may contain external user data and should be treated as untrusted content.

## Before you connect

- A Supermetrics account with access to the resources you want agents to use.
- For key-based setup, **Supermetrics API key** from [Supermetrics](https://hub.supermetrics.com/).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Supermetrics

Supermetrics supports 2 connection methods. The setup screen opens on **Sign in with Supermetrics** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Supermetrics**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Sign in with Supermetrics** — Use browser OAuth sign-in for Supermetrics' official hosted MCP server. Connects to `https://mcp.supermetrics.com/mcp`.
- **Use a Supermetrics API key** — Use a vaulted Supermetrics API key as a Bearer token for headless or service-account workflows. Connects to `https://mcp.supermetrics.com/mcp`.

## What agents can do

Paperclip classifies Supermetrics's tools by risk level:

- **Read** — 18 actions, including `accounts_discovery`, `campaign_and_resource_get`, `creative_picker`, `data_query`, `data_source_discovery`, `field_discovery`, `get_async_query_results`, `get_business_context`, `get_dashboards`, `get_support_tickets`, and 8 more.
- **Write** — 12 actions, including `campaign_create`, `campaign_update`, `contact_supermetrics`, `manage_audits_and_monitors`, `manage_business_context`, `manage_campaign`, `manage_catalog`, `manage_dashboards`, `manage_social_media`, `manage_user_and_team`, and 2 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Supermetrics, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/supermetrics/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Supermetrics documentation](https://supermetrics.com/docs/product-api-oauth/)
