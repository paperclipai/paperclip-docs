---
paperclip_version: v2026.1221.0
seo_title: Softr Connector
seo_description: Softr apps, databases, tables, records, and workflows. Agents build and publish apps, manage records, and edit workflows.
---

# Softr

Softr apps, databases, tables, records, and workflows. Agents build and publish apps, manage records, and edit workflows.

> **Warning:** A Softr account (Free or paid). Write tools can create or modify apps, databases, tables, records, users, and workflows, and publish live apps.

## Before you connect

- A Softr account with access to the resources you want agents to use.
- For key-based setup, **Softr Personal Access Token** from [Softr](https://studio.softr.io).

## Connect Softr

1. Open **Plugins**, select **Softr**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Softr Personal Access Token** and select **Connect**.

Open Softr Studio account settings, create a Personal Access Token, and paste it below to connect immediately.

Paperclip connects to `https://mcp.softr.io/mcp`.

## What agents can do

Paperclip classifies Softr's tools by risk level:

- **Read** — 64 actions, including `ai_list_models`, `application_get`, `application_get_access_overview`, `application_get_domain_status`, `application_get_integration_proxy_target`, `application_get_logs`, `application_get_mcp_settings`, `application_get_user_connection`, `application_list`, `application_list_data_restrictions`, and 54 more.
- **Write** — 31 actions, including `application_add_user`, `application_check`, `application_connect_agent`, `application_create`, `application_create_domain_setup_link`, `application_create_user_group`, `application_install_dependencies`, `application_open`, `application_page_create`, `application_page_list`, and 21 more.
- **Destructive** — 79 actions, including `application_apply_pattern`, `application_call_server_function`, `application_configure_email_sender`, `application_configure_sign_in`, `application_configure_sign_up`, `application_configure_user_sessions`, `application_create_user_connection`, `application_delete_data_restriction`, `application_delete_user_group`, `application_edit_file`, and 69 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Softr, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/softr/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Softr documentation](https://docs.softr.io)
