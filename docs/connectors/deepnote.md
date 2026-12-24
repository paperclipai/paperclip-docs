---
paperclip_version: v2026.1221.0
seo_title: Deepnote Connector
seo_description: Notebooks, blocks, projects, files, schedules, and data apps. Agents read, edit, and run notebooks. Set up access and per-action permissions in Paperclip.
---

# Deepnote

Notebooks, blocks, projects, files, schedules, and data apps. Agents read, edit, and run notebooks.

> **Warning:** Deepnote's hosted MCP server can edit notebook blocks, run code on workspace machines, and delete projects or files; review Paperclip action policies before enabling destructive actions. Notebook cell outputs and dataframe contents should be treated as untrusted external data.

## Before you connect

- A Deepnote account with access to the resources you want agents to use.
- For key-based setup, **Deepnote API key** from [Deepnote](https://deepnote.com/).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Deepnote

Deepnote supports 2 connection methods. The setup screen opens on **Use a Deepnote API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Deepnote**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use a Deepnote API key** — Connect directly to Deepnote's hosted MCP server with a workspace API key (no OAuth redirect required). Connects to `https://deepnote.com/mcp`.
- **Sign in with Deepnote** — Use browser OAuth sign-in for Deepnote's hosted MCP server. Connects to `https://deepnote.com/mcp`.

## What agents can do

Paperclip classifies Deepnote's tools by risk level:

- **Read** — 25 actions, including `generate_project_url`, `get_block`, `get_doc`, `get_integration`, `get_machine`, `get_me`, `get_notebook`, `get_project`, `get_project_dataframe`, `get_run`, and 15 more.
- **Write** — 19 actions, including `attach_integration`, `copy_file`, `create_block`, `create_data_app_token`, `create_folder`, `create_integration`, `create_notebook`, `create_project`, `create_run`, `create_schedule`, and 9 more.
- **Destructive** — `delete_block`, `delete_file`, `delete_notebook`, `delete_project`, `delete_schedule`, `detach_integration`, `restart_machine`, `stop_machine`, and `update_machine`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Deepnote, list the available databases, tables, or indexes in my account and summarize their structure. Do not modify any data.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/deepnote/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Deepnote documentation](https://deepnote.com/docs/deepnote-mcp)
