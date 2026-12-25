---
paperclip_version: v2026.1221.0
seo_title: Svix Connector
seo_description: Webhook applications, endpoints, event types, and messages. Agents create applications and messages. Set up access and per-action permissions in Paperclip.
---

# Svix

Webhook applications, endpoints, event types, and messages. Agents create applications and messages.

## Before you connect

- A Svix account with access to the resources you want agents to use.
- For key-based setup, **Svix API token** from [Svix](https://dashboard.svix.com/api-access).

## Connect Svix

1. Open **Plugins**, select **Svix**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Svix API token** and select **Connect**.

Open Svix Dashboard → API Access and copy your environment API token (regional tokens ending in `.us`, `.eu`, `.in`, `.ca`, or `.au` are routed automatically). Paperclip stores the token in its encrypted vault and authenticates via `Authorization: Bearer`.

Paperclip connects to `https://api.svix.com/api/v1`.

## What agents can do

Paperclip classifies Svix's tools by risk level:

- **Read** — `svix_list_apps`, `svix_get_app`, `svix_list_endpoints`, `svix_list_messages`, and `svix_list_event_types`.
- **Write** — `svix_create_app` and `svix_create_message`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Svix, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/svix/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Svix documentation](https://api.svix.com/docs)
