---
paperclip_version: v2026.1221.0
seo_title: Prospeo Connector
seo_description: Person and company enrichment and search, plus account credits. Connect with an API key and set per-action permissions in Paperclip.
---

# Prospeo

Person and company enrichment and search, plus account credits.

## Before you connect

- A Prospeo account with access to the resources you want agents to use.
- For key-based setup, **Prospeo API key** from [Prospeo](https://app.prospeo.io/api).

## Connect Prospeo

1. Open **Plugins**, select **Prospeo**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Prospeo API key** and select **Connect**.

Copy your API key from Prospeo Dashboard -> API. Paperclip stores the key in its encrypted vault and sends it in the X-KEY header to https://api.prospeo.io.

Paperclip connects to `https://api.prospeo.io`.

## What agents can do

Paperclip classifies Prospeo's tools by risk level:

- **Read** — `prospeo_get_account`, `prospeo_enrich_person`, `prospeo_enrich_company`, `prospeo_search_person`, and `prospeo_search_company`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Prospeo, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/prospeo/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Prospeo documentation](https://prospeo.io/api-docs)
