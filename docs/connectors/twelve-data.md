---
paperclip_version: v2026.1221.0
seo_title: Twelve Data Connector
seo_description: Stock, ETF, forex, and crypto quotes and prices, time series, symbol search, market state, and API usage. Manage agent access and permissions in Paperclip.
---

# Twelve Data

Stock, ETF, forex, and crypto quotes and prices, time series, symbol search, market state, and API usage.

## Before you connect

- A Twelve Data account with access to the resources you want agents to use.
- For key-based setup, **Twelve Data API Key** from [Twelve Data](https://twelvedata.com/account/api-keys).

## Connect Twelve Data

1. Open **Plugins**, select **Twelve Data**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Twelve Data API Key** and select **Connect**.

In Twelve Data, open your Dashboard -> API Keys, copy your API key, and paste it below.

Paperclip connects to `https://api.twelvedata.com`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Twelve Data, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/twelve-data/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Twelve Data documentation](https://twelvedata.com/docs)
