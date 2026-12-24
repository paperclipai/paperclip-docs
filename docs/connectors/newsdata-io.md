---
paperclip_version: v2026.1221.0
seo_title: NewsData.io Connector
seo_description: Search latest, crypto, and market news, and list sources. Connect with an API key and set per-action permissions in Paperclip.
---

# NewsData.io

Search latest, crypto, and market news, and list sources.

## Before you connect

- A NewsData.io account with access to the resources you want agents to use.
- For key-based setup, **API key** from [NewsData.io](https://newsdata.io/api-key).

## Connect NewsData.io

1. Open **Plugins**, select **NewsData.io**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API key** and select **Connect**.

Search latest global, crypto, and market news and inspect NewsData.io publishers via read-only REST calls.

Paperclip connects to `https://newsdata.io`.

## What agents can do

Paperclip classifies NewsData.io's tools by risk level:

- **Read** — `newsdata_search_latest`, `newsdata_search_crypto`, `newsdata_search_market`, and `newsdata_list_sources`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using NewsData.io, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/newsdata-io/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [NewsData.io documentation](https://newsdata.io/documentation)
