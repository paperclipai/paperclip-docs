---
paperclip_version: v2026.1221.0
seo_title: Courier Connector
seo_description: Notification templates, delivery logs, recipient profiles, and lists. Agents send notifications and update profiles.
---

# Courier

Notification templates, delivery logs, recipient profiles, and lists. Agents send notifications and update profiles.

## Before you connect

- A Courier account with access to the resources you want agents to use.
- For key-based setup, **API key** from [Courier](https://app.courier.com/settings/api-keys).

## Connect Courier

1. Open **Plugins**, select **Courier**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API key** and select **Connect**.

Inspect Courier notification templates, delivery logs, recipient profiles, and lists, and send messages or update profiles via Courier's REST API.

Paperclip connects to `https://api.courier.com`.

## What agents can do

Paperclip classifies Courier's tools by risk level:

- **Read** — `courier_list_notifications`, `courier_list_messages`, `courier_get_message`, `courier_get_profile`, and `courier_list_lists`.
- **Write** — `courier_upsert_profile` and `courier_send_message`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Courier, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/courier/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Courier documentation](https://www.courier.com/docs/reference)
