---
paperclip_version: v2026.1221.0
seo_title: Shortcut Connector
seo_description: Stories, epics, iterations, objectives, and docs. Agents search, create, and update them. Set up access and per-action permissions in Paperclip.
---

# Shortcut

Stories, epics, iterations, objectives, and docs. Agents search, create, and update them.

> **Warning:** A Shortcut account (Free or paid). Write and delete tools can create, edit, or delete stories, epics, iterations, objectives, and docs in your Shortcut workspace. A Shortcut account (Free or paid). Write tools can create and update stories, epics, iterations, objectives, and comments in your Shortcut workspace.

## Before you connect

- A Shortcut account with access to the resources you want agents to use.
- For key-based setup, **Shortcut API token** from [Shortcut](https://app.shortcut.com/settings/account/api-tokens).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Shortcut

Shortcut supports 2 connection methods. The setup screen opens on **Use a Shortcut API token** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Shortcut**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use a Shortcut API token** — Connect directly to Shortcut's official hosted MCP server with a Shortcut API token (no OAuth redirect needed). Connects to `https://mcp.shortcut.com/mcp`.
- **Sign in with Shortcut** — Use browser OAuth sign-in for Shortcut's official hosted MCP server. Connects to `https://mcp.shortcut.com/mcp`.

## What agents can do

Paperclip classifies Shortcut's tools by risk level:

- **Read** — 40 actions, including `get_current_iterations`, `get_doc`, `get_epic`, `get_file`, `get_iteration`, `get_member`, `get_objective`, `get_project`, `get_story`, `get_story_history`, and 30 more.
- **Write** — 18 actions, including `create_doc`, `create_epic`, `create_epic_comment`, `create_iteration`, `create_label`, `create_objective`, `create_stories`, `create_story`, `create_story_checklist_item`, `create_story_comment`, and 8 more.
- **Destructive** — `delete_epic`, `delete_iteration`, and `delete_objective`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Shortcut, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/shortcut/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Shortcut documentation](https://www.shortcut.com/help/integrations/mcp-server/)
