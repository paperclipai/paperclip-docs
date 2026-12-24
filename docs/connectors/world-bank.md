---
paperclip_version: v2026.1221.0
seo_title: World Bank Connector
seo_description: Country development indicators and country data. Connect with no credentials required and set per-action permissions in Paperclip.
---

# World Bank

Country development indicators and country data.

## Before you connect

- No World Bank account or API key is required. This connector reads from World Bank's public API.

## Connect World Bank

1. Open **Plugins**, select **World Bank**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

The World Bank Open Data Indicators v2 API is publicly accessible with no API key or account credentials required.

Paperclip connects to `https://api.worldbank.org/v2`.

## What agents can do

Paperclip classifies World Bank's tools by risk level:

- **Read** — `world_bank_list_countries`, `world_bank_get_country`, `world_bank_list_indicators`, and `world_bank_get_indicator_data`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from World Bank and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using World Bank, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/world-bank/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [World Bank documentation](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation)
