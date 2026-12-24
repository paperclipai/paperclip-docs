---
paperclip_version: v2026.1221.0
seo_title: Dub Connector
seo_description: Short links, domains, analytics, tags, folders, customers, and partner programs. Agents create links and manage partners and commissions.
---

# Dub

Short links, domains, analytics, tags, folders, customers, and partner programs. Agents create links and manage partners and commissions.

## Before you connect

- A Dub account with access to the resources you want agents to use.
- For key-based setup, **Dub API key** from [Dub](https://app.dub.co/settings/tokens).

## Connect Dub

1. Open **Plugins**, select **Dub**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Dub API key** and select **Connect**.

Create a workspace API key in your Dub dashboard under Settings → Tokens (https://app.dub.co/settings/tokens) and paste it here. Paperclip stores the key in its encrypted vault and sends it as `Authorization: Bearer <token>`.

Paperclip connects to `https://mcp.dub.co/mcp`.

## What agents can do

Paperclip classifies Dub's tools by risk level:

- **Read** — 27 actions, including `check_domain_status`, `get_campaign`, `get_campaign_summary`, `get_customer`, `get_customers`, `get_link_info`, `get_links`, `get_links_count`, `get_network_partner`, `get_qr_code`, and 17 more.
- **Write** — 14 actions, including `bulk_create_links`, `create_campaign`, `create_discount_code`, `create_domain`, `create_folder`, `create_link`, `create_message`, `create_partner`, `create_partner_link`, `create_referrals_embed_token`, and 4 more.
- **Destructive** — 31 actions, including `approve_bounty_submission`, `approve_program_application`, `attribute_referring_partner`, `ban_partner`, `bulk_delete_links`, `bulk_update_commissions`, `bulk_update_links`, `create_commission`, `deactivate_partner`, `delete_campaign`, and 21 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Dub, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/dub/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Dub documentation](https://dub.co/docs/api-reference/introduction)
