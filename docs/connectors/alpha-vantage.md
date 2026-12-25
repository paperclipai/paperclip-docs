---
paperclip_version: v2026.1221.0
seo_title: Alpha Vantage Connector
seo_description: Stock quotes, daily price series, company overviews, FX rates, market status, and news sentiment. Set up access and per-action permissions in Paperclip.
---

# Alpha Vantage

Stock quotes, daily price series, company overviews, FX rates, market status, and news sentiment.

## Before you connect

- A Alpha Vantage account with access to the resources you want agents to use.
- For key-based setup, **Alpha Vantage API Key** from [Alpha Vantage](https://www.alphavantage.co/support/#api-key).

## Connect Alpha Vantage

1. Open **Plugins**, select **Alpha Vantage**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Alpha Vantage API Key** and select **Connect**.

Get an API key at [alphavantage.co/support/#api-key](https://www.alphavantage.co/support/#api-key) and paste it below. Paperclip stores the key in the encrypted vault and authenticates requests to `https://www.alphavantage.co/query`.

Paperclip connects to `https://www.alphavantage.co`.

## What agents can do

Paperclip classifies Alpha Vantage's tools by risk level:

- **Read** — `alpha_vantage_get_quote`, `alpha_vantage_search_symbols`, `alpha_vantage_get_daily_series`, `alpha_vantage_get_company_overview`, `alpha_vantage_get_fx_rate`, `alpha_vantage_get_news_sentiment`, and `alpha_vantage_get_market_status`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Alpha Vantage, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/alpha-vantage/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Alpha Vantage documentation](https://www.alphavantage.co/documentation/)
