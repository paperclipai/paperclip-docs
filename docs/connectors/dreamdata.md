---
paperclip_version: v2026.1221.0
seo_title: Dreamdata Connector
seo_description: B2B analytics in Dreamdata's Analytics Hub. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Dreamdata

B2B analytics in Dreamdata's Analytics Hub. Agents run saved reports, query audiences, inspect company journeys, and save new reports, audiences, and dashboards.

> **Warning:** Your Dreamdata account owner must have the Dreamdata MCP server enabled for your user; otherwise Dreamdata rejects MCP calls. The connection reaches every Dreamdata account available to the signed-in user; use list_my_accounts to choose the intended workspace when a user belongs to multiple accounts.

## Before you connect

- A Dreamdata account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Dreamdata

Dreamdata supports 2 connection methods. The setup screen opens on **Sign in with Dreamdata** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Dreamdata**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Sign in with Dreamdata** — Recommended on Paperclip Cloud and enrolled instances. Connect your Dreamdata account through Paperclip's managed Dreamdata app with a fixed Cloud callback URL. Connects to `https://mcp.dreamdata.io/mcp`.
- **Sign in with Dreamdata (local OAuth)** — Use browser sign-in via Dreamdata dynamic client registration on allowlisted self-hosted deployments, or expand Advanced to enter a Dreamdata-allowlisted OAuth client ID and optional client secret. Connects to `https://mcp.dreamdata.io/mcp`.

## What agents can do

Paperclip classifies Dreamdata's tools by risk level:

- **Read** — 24 actions, including `list_saved_reports`, `run_saved_report`, `run_saved_report_for_date_range`, `list_report_metric_drilldown_entities`, `get_account_currency`, `list_my_accounts`, `run_audience_query`, `list_audiences`, `get_audience_definition`, `list_audience_filter_properties`, and 14 more.
- **Write** — `save_audience`, `report_builder_save_report`, and `create_dashboard`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Dreamdata, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/dreamdata/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Dreamdata documentation](https://developer.dreamdata.io/mcp/mcp-server/)
