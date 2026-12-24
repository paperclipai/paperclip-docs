---
paperclip_version: v2026.1221.0
seo_title: Rootly Connector
seo_description: Incidents, alerts, on-call schedules, services, and retrospectives. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Rootly

Incidents, alerts, on-call schedules, services, and retrospectives.

> **Warning:** A Rootly account. Write tools can create or update incidents, alerts, workflows, and on-call resources in your Rootly organization.

## Before you connect

- A Rootly account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Rootly

1. Open **Plugins**, select **Rootly**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Rootly.

Sign in to Rootly and approve access. Agents can search and manage incidents, alerts, on-call schedules, services, and retrospectives in your authorized Rootly organization.

Paperclip connects to `https://mcp.rootly.com/mcp`.

## What agents can do

Paperclip classifies Rootly's tools by risk level:

- **Read** — 155 actions, including `check_responder_availability`, `collect_incidents`, `count_observability_logs`, `find_related_incidents`, `get_ai_automation`, `get_ai_automation_run`, `get_ai_automation_trigger_options`, `get_ai_skill`, `get_ai_skill_version`, `get_alert`, and 145 more.
- **Write** — 60 actions, including `attach_alert`, `create_ai_automation`, `create_ai_skill`, `create_alert`, `create_alert_event`, `create_alert_group`, `create_alert_route`, `create_alert_urgency`, `create_alerts_source`, `create_catalog`, and 50 more.
- **Destructive** — 62 actions, including `acknowledge_alert`, `cancel_investigation`, `create_override_shift`, `create_workflow_run`, `patch_alert_route`, `resolve_alert`, `run_ai_automation`, `update_ai_automation`, `update_ai_skill`, `update_alert`, and 52 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Rootly, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/rootly/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Rootly documentation](https://docs.rootly.com/)
