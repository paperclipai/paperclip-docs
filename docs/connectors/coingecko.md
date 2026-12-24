---
paperclip_version: v2026.1221.0
seo_title: CoinGecko Connector
seo_description: Crypto prices, market data, trending coins, and global market stats. Connect with an API key and set per-action permissions in Paperclip.
---

# CoinGecko

Crypto prices, market data, trending coins, and global market stats.

> **Warning:** All CoinGecko actions are read-only and start Allowed.

## Before you connect

- A CoinGecko account with access to the resources you want agents to use.
- For key-based setup, **CoinGecko Demo API key** from [CoinGecko](https://www.coingecko.com/en/developers/dashboard).

## Connect CoinGecko

CoinGecko supports 2 connection methods. The setup screen opens on **Connect public CoinGecko API** by default; select **Change** to switch methods.

1. Open **Plugins**, select **CoinGecko**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect public CoinGecko API** — One-click access to CoinGecko's public v3 market data API with no API key required. Connects to `https://api.coingecko.com/api/v3`.
- **Use a CoinGecko Demo API key** — Use a CoinGecko Demo API key (`x-cg-demo-api-key`) for higher rate limits. Connects to `https://api.coingecko.com/api/v3`.

## What agents can do

Paperclip classifies CoinGecko's tools by risk level:

- **Read** — `coingecko_get_coin`, `coingecko_get_coin_markets`, `coingecko_get_global`, `coingecko_get_simple_price`, `coingecko_get_trending`, `coingecko_ping`, and `coingecko_search`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using CoinGecko, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/coingecko/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [CoinGecko documentation](https://docs.coingecko.com/reference/introduction)
