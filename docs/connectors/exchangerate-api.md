---
paperclip_version: v2026.1221.0
seo_title: ExchangeRate-API Connector
seo_description: Exchange rates, currency conversion, supported currencies, and quota. Connect with an API key and set per-action permissions in Paperclip.
---

# ExchangeRate-API

Exchange rates, currency conversion, supported currencies, and quota.

## Before you connect

- A ExchangeRate-API account with access to the resources you want agents to use.
- For key-based setup, **API key** from [ExchangeRate-API](https://app.exchangerate-api.com/dashboard).

## Connect ExchangeRate-API

1. Open **Plugins**, select **ExchangeRate-API**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API key** and select **Connect**.

Fetch live FX rates, convert currency pairs, list supported ISO 4217 currency codes, and check monthly quota via read-only REST calls.

Paperclip connects to `https://v6.exchangerate-api.com`.

## What agents can do

Paperclip classifies ExchangeRate-API's tools by risk level:

- **Read** — `exchangerate_get_latest_rates`, `exchangerate_convert_pair`, `exchangerate_list_supported_codes`, and `exchangerate_get_quota`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ExchangeRate-API, look up the latest USD to EUR and GBP exchange rates and list the values.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/exchangerate-api/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ExchangeRate-API documentation](https://www.exchangerate-api.com/docs/overview)
