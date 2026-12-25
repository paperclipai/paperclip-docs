---
paperclip_version: v2026.1221.0
seo_title: GIPHY Connector
seo_description: Search and browse GIFs, stickers, categories, and trending searches. Connect with an API key and set per-action permissions in Paperclip.
---

# GIPHY

Search and browse GIFs, stickers, categories, and trending searches.

> **Warning:** Free Beta GIPHY API keys are rate-limited (typically 100 calls/hour). Discovered read actions start Allowed; switch any action to Ask first or Off on the Permissions screen, and newly added tools are quarantined until reviewed.

## Before you connect

- A GIPHY account with access to the resources you want agents to use.
- For key-based setup, **GIPHY API key** from [GIPHY](https://developers.giphy.com/dashboard/).

## Connect GIPHY

1. Open **Plugins**, select **GIPHY**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **GIPHY API key** and select **Connect**.

Copy your API key from the GIPHY Developer Dashboard (https://developers.giphy.com/dashboard/), then paste it here. Paperclip stores it in the vault and sends requests to https://api.giphy.com/v1.

Paperclip connects to `https://api.giphy.com/v1`.

## What agents can do

Paperclip classifies GIPHY's tools by risk level:

- **Read** — `giphy_search_gifs`, `giphy_trending_gifs`, `giphy_get_gif`, `giphy_search_stickers`, `giphy_trending_stickers`, `giphy_trending_searches`, and `giphy_list_categories`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using GIPHY, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/giphy/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [GIPHY documentation](https://developers.giphy.com/docs/api/endpoint/)
