---
paperclip_version: v2026.1221.0
seo_title: Datadog Connector
seo_description: Dashboards, monitors, metrics, events, logs, and hosts. Agents create and mute monitors. Connect with an API key and set per-action permissions in Paperclip.
---

# Datadog

Dashboards, monitors, metrics, events, logs, and hosts. Agents create and mute monitors.

> **Warning:** A Datadog account (Free or paid). Write tools can create monitors, mute monitors, and post events in your Datadog organization.

## Before you connect

- A Datadog account with access to the resources you want agents to use.
- For key-based setup, **Datadog API & Application key pair** from [Datadog](https://app.datadoghq.com/organization-settings/application-keys).
- Account or instance details when prompted: **Datadog site** (optional).

## Connect Datadog

1. Open **Plugins**, select **Datadog**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Datadog site** and paste your credential into **Datadog API & Application key pair**, then select **Connect**.

Create an API Key and Application Key in Datadog under Organization Settings -> API Keys / Application Keys, then paste them as `<DD_API_KEY>:<DD_APPLICATION_KEY>`.

Paperclip connects to `https://api.datadoghq.com`.

## What agents can do

Paperclip provides 12 Datadog actions:

- **Read** — `datadog_validate`, `datadog_list_dashboards`, `datadog_get_dashboard`, `datadog_list_monitors`, `datadog_get_monitor`, `datadog_query_metrics`, `datadog_list_events`, `datadog_search_logs`, and `datadog_list_hosts`.
- **Write** — `datadog_create_monitor`, `datadog_mute_monitor`, and `datadog_create_event`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Datadog, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/datadog/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Datadog documentation](https://docs.datadoghq.com/api/latest/)
