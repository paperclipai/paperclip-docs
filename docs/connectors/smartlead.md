---
paperclip_version: v2026.1221.0
seo_title: Smartlead Connector
seo_description: Cold email campaigns, leads, mailboxes, deliverability checks, and inbox replies. Connect with an API key and set per-action permissions in Paperclip.
---

# Smartlead

Cold email campaigns, leads, mailboxes, deliverability checks, and inbox replies.

## Before you connect

- A Smartlead account with access to the resources you want agents to use.
- For key-based setup, **Smartlead API key** from [Smartlead](https://app.smartlead.ai/app/settings/profile).

## Connect Smartlead

1. Open **Plugins**, select **Smartlead**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Smartlead API key** and select **Connect**.

Copy your Smartlead API key in Smartlead under Settings → Your Profile → Smartlead API Key (https://app.smartlead.ai/app/settings/profile) and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://mcp.smartlead.ai/mcp`.

## What agents can do

Paperclip classifies Smartlead's tools by risk level:

- **Read** — 144 actions, including `analyse_campaign_copy`, `analyse_campaign_mailboxes`, `bulk_fetch_email_messages`, `check_campaign_blank_variables`, `check_campaign_bounce_or_lead_quality`, `check_email_accounts_dns`, `check_mailbox_domain_deliverability`, `check_signature_missing`, `check_webhook_status`, `check_whitelabel_domain_cname`, and 134 more.
- **Write** — 14 actions, including `add_domain_block_list`, `add_email_accounts_to_campaign`, `add_tags_to_email_accounts`, `create_campaign`, `create_lead_list`, `create_master_inbox_lead_note`, `create_master_inbox_lead_task`, `create_webhook`, `push_leads_from_campaign_to_list`, `sd_create_folder`, and 4 more.
- **Destructive** — 67 actions, including `add_leads_to_campaign`, `block_master_inbox_domains`, `bulk_delete_domain_block_list`, `bulk_delete_email_accounts`, `bulk_update_campaign_status`, `bulk_update_email_warmup`, `change_master_inbox_read_status`, `delete_campaign`, `delete_campaign_lead`, `delete_campaign_webhook`, and 57 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Smartlead, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/smartlead/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Smartlead documentation](https://api.smartlead.ai/reference/welcome)
