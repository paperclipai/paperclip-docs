---
paperclip_version: v2026.1221.0
seo_title: monday.com Connector
seo_description: Boards and items such as CRM deals and contacts. Connect with browser sign-in or an API key and set per-action permissions in Paperclip.
---

# monday.com

Boards and items such as CRM deals and contacts. Agents read boards, items, and updates, search items by column value, create items, update column values, post updates, and archive items.

> **Warning:** The hosted MCP server acts as the authorizing monday.com user and inherits that user's monday.com permissions. An account admin may also restrict MCP access to selected workspaces. An additional OAuth/DCR connection can require account-admin approval for Paperclip and its exact callback URL before user authorization completes. If approval is pending, reconnect after the account admin approves it.

## Before you connect

- A monday.com account with access to the resources you want agents to use.
- For key-based setup, **monday.com API token** from [monday.com](https://developer.monday.com/api-reference/docs/authentication).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect monday.com

monday.com supports 2 connection methods. The setup screen opens on **Connect with API token** by default; select **Change** to switch methods.

1. Open **Plugins**, select **monday.com**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect with API token** — Connect directly to the monday.com GraphQL API using your Personal API Token—no account-admin MCP approval required. Connects to `https://api.monday.com/v2`.
- **Sign in with monday.com (MCP)** — Connect the hosted monday.com MCP server using OAuth and dynamic client registration (requires account-admin MCP approval). Connects to `https://mcp.monday.com/mcp`.

## What agents can do

Paperclip classifies monday.com's tools by risk level:

- **Read** — `monday_get_current_user`, `monday_list_boards`, `monday_get_board`, `monday_list_board_items`, `monday_search_items_by_column`, `monday_get_item`, and `monday_list_item_updates`.
- **Write** — `monday_create_item`, `monday_update_item_columns`, and `monday_create_update`.
- **Destructive** — `monday_archive_item`.

Any tool not listed above is classified as **destructive** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using monday.com, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/monday/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [monday.com documentation](https://developer.monday.com/api-reference/docs/basics)
