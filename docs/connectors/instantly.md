---
paperclip_version: v2026.1221.0
seo_title: Instantly Connector
seo_description: Cold outreach: campaigns, email accounts, lead lists, and analytics. Connect with an API key and set per-action permissions in Paperclip.
---

# Instantly

Cold outreach: campaigns, email accounts, lead lists, and analytics.

## Before you connect

- A Instantly account with access to the resources you want agents to use.
- For key-based setup, **Instantly API key** from [Instantly](https://app.instantly.ai/app/settings/integrations).

## Connect Instantly

1. Open **Plugins**, select **Instantly**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Instantly API key** and select **Connect**.

Create an API key in [Instantly Settings -> Integrations -> API Keys](https://app.instantly.ai/app/settings/integrations). Paperclip stores the key in its encrypted vault and authenticates against `https://mcp.instantly.ai/mcp`.

Paperclip connects to `https://mcp.instantly.ai/mcp`.

## What agents can do

Paperclip classifies Instantly's tools by risk level:

- **Read** — 154 actions, including `account_mappings_get`, `accounts_ctd_status`, `agent_items_list`, `analytics_campaign_overview`, `analytics_campaign_steps`, `analytics_daily_account`, `audit_logs_list`, `blocklist_get`, `blocklist_list`, `campaigns_count_launched`, and 144 more.
- **Write** — 116 actions, including `accounts_mark_fixed`, `accounts_pause`, `accounts_resume`, `accounts_test_vitals`, `accounts_warmup_disable`, `accounts_warmup_enable`, `activate_campaign`, `add_leads_to_campaign_or_list_bulk`, `blocklist_create`, `campaigns_bulk_pause`, and 106 more.
- **Destructive** — 34 actions, including `company_list_delete`, `crm_actions_delete_phone_number`, `custom_prompt_templates_delete`, `custom_tags_delete`, `delete_account`, `delete_campaign`, `delete_lead`, `delete_lead_list`, `dfy_orders_cancel`, `email_delete`, and 24 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Instantly, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/instantly/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Instantly documentation](https://developer.instantly.ai/)
