---
paperclip_version: v2026.1221.0
seo_title: Coda Connector
seo_description: Docs, pages, tables, and comments. Agents search, read, and update them. Set up access and per-action permissions in Paperclip.
---

# Coda

Docs, pages, tables, and comments. Agents search, read, and update them.

> **Warning:** Coda's hosted MCP server is currently in beta and requires an API token with the MCP scope. A Coda account; the hosted MCP service is currently beta.

## Before you connect

- A Coda account with access to the resources you want agents to use.
- For key-based setup, **Coda MCP API token** from [Coda](https://coda.io/account?openDialog=CREATE_API_TOKEN&scopeType=mcp#apiSettings).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Coda

Coda supports 2 connection methods. The setup screen opens on **Use an MCP API token** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Coda**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use an MCP API token** — Connect Coda's hosted MCP server directly with an MCP-scoped Coda API token. Connects to `https://coda.io/apis/mcp`.
- **Sign in with Coda** — Use browser sign-in for the provider-hosted MCP server. Connects to `https://coda.io/apis/mcp`.

## What agents can do

Paperclip classifies Coda's tools by risk level:

- **Read** — 14 actions, including `content_read`, `control_read`, `database_table_columns_read`, `database_table_rows_read`, `document_outline`, `formula_execute`, `notifications_list`, `page_describe`, `search`, `table_columns_read`, and 4 more.
- **Write** — 24 actions, including `allow_locked_page_edits`, `comment_add`, `comment_resolve`, `content_duplicate`, `content_image_upload`, `content_modify`, `control_manage`, `database_create`, `database_table_columns_manage`, `database_table_connect`, and 14 more.
- **Destructive** — 13 actions, including `comment_delete`, `control_delete`, `database_delete`, `database_table_columns_delete`, `database_table_delete`, `database_table_rows_delete`, `database_view_delete`, `document_delete`, `page_delete`, `table_columns_delete`, and 3 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Coda, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/coda/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Coda documentation](https://help.coda.io/hc/en-us/articles/44722769665549-Security-recommendations-for-the-Coda-MCP)
