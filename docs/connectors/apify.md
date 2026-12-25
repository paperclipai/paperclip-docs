---
paperclip_version: v2026.1221.0
seo_title: Apify Connector
seo_description: Run Apify Store scrapers and automation Actors, read their datasets and key-value stores, and search and fetch web pages.
---

# Apify

Run Apify Store scrapers and automation Actors, read their datasets and key-value stores, and search and fetch web pages.

## Before you connect

- A Apify account with access to the resources you want agents to use.
- For key-based setup, **Apify API token** from [Apify](https://console.apify.com/settings/integrations?createApiToken=true&for=MCP).

## Connect Apify

1. Open **Plugins**, select **Apify**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Apify API token** and select **Connect**.

Create an Apify API token in Apify Console -> Settings -> Integrations. Paperclip stores the token in its encrypted vault and connects to Apify's official hosted MCP server.

Paperclip connects to `https://mcp.apify.com`.

## What agents can do

Paperclip classifies Apify's tools by risk level:

- **Read** — 11 actions, including `search-actors`, `fetch-actor-details`, `get-actor-run`, `get-dataset-items`, `get-key-value-store-record`, `search-apify-docs`, `fetch-apify-docs`, `search-actors-widget`, `fetch-actor-details-widget`, `apify--web-search`, and 1 more.
- **Write** — `fetch-actor-mcp-tool-list` and `report-problem`.
- **Destructive** — `call-actor`, `abort-actor-run`, `call-actor-mcp-tool`, and `send-server-actor-request`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Apify, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/apify/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Apify documentation](https://docs.apify.com/platform/integrations/mcp)
