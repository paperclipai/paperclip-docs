---
paperclip_version: v2026.1221.0
seo_title: Cronitor Connector
seo_description: Cron job, heartbeat, and uptime monitors, and their issues. Agents create, update, pause, and delete monitors.
---

# Cronitor

Cron job, heartbeat, and uptime monitors, and their issues. Agents create, update, pause, and delete monitors.

## Before you connect

- A Cronitor account with access to the resources you want agents to use.
- For key-based setup, **Cronitor API Key** from [Cronitor](https://cronitor.io/app/settings/api).

## Connect Cronitor

1. Open **Plugins**, select **Cronitor**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Cronitor API Key** and select **Connect**.

Create an API key in [Cronitor Settings → API](https://cronitor.io/app/settings/api) with monitor read/write access and paste it below. Paperclip stores the key in your encrypted vault and authenticates requests over HTTP Basic Auth.

Paperclip connects to `https://cronitor.io/api`.

## What agents can do

Paperclip classifies Cronitor's tools by risk level:

- **Read** — `cronitor_list_monitors`, `cronitor_get_monitor`, `cronitor_list_issues`, and `cronitor_list_notification_templates`.
- **Write** — `cronitor_upsert_monitor` and `cronitor_pause_monitor`.
- **Destructive** — `cronitor_delete_monitor`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Cronitor, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/cronitor/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Cronitor documentation](https://cronitor.io/docs/api)
