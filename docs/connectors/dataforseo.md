---
paperclip_version: v2026.1221.0
seo_title: DataForSEO Connector
seo_description: Live Google search rankings, Google Ads search volumes, domain technology stacks, and account balance. Set up access and per-action permissions in Paperclip.
---

# DataForSEO

Live Google search rankings, Google Ads search volumes, domain technology stacks, and account balance.

## Before you connect

- A DataForSEO account with access to the resources you want agents to use.
- For key-based setup, **API Basic Auth token or login:password** from [DataForSEO](https://app.dataforseo.com/api-access).

## Connect DataForSEO

1. Open **Plugins**, select **DataForSEO**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API Basic Auth token or login:password** and select **Connect**.

Copy your Base64 API token (or `login:password`) from [DataForSEO API Access](https://app.dataforseo.com/api-access). Paperclip connects over HTTPS to `https://api.dataforseo.com` for read-only SEO, keyword, and domain technology lookups.

Paperclip connects to `https://api.dataforseo.com`.

## What agents can do

Paperclip classifies DataForSEO's tools by risk level:

- **Read** — `dataforseo_domain_technologies`, `dataforseo_get_account_info`, `dataforseo_google_ads_search_volume`, and `dataforseo_google_serp_live`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using DataForSEO, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/dataforseo/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [DataForSEO documentation](https://docs.dataforseo.com/v3/)
