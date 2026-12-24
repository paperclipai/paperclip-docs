---
paperclip_version: v2026.1221.0
seo_title: Better Stack Connector
seo_description: Uptime monitors, SLA availability, status pages, and incidents. Agents acknowledge and resolve incidents. Manage agent access and permissions in Paperclip.
---

# Better Stack

Uptime monitors, SLA availability, status pages, and incidents. Agents acknowledge and resolve incidents.

## Before you connect

- A Better Stack account with access to the resources you want agents to use.
- For key-based setup, **Better Stack Uptime API token** from [Better Stack](https://uptime.betterstack.com/api-tokens).

## Connect Better Stack

1. Open **Plugins**, select **Better Stack**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Better Stack Uptime API token** and select **Connect**.

Open Better Stack Uptime -> Integrations -> API tokens (https://uptime.betterstack.com/api-tokens), create a Uptime API token, and paste it here. Paperclip stores the token in its encrypted vault and sends it as `Authorization: Bearer <token>`.

Paperclip connects to `https://uptime.betterstack.com/api/v2`.

## What agents can do

Paperclip provides 8 Better Stack actions:

- **Read** — `better_stack_list_monitors`, `better_stack_get_monitor`, `better_stack_get_monitor_sla`, `better_stack_list_incidents`, `better_stack_get_incident`, and `better_stack_list_status_pages`.
- **Write** — `better_stack_acknowledge_incident` and `better_stack_resolve_incident`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Better Stack, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/better-stack/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Better Stack documentation](https://betterstack.com/docs/uptime/api/getting-started-with-uptime-api/)
