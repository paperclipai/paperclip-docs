---
paperclip_version: v2026.1221.0
seo_title: Mailchimp Connector
seo_description: Audiences, subscribers, and campaigns. Agents manage subscriber tags and draft campaigns. Connect with an API key and set per-action permissions in Paperclip.
---

# Mailchimp

Audiences, subscribers, and campaigns. Agents manage subscriber tags and draft campaigns.

> **Warning:** A Mailchimp account (Free or paid). Write tools can add or update audience subscribers, change member tags, and create or edit draft email campaigns.

## Before you connect

- A Mailchimp account with access to the resources you want agents to use.
- For key-based setup, **Mailchimp API key** from [Mailchimp](https://admin.mailchimp.com/account/api/).

## Connect Mailchimp

1. Open **Plugins**, select **Mailchimp**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Mailchimp API key** and select **Connect**.

Paste your Mailchimp API key (including the `-usX` data-center suffix). Paperclip stores it in its encrypted vault and authenticates with Mailchimp Marketing API v3.0.

Paperclip connects to `https://api.mailchimp.com/3.0`.

## What agents can do

Paperclip provides 11 Mailchimp actions:

- **Read** — `mailchimp_get_account`, `mailchimp_list_audiences`, `mailchimp_get_audience`, `mailchimp_list_members`, `mailchimp_get_member`, `mailchimp_list_campaigns`, and `mailchimp_get_campaign`.
- **Write** — `mailchimp_upsert_member`, `mailchimp_update_member_tags`, `mailchimp_create_campaign`, and `mailchimp_set_campaign_content`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Mailchimp, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/mailchimp/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Mailchimp documentation](https://mailchimp.com/developer/marketing/api/)
