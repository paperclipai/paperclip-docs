---
paperclip_version: v2026.1221.0
seo_title: Adspirer Connector
seo_description: Paid ads on Google, Meta, LinkedIn, TikTok, and Amazon. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Adspirer

Paid ads on Google, Meta, LinkedIn, TikTok, and Amazon. Agents analyze campaign performance and wasted spend, research keywords, and create and update campaigns and budgets. Needs an Adspirer account with linked ad platforms.

> **Warning:** An Adspirer account (Free Forever or paid) with linked ad platforms is required. Write actions can create or modify campaigns, keywords, and budgets on connected ad accounts.

## Before you connect

- A Adspirer account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Adspirer

1. Open **Plugins**, select **Adspirer**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Adspirer.

Sign in to Adspirer and approve access. Paperclip registers its own OAuth client automatically, so you do not need to create an OAuth app. Connect your ad accounts inside Adspirer to query performance and manage campaigns.

Paperclip connects to `https://mcp.adspirer.com/mcp`.

## What agents can do

Paperclip classifies Adspirer's tools by risk level:

- **Read** — `analyze_search_terms`, `analyze_wasted_spend`, `get_campaign_performance`, `get_connections_status`, `get_linkedin_campaign_performance`, `get_meta_campaign_performance`, `get_usage_status`, `research_keywords`, and `suggest_ad_content`.
- **Write** — `add_negative_keywords`, `create_monitor`, `create_search_campaign`, `optimize_budget_allocation`, `switch_primary_account`, and `update_campaign`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Adspirer, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/adspirer/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Adspirer documentation](https://adspirer.com)
