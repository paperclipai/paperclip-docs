---
paperclip_version: v2026.1221.0
seo_title: CoinMarketCap Connector
seo_description: Crypto listings, quotes, metadata, global market metrics, and price conversion. Connect with an API key and set per-action permissions in Paperclip.
---

# CoinMarketCap

Crypto listings, quotes, metadata, global market metrics, and price conversion.

## Before you connect

- A CoinMarketCap account with access to the resources you want agents to use.
- For key-based setup, **CoinMarketCap API Key** from [CoinMarketCap](https://pro.coinmarketcap.com/account).

## Connect CoinMarketCap

1. Open **Plugins**, select **CoinMarketCap**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **CoinMarketCap API Key** and select **Connect**.

Sign in to the CoinMarketCap Developer Portal (pro.coinmarketcap.com), copy your API key from the Overview dashboard, and paste it below. Paperclip stores the key in its encrypted vault and authenticates requests with the `X-CMC_PRO_API_KEY` header.

Paperclip connects to `https://pro-api.coinmarketcap.com/v1`.

## What agents can do

Paperclip provides 7 CoinMarketCap actions:

- **Read** — `coinmarketcap_get_key_info`, `coinmarketcap_list_listings`, `coinmarketcap_get_quotes`, `coinmarketcap_get_metadata`, `coinmarketcap_list_map`, `coinmarketcap_get_global_metrics`, and `coinmarketcap_convert_price`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using CoinMarketCap, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/coinmarketcap/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [CoinMarketCap documentation](https://coinmarketcap.com/api/documentation/v1/)
