---
paperclip_version: v2026.1221.0
seo_title: Polygon.io Connector
seo_description: Market status and holidays, price bars, tickers, company details, and news. Connect with an API key and set per-action permissions in Paperclip.
---

# Polygon.io

Market status and holidays, price bars, tickers, company details, and news.

> **Warning:** Free Basic plans are rate-limited to 5 API calls per minute and include end-of-day data; real-time or intraday data requires a paid Polygon.io plan. Discovered read actions start Allowed; switch any action to Ask first or Off on the Permissions screen, and newly added tools are quarantined until reviewed.

## Before you connect

- A Polygon.io account with access to the resources you want agents to use.
- For key-based setup, **Polygon.io API key** from [Polygon.io](https://massive.com/dashboard).

## Connect Polygon.io

1. Open **Plugins**, select **Polygon.io**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Polygon.io API key** and select **Connect**.

Copy your API key from the Polygon.io / Massive Dashboard (https://massive.com/dashboard), then paste it here. Paperclip stores it in the vault and sends it to https://api.polygon.io.

Paperclip connects to `https://api.polygon.io`.

## What agents can do

Paperclip classifies Polygon.io's tools by risk level:

- **Read** — `polygon_io_get_market_status`, `polygon_io_list_upcoming_holidays`, `polygon_io_get_previous_close`, `polygon_io_get_aggregates`, `polygon_io_list_tickers`, `polygon_io_get_ticker_details`, and `polygon_io_list_news`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Polygon.io, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/polygon-io/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Polygon.io documentation](https://polygon.io/docs/rest/quickstart)
