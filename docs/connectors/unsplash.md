---
paperclip_version: v2026.1221.0
seo_title: Unsplash Connector
seo_description: Stock photos, collections, topics, and photographer portfolios. Connect with an API key and set per-action permissions in Paperclip.
---

# Unsplash

Stock photos, collections, topics, and photographer portfolios.

## Before you connect

- A Unsplash account with access to the resources you want agents to use.
- For key-based setup, **Unsplash Access Key** from [Unsplash](https://unsplash.com/oauth/applications).

## Connect Unsplash

1. Open **Plugins**, select **Unsplash**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Unsplash Access Key** and select **Connect**.

Create or open an application in the [Unsplash Developers Dashboard](https://unsplash.com/oauth/applications) and copy its **Access Key**. Paperclip stores the key in its encrypted vault and authenticates against `https://api.unsplash.com`.

Paperclip connects to `https://api.unsplash.com`.

## What agents can do

Paperclip classifies Unsplash's tools by risk level:

- **Read** — `unsplash_get_photo`, `unsplash_get_random_photo`, `unsplash_get_user_photos`, `unsplash_list_photos`, `unsplash_list_topics`, `unsplash_search_collections`, and `unsplash_search_photos`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Unsplash, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/unsplash/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Unsplash documentation](https://unsplash.com/documentation)
