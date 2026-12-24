---
paperclip_version: v2026.1221.0
seo_title: Pixabay Connector
seo_description: Search and fetch royalty-free photos and videos. Connect with an API key and set per-action permissions in Paperclip.
---

# Pixabay

Search and fetch royalty-free photos and videos.

## Before you connect

- A Pixabay account with access to the resources you want agents to use.
- For key-based setup, **Pixabay API Key** from [Pixabay](https://pixabay.com/api/docs/).

## Connect Pixabay

1. Open **Plugins**, select **Pixabay**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Pixabay API Key** and select **Connect**.

Sign in to Pixabay and open the API documentation page (https://pixabay.com/api/docs/) to copy your personal API key, then paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://pixabay.com/api`.

## What agents can do

Paperclip classifies Pixabay's tools by risk level:

- **Read** — `pixabay_search_images`, `pixabay_get_image`, `pixabay_search_videos`, and `pixabay_get_video`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Pixabay, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/pixabay/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Pixabay documentation](https://pixabay.com/api/docs/)
