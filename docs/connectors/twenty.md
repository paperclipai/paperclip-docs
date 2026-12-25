---
paperclip_version: v2026.1221.0
seo_title: Twenty Connector
seo_description: CRM companies, people, opportunities, views, dashboards, and workflows. Connect with an API key and set per-action permissions in Paperclip.
---

# Twenty

CRM companies, people, opportunities, views, dashboards, and workflows.

## Before you connect

- A Twenty account with access to the resources you want agents to use.
- For key-based setup, **Twenty API key** from [Twenty](https://app.twenty.com/settings/apis).

## Connect Twenty

1. Open **Plugins**, select **Twenty**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Twenty API key** and select **Connect**.

Create an API key in Twenty under Settings → APIs & Webhooks → API keys (https://app.twenty.com/settings/apis) and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://api.twenty.com/mcp`.

## What agents can do

Paperclip classifies Twenty's tools by risk level:

- **Read** — 33 actions, including `compute_step_output_schema`, `find_campaign_suppressions`, `find_connected_accounts`, `find_records`, `get_dashboard`, `get_field_metadata`, `get_object_metadata`, `get_page_layout_widget`, `get_validation_rules`, `get_view_fields`, and 23 more.
- **Write** — 57 actions, including `activate_workflow_version`, `add_page_layout_tab`, `add_page_layout_widget`, `complete_file_upload`, `create_calendar_event`, `create_complete_dashboard`, `create_complete_workflow`, `create_draft_from_workflow_version`, `create_field_metadata`, `create_file_upload`, and 47 more.
- **Destructive** — 16 actions, including `deactivate_workflow_version`, `delete_field_metadata`, `delete_navigation_menu_item`, `delete_object_metadata`, `delete_page_layout_widget`, `delete_records`, `delete_role`, `delete_view`, `delete_view_field`, `delete_view_filter`, and 6 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Twenty, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/twenty/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Twenty documentation](https://docs.twenty.com/developers/extend/api)
