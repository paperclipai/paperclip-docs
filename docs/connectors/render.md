---
paperclip_version: v2026.1221.0
seo_title: Render Connector
seo_description: Workspaces, web services, static sites, Postgres databases, logs, metrics, deploys, and workflows. Set up access and per-action permissions in Paperclip.
---

# Render

Workspaces, web services, static sites, Postgres databases, logs, metrics, deploys, and workflows.

> **Warning:** A Render account (Free Hobby or paid). Write tools can create services, update environment variables, trigger deploys, and suspend running services.

## Before you connect

- A Render account with access to the resources you want agents to use.
- For key-based setup, **Render API key** from [Render](https://dashboard.render.com/u/settings#api-keys).

## Connect Render

1. Open **Plugins**, select **Render**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Render API key** and select **Connect**.

Create a Render API key in Account Settings -> API Keys and paste it here. Paperclip stores it in its encrypted vault and connects to https://mcp.render.com/mcp.

Paperclip connects to `https://mcp.render.com/mcp`.

## What agents can do

Paperclip classifies Render's tools by risk level:

- **Read** — 35 actions, including `get_blueprint`, `get_deploy`, `get_flow`, `get_flow_run`, `get_flow_run_results`, `get_flow_run_step`, `get_key_value`, `get_metrics`, `get_postgres`, `get_selected_workspace`, and 25 more.
- **Write** — 20 actions, including `approve_blueprint`, `create_blueprint`, `create_cron_job`, `create_key_value`, `create_postgres`, `create_static_site`, `create_web_service`, `create_workflow`, `create_workflow_version`, `plan_blueprint`, and 10 more.
- **Destructive** — `cancel_cron_job_run`, `cancel_flow_run`, `cancel_task_run`, and `suspend_service`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Render, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/render/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Render documentation](https://render.com/docs/mcp-server)
