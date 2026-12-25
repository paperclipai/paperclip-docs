---
paperclip_version: v2026.1221.0
seo_title: Grafana Connector
seo_description: Dashboards, folders, data sources, annotations, and alerts in Grafana Cloud. Agents save dashboards and create folders and annotations.
---

# Grafana

Dashboards, folders, data sources, annotations, and alerts in Grafana Cloud. Agents save dashboards and create folders and annotations.

> **Warning:** Available operations depend on the Grafana Service Account's assigned RBAC role (Viewer, Editor, or Admin). Dashboard content and alert annotations may include external data and should be treated as untrusted.

## Before you connect

- A Grafana account with access to the resources you want agents to use.
- For key-based setup, **Grafana Service Account token** from [Grafana](https://grafana.com/docs/grafana/latest/administration/service-accounts/).
- Account or instance details when prompted: **Grafana Cloud stack slug**.

## Connect Grafana

1. Open **Plugins**, select **Grafana**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Grafana Cloud stack slug** and paste your credential into **Grafana Service Account token**, then select **Connect**.

Enter your Grafana Cloud stack slug (the subdomain before `.grafana.net`) and a Service Account token from Administration → Users and access → Service accounts. Paperclip stores the token in its encrypted vault. All discovered tools start Allowed and can be narrowed anytime on Permissions.

Paperclip connects to `https://{stack}.grafana.net/api`.

## What agents can do

Paperclip provides 10 Grafana actions:

- **Read** — `grafana_list_folders`, `grafana_search`, `grafana_get_dashboard`, `grafana_list_datasources`, `grafana_list_annotations`, `grafana_list_alert_rules`, and `grafana_list_firing_alerts`.
- **Write** — `grafana_create_folder`, `grafana_create_annotation`, and `grafana_save_dashboard`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Grafana, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/grafana/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Grafana documentation](https://grafana.com/docs/grafana/latest/developers/http_api/)
