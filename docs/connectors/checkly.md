---
paperclip_version: v2026.1221.0
seo_title: Checkly Connector
seo_description: Synthetic API and browser checks, their results, alert channels, groups, and dashboards. Agents create API checks and update checks.
---

# Checkly

Synthetic API and browser checks, their results, alert channels, groups, and dashboards. Agents create API checks and update checks.

## Before you connect

- A Checkly account with access to the resources you want agents to use.
- For key-based setup, **Checkly API key** from [Checkly](https://app.checklyhq.com/settings/user/api-keys).
- Account or instance details when prompted: **Checkly Account ID**.

## Connect Checkly

1. Open **Plugins**, select **Checkly**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Checkly Account ID** and paste your credential into **Checkly API key**, then select **Connect**.

Create a Checkly API key in Account Settings -> API Keys and copy your Account ID UUID from Account Settings -> General. Paperclip scopes every call to that Account ID and excludes destructive deletion in v1.

Paperclip connects to `https://api.checklyhq.com/v1`.

## What agents can do

Paperclip classifies Checkly's tools by risk level:

- **Read** — `checkly_list_checks`, `checkly_get_check`, `checkly_list_check_results`, `checkly_list_check_groups`, `checkly_list_alert_channels`, and `checkly_list_dashboards`.
- **Write** — `checkly_create_api_check` and `checkly_update_check`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Checkly, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/checkly/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Checkly documentation](https://developers.checklyhq.com/reference/getting-started)
