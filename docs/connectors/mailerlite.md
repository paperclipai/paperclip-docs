---
paperclip_version: v2026.1221.0
seo_title: MailerLite Connector
seo_description: Subscribers, groups, campaigns, fields, and automations. Agents add subscribers and manage group membership. Manage agent access and permissions in Paperclip.
---

# MailerLite

Subscribers, groups, campaigns, fields, and automations. Agents add subscribers and manage group membership.

## Before you connect

- A MailerLite account with access to the resources you want agents to use.
- For key-based setup, **MailerLite API token** from [MailerLite](https://dashboard.mailerlite.com/integrations/api).

## Connect MailerLite

1. Open **Plugins**, select **MailerLite**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **MailerLite API token** and select **Connect**.

Open your MailerLite dashboard under Integrations → API (https://dashboard.mailerlite.com/integrations/api), generate a new API token, and paste it here. Paperclip stores the token in its encrypted vault and sends it as `Authorization: Bearer <token>`.

Paperclip connects to `https://connect.mailerlite.com/api`.

## What agents can do

Paperclip provides 10 MailerLite actions:

- **Read** — `mailerlite_list_subscribers`, `mailerlite_get_subscriber`, `mailerlite_list_groups`, `mailerlite_list_campaigns`, `mailerlite_list_fields`, and `mailerlite_list_automations`.
- **Write** — `mailerlite_upsert_subscriber`, `mailerlite_create_group`, `mailerlite_assign_subscriber_to_group`, and `mailerlite_unassign_subscriber_from_group`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using MailerLite, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/mailerlite/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [MailerLite documentation](https://developers.mailerlite.com/docs/)
