---
paperclip_version: v2026.1221.0
seo_title: Finnhub Connector
seo_description: Stock quotes, company profiles, symbol search, market status, news, and analyst recommendations. Set up access and per-action permissions in Paperclip.
---

# Finnhub

Stock quotes, company profiles, symbol search, market status, news, and analyst recommendations.

## Before you connect

- A Finnhub account with access to the resources you want agents to use.
- For key-based setup, **Finnhub API key** from [Finnhub](https://finnhub.io/dashboard).

## Connect Finnhub

1. Open **Plugins**, select **Finnhub**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Finnhub API key** and select **Connect**.

Copy your API key from the [Finnhub Dashboard](https://finnhub.io/dashboard). Paperclip stores the key in its encrypted vault and authenticates requests with the `X-Finnhub-Token` header.

Paperclip connects to `https://finnhub.io/api/v1`.

## What agents can do

Paperclip provides 7 Finnhub actions:

- **Read** — `finnhub_get_quote`, `finnhub_get_company_profile`, `finnhub_search_symbols`, `finnhub_get_market_status`, `finnhub_list_company_news`, `finnhub_list_market_news`, and `finnhub_get_recommendation_trends`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Finnhub, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/finnhub/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Finnhub documentation](https://finnhub.io/docs/api)
