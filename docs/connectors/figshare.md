---
paperclip_version: v2026.1221.0
seo_title: Figshare Connector
seo_description: Public research articles, collections, and categories. Connect with no credentials required and set per-action permissions in Paperclip.
---

# Figshare

Public research articles, collections, and categories.

## Before you connect

- No Figshare account or API key is required. This connector reads from Figshare's public API.

## Connect Figshare

1. Open **Plugins**, select **Figshare**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

Connect directly to the public Figshare v2 REST API. No account or API key is required. All tools are strictly read-only and return public research articles, datasets, collections, and subject categories.

Paperclip connects to `https://api.figshare.com/v2`.

## What agents can do

Paperclip provides 6 Figshare actions:

- **Read** — `figshare_search_articles`, `figshare_list_articles`, `figshare_get_article`, `figshare_list_collections`, `figshare_get_collection`, and `figshare_list_categories`.

## Choose access

This connector reads public data from Figshare and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Figshare, search for recent publications on "agentic workflows" and summarize the top three results with links.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/figshare/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Figshare documentation](https://docs.figshare.com/)
