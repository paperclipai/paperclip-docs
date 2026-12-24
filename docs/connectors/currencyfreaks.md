---
paperclip_version: v2026.1221.0
seo_title: CurrencyFreaks Connector
seo_description: Live fiat and crypto exchange rates, currency conversion, and supported currencies. Connect with an API key and set per-action permissions in Paperclip.
---

# CurrencyFreaks

Live fiat and crypto exchange rates, currency conversion, and supported currencies.

## Before you connect

- A CurrencyFreaks account with access to the resources you want agents to use.
- For key-based setup, **CurrencyFreaks API key** from your CurrencyFreaks account settings.

## Connect CurrencyFreaks

1. Open **Plugins**, select **CurrencyFreaks**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **CurrencyFreaks API key** and select **Connect**.

Copy your API key from the **CurrencyFreaks dashboard** (`billing.currencyfreaks.com`) and paste it here. Paperclip stores the key in the vault, sends it as the `apikey` query parameter on `/v2.0/rates/*` without forwarding `Authorization`, and exposes 4 read-only FX tools defaulted to Allowed.

Paperclip connects to `https://api.currencyfreaks.com`.

## What agents can do

Paperclip classifies CurrencyFreaks's tools by risk level:

- **Read** — `currencyfreaks_get_latest_rates`, `currencyfreaks_convert_currency`, `currencyfreaks_list_supported_currencies`, and `currencyfreaks_list_currency_symbols`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using CurrencyFreaks, look up the latest USD to EUR and GBP exchange rates and list the values.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/currencyfreaks/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [CurrencyFreaks documentation](https://currencyfreaks.com/documentation.html)
