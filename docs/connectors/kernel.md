---
paperclip_version: v2026.1221.0
seo_title: Kernel Connector
seo_description: Cloud browsers, profiles, apps, and Playwright sessions. Connect with browser sign-in or an API key and set per-action permissions in Paperclip.
---

# Kernel

Cloud browsers, profiles, apps, and Playwright sessions.

> **Warning:** All read and write actions start Allowed; adjust any tool to Ask first or Blocked on the Permissions screen.

## Before you connect

- A Kernel account with access to the resources you want agents to use.
- For key-based setup, **Kernel API key** from [Kernel](https://dashboard.onkernel.com/).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Kernel

Kernel supports 2 connection methods. The setup screen opens on **Use a Kernel API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Kernel**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use a Kernel API key** — Connect with a Kernel API key for instant, zero-redirect access to Kernel's hosted MCP server. Connects to `https://mcp.onkernel.com/mcp`.
- **Sign in with Kernel** — Use browser sign-in for Kernel's provider-hosted MCP server. Connects to `https://mcp.onkernel.com/mcp`.

## What agents can do

Paperclip classifies Kernel's tools by risk level:

- **Read** — `get_connection_context`, `list_audit_logs`, and `search_docs`.
- **Write** — `begin_auth_login`, `get_more_tools`, `manage_tasks`, `open_auth_login`, and `submit_feedback`.
- **Destructive** — 30 actions, including `browser_curl`, `browser_repl`, `computer_action`, `exec_command`, `execute_playwright_code`, `manage_api_keys`, `manage_apps`, `manage_auth_connections`, `manage_browser_files`, `manage_browser_pools`, and 20 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Kernel, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/kernel/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Kernel documentation](https://www.kernel.sh/docs/reference/mcp-server/)
