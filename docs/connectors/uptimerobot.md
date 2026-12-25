---
paperclip_version: v2026.1221.0
seo_title: UptimeRobot Connector
seo_description: Uptime monitors, alert contacts, and status pages. Agents create, edit, and delete monitors. Set up access and per-action permissions in Paperclip.
---

# UptimeRobot

Uptime monitors, alert contacts, and status pages. Agents create, edit, and delete monitors.

## Before you connect

- A UptimeRobot account with access to the resources you want agents to use.
- For key-based setup, **UptimeRobot Main API Key** from [UptimeRobot](https://dashboard.uptimerobot.com/integrations).

## Connect UptimeRobot

1. Open **Plugins**, select **UptimeRobot**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **UptimeRobot Main API Key** and select **Connect**.

Copy your Main API key from [UptimeRobot Integrations & API](https://dashboard.uptimerobot.com/integrations) and paste it below. Paperclip stores the key in the encrypted vault and authenticates requests to `https://api.uptimerobot.com/v2`.

Paperclip connects to `https://api.uptimerobot.com/v2`.

## What agents can do

Paperclip classifies UptimeRobot's tools by risk level:

- **Read** — `uptimerobot_get_account_details`, `uptimerobot_list_monitors`, `uptimerobot_list_alert_contacts`, and `uptimerobot_list_status_pages`.
- **Write** — `uptimerobot_create_monitor` and `uptimerobot_edit_monitor`.
- **Destructive** — `uptimerobot_delete_monitor`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using UptimeRobot, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/uptimerobot/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [UptimeRobot documentation](https://uptimerobot.com/api/)
