---
paperclip_version: v2026.1221.0
seo_title: Knock Connector
seo_description: Notification workflows, recipients, templates, environments, and message delivery. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Knock

Notification workflows, recipients, templates, environments, and message delivery. Agents read messages and delivery logs, and read and write through Knock's management API.

## Before you connect

- A Knock account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Knock

1. Open **Plugins**, select **Knock**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Knock.

Inspect Knock workflows, environments, users, and message delivery logs, and manage notification templates and triggers via Knock's official hosted MCP server.

Paperclip connects to `https://mcp.knock.app/mcp`.

## What agents can do

Paperclip classifies Knock's tools by risk level:

- **Read** — `execute_mapi_read`, `get_knock_agent`, `get_message`, `get_message_content`, `get_message_delivery_logs`, `get_message_events`, `get_more_tools`, `list_environments`, `search_documentation`, and `search_mapi`.
- **Write** — `execute_mapi_write`, `start_knock_agent`, and `stop_knock_agent`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Knock, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/knock/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Knock documentation](https://docs.knock.app/developer-tools/mcp-server)
