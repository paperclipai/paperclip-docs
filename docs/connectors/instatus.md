---
paperclip_version: v2026.1221.0
seo_title: Instatus Connector
seo_description: Status pages, components, incidents, and maintenances. Agents create incidents, post incident updates, and change component status.
---

# Instatus

Status pages, components, incidents, and maintenances. Agents create incidents, post incident updates, and change component status.

## Before you connect

- A Instatus account with access to the resources you want agents to use.
- For key-based setup, **Instatus API key** from [Instatus](https://instatus.com/dashboard).

## Connect Instatus

1. Open **Plugins**, select **Instatus**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Instatus API key** and select **Connect**.

Create an API key in Instatus Dashboard -> Developer -> API Keys. Paperclip stores the key in its encrypted vault and sends it as a Bearer token to https://api.instatus.com.

Paperclip connects to `https://api.instatus.com`.

## What agents can do

Paperclip classifies Instatus's tools by risk level:

- **Read** — `instatus_list_pages`, `instatus_list_components`, `instatus_list_incidents`, `instatus_get_incident`, and `instatus_list_maintenances`.
- **Write** — `instatus_create_incident`, `instatus_add_incident_update`, and `instatus_update_component_status`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Instatus, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/instatus/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Instatus documentation](https://instatus.com/help/api)
