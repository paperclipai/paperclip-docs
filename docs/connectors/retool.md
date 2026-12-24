---
paperclip_version: v2026.1221.0
seo_title: Retool Connector
seo_description: Apps, workflows, resources, and organization details. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Retool

Apps, workflows, resources, and organization details.

> **Warning:** Requires a Retool workspace account. Write and admin scopes can modify apps, workflows, and workspace configuration.

## Before you connect

- A Retool account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Retool

1. Open **Plugins**, select **Retool**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Retool.

Sign in to your Retool workspace and approve access. Agents can read and manage authorized Retool apps, workflows, and resources through Retool's hosted MCP server.

Paperclip connects to `https://mcp.retool.com/mcp`.

## What agents can do

Paperclip classifies Retool's tools by risk level:

- **Read** — 36 actions, including `retool_get_access_list`, `retool_get_ai_credit_status`, `retool_get_app`, `retool_get_environment`, `retool_get_folder`, `retool_get_organization`, `retool_get_react_app_thread_activity_status`, `retool_get_resource`, `retool_get_resource_ts_definitions`, `retool_get_user`, and 26 more.
- **Write** — 18 actions, including `retool_cancel_react_app_thread_activity`, `retool_create_or_append_react_app_thread_message`, `retool_create_protected_react_app_merge_request`, `retool_create_resource`, `retool_create_user_invite`, `retool_enable_user`, `retool_grant_app_access`, `retool_publish_react_app`, `retool_report_tool_usage_feedback`, `retool_respond_to_react_app_thread_review`, and 8 more.
- **Destructive** — `retool_delete_user_invite`, `retool_delete_user_invite_attribute`, `retool_disable_user`, `retool_execute_resource_ts`, `retool_reset_user_2fa`, and `retool_revoke_app_access`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Retool, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/retool/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Retool documentation](https://docs.retool.com/)
