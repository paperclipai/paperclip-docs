---
paperclip_version: v2026.1221.0
seo_title: EmailOctopus Connector
seo_description: Email lists, contacts, tags, and campaigns. Agents add and update contacts. Connect with an API key and set per-action permissions in Paperclip.
---

# EmailOctopus

Email lists, contacts, tags, and campaigns. Agents add and update contacts.

## Before you connect

- A EmailOctopus account with access to the resources you want agents to use.
- For key-based setup, **EmailOctopus API key** from [EmailOctopus](https://emailoctopus.com/dashboard).

## Connect EmailOctopus

1. Open **Plugins**, select **EmailOctopus**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **EmailOctopus API key** and select **Connect**.

Create a REST API v2 key in EmailOctopus under Integrations & API → API keys (https://emailoctopus.com/api-documentation/v2) and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://api.emailoctopus.com`.

## What agents can do

Paperclip classifies EmailOctopus's tools by risk level:

- **Read** — `emailoctopus_list_lists`, `emailoctopus_get_list`, `emailoctopus_list_contacts`, `emailoctopus_get_contact`, `emailoctopus_list_tags`, and `emailoctopus_list_campaigns`.
- **Write** — `emailoctopus_create_contact` and `emailoctopus_update_contact`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using EmailOctopus, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/emailoctopus/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [EmailOctopus documentation](https://emailoctopus.com/api-documentation/v2)
