---
paperclip_version: v2026.1221.0
seo_title: Mapbox Connector
seo_description: Place search and geocoding, routes, isochrones, travel matrices, elevation, spatial geometry, and map rendering.
---

# Mapbox

Place search and geocoding, routes, isochrones, travel matrices, elevation, spatial geometry, and map rendering.

## Before you connect

- A Mapbox account with access to the resources you want agents to use.
- For key-based setup, **Mapbox Access Token** from [Mapbox](https://console.mapbox.com/account/access-tokens/).

## Connect Mapbox

Mapbox supports 2 connection methods. The setup screen opens on **Connect with Mapbox access token** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Mapbox**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect with Mapbox access token** — Connect directly to Mapbox's hosted MCP server using a Mapbox access token (`pk.eyJ...`) with no browser redirect. Connects to `https://mcp.mapbox.com/mcp`.
- **Sign in with Mapbox (OAuth)** — Sign in with your Mapbox account in the browser using OAuth 2.0 DCR. Connects to `https://mcp.mapbox.com/mcp`.

## What agents can do

Paperclip classifies Mapbox's tools by risk level:

- **Read** — 33 actions, including `area_tool`, `bbox_tool`, `bearing_tool`, `buffer_tool`, `category_list_tool`, `category_search_tool`, `centroid_tool`, `convex_tool`, `destination_tool`, `difference_tool`, and 23 more.
- **Write** — `feedback_tool` and `report_tool`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Mapbox, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/mapbox/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Mapbox documentation](https://mcp.mapbox.com/docs/mcp)
