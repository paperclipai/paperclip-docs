---
paperclip_version: v2026.1221.0
seo_title: GNews Connector
seo_description: Connect GNews in Paperclip with an API key. News article search and top headlines. Manage agent access and per-action permissions.
---

# GNews

News article search and top headlines.

## Before you connect

- A GNews account with access to the resources you want agents to use.
- For key-based setup, **GNews API key** from [GNews](https://gnews.io/dashboard).

## Connect GNews

1. Open **Plugins**, select **GNews**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **GNews API key** and select **Connect**.

Open your GNews dashboard and copy your API key. Paperclip stores the key in its encrypted vault and authenticates read-only requests via the `X-Api-Key` header against `https://gnews.io/api/v4`.

Paperclip connects to `https://gnews.io/api/v4`.

## What agents can do

Paperclip classifies GNews's tools by risk level:

- **Read** — `gnews_search_articles` and `gnews_top_headlines`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using GNews, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/gnews/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [GNews documentation](https://docs.gnews.io/)
