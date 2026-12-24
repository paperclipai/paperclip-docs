---
paperclip_version: v2026.1221.0
seo_title: Eventbrite Connector
seo_description: Organizations, events, venues, orders, and attendees. Agents create and publish events. Connect with an API key and set per-action permissions in Paperclip.
---

# Eventbrite

Organizations, events, venues, orders, and attendees. Agents create and publish events.

## Before you connect

- A Eventbrite account with access to the resources you want agents to use.
- For key-based setup, **Eventbrite Private Token** from [Eventbrite](https://www.eventbrite.com/account-settings/apps).

## Connect Eventbrite

1. Open **Plugins**, select **Eventbrite**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Eventbrite Private Token** and select **Connect**.

Open Eventbrite Account Settings -> Developer Links -> API Keys, copy your Private Token, and paste it below. Paperclip stores the token in its encrypted vault and authenticates requests with `Authorization: Bearer <token>`.

Paperclip connects to `https://www.eventbriteapi.com/v3`.

## What agents can do

Paperclip provides 9 Eventbrite actions:

- **Read** — `eventbrite_get_current_user`, `eventbrite_list_organizations`, `eventbrite_list_events`, `eventbrite_get_event`, `eventbrite_list_event_orders`, `eventbrite_list_event_attendees`, and `eventbrite_list_venues`.
- **Write** — `eventbrite_create_event` and `eventbrite_publish_event`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Eventbrite, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/eventbrite/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Eventbrite documentation](https://www.eventbrite.com/platform/api)
