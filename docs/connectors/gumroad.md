---
paperclip_version: v2026.1221.0
seo_title: Gumroad Connector
seo_description: Products, offer codes, subscribers, and sales. Agents enable and disable products. Connect with an API key and set per-action permissions in Paperclip.
---

# Gumroad

Products, offer codes, subscribers, and sales. Agents enable and disable products.

## Before you connect

- A Gumroad account with access to the resources you want agents to use.
- For key-based setup, **Gumroad access token** from [Gumroad](https://app.gumroad.com/settings/advanced).

## Connect Gumroad

1. Open **Plugins**, select **Gumroad**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Gumroad access token** and select **Connect**.

Generate an access token in Gumroad under Settings → Advanced → Applications → Create application → Generate access token (https://app.gumroad.com/settings/advanced) and paste it here. Paperclip stores the token in its encrypted vault.

Paperclip connects to `https://api.gumroad.com/v2`.

## What agents can do

Paperclip classifies Gumroad's tools by risk level:

- **Read** — `gumroad_get_user`, `gumroad_list_products`, `gumroad_get_product`, `gumroad_list_offer_codes`, `gumroad_list_subscribers`, and `gumroad_list_sales`.
- **Write** — `gumroad_enable_product` and `gumroad_disable_product`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Gumroad, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/gumroad/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Gumroad documentation](https://gumroad.com/api)
