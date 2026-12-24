---
paperclip_version: v2026.1221.0
seo_title: Marketstack Connector
seo_description: End-of-day stock prices, tickers, and exchanges. Connect with an API key and set per-action permissions in Paperclip.
---

# Marketstack

End-of-day stock prices, tickers, and exchanges.

## Before you connect

- A Marketstack account with access to the resources you want agents to use.
- For key-based setup, **API Access Key** from [Marketstack](https://marketstack.com/dashboard).

## Connect Marketstack

1. Open **Plugins**, select **Marketstack**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API Access Key** and select **Connect**.

Paste your Marketstack API Access Key from your Marketstack dashboard. Paperclip stores it in the vault and sends it only to `https://api.marketstack.com`.

Paperclip connects to `https://api.marketstack.com`.

## What agents can do

Paperclip classifies Marketstack's tools by risk level:

- **Read** — `marketstack_get_eod`, `marketstack_get_latest_eod`, `marketstack_list_exchanges`, and `marketstack_list_tickers`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Marketstack, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/marketstack/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Marketstack documentation](https://marketstack.com/documentation)
