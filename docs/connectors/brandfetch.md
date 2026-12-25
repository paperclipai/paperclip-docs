---
paperclip_version: v2026.1221.0
seo_title: Brandfetch Connector
seo_description: Brand logos, colors, fonts, and company details. Agents search brands and look them up by domain or ticker. Manage agent access and permissions in Paperclip.
---

# Brandfetch

Brand logos, colors, fonts, and company details. Agents search brands and look them up by domain or ticker.

## Before you connect

- A Brandfetch account with access to the resources you want agents to use.
- For key-based setup, **Brandfetch API key** from your Brandfetch account settings.

## Connect Brandfetch

1. Open **Plugins**, select **Brandfetch**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Brandfetch API key** and select **Connect**.

Copy your Brand API key from the **Brandfetch Developer Portal** (`developers.brandfetch.com`) and paste it here. Paperclip sends the key as a Bearer token to `https://api.brandfetch.io` and exposes 4 read-only brand intelligence tools defaulted to Allowed.

Paperclip connects to `https://api.brandfetch.io`.

## What agents can do

Paperclip classifies Brandfetch's tools by risk level:

- **Read** — `brandfetch_search_brands`, `brandfetch_get_brand_by_domain`, `brandfetch_get_brand_by_ticker`, and `brandfetch_get_brand_assets`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Brandfetch, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/brandfetch/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Brandfetch documentation](https://docs.brandfetch.com/)
