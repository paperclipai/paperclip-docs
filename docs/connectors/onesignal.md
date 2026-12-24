---
paperclip_version: v2026.1221.0
seo_title: OneSignal Connector
seo_description: Apps, notifications, segments, templates, and outcomes. Agents send and cancel notifications. Set up access and per-action permissions in Paperclip.
---

# OneSignal

Apps, notifications, segments, templates, and outcomes. Agents send and cancel notifications.

## Before you connect

- A OneSignal account with access to the resources you want agents to use.
- For key-based setup, **Your OneSignal REST API key** from [OneSignal](https://dashboard.onesignal.com).
- Account or instance details when prompted: **OneSignal App ID**.

## Connect OneSignal

1. Open **Plugins**, select **OneSignal**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **OneSignal App ID** and paste your credential into **Your OneSignal REST API key**, then select **Connect**.

Enter your OneSignal App ID and App REST API key from Settings → Keys & IDs. Paperclip stores the API key in the encrypted vault and attaches it via Authorization: Key.

Paperclip connects to `https://api.onesignal.com`.

## What agents can do

Paperclip classifies OneSignal's tools by risk level:

- **Read** — `onesignal_get_app`, `onesignal_list_notifications`, `onesignal_get_notification`, `onesignal_list_segments`, `onesignal_list_templates`, and `onesignal_get_outcomes`.
- **Write** — `onesignal_create_notification` and `onesignal_cancel_notification`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using OneSignal, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/onesignal/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [OneSignal documentation](https://documentation.onesignal.com/reference/rest-api-overview)
