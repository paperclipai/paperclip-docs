---
paperclip_version: v2026.1221.0
seo_title: Fixer Connector
seo_description: Latest and historical exchange rates, currency conversion, and supported currencies. Connect with an API key and set per-action permissions in Paperclip.
---

# Fixer

Latest and historical exchange rates, currency conversion, and supported currencies.

> **Warning:** Free Fixer plans include 100 requests/month with EUR as the base currency; currency conversion uses cross-rates so it works on all plans.

## Before you connect

- A Fixer account with access to the resources you want agents to use.
- For key-based setup, **Fixer API access key** from [Fixer](https://fixer.io/dashboard).

## Connect Fixer

1. Open **Plugins**, select **Fixer**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Fixer API access key** and select **Connect**.

Enter your Fixer API access key. Paperclip verifies access with GET /api/symbols over HTTPS and defaults all 4 read-only tools to Allowed.

Paperclip connects to `https://data.fixer.io/api`.

## What agents can do

Paperclip classifies Fixer's tools by risk level:

- **Read** — `fixer_list_symbols`, `fixer_get_latest_rates`, `fixer_get_historical_rates`, and `fixer_convert_currency`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Fixer, look up the latest USD to EUR and GBP exchange rates and list the values.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/fixer/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Fixer documentation](https://fixer.io/documentation)
