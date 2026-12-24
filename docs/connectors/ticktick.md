---
paperclip_version: v2026.1221.0
seo_title: TickTick Connector
seo_description: Tasks, projects, and lists. Agents search, create, update, and complete tasks. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# TickTick

Tasks, projects, and lists. Agents search, create, update, and complete tasks.

> **Warning:** A TickTick account with MCP access. Write tools can create, edit, complete, and delete tasks and projects.

## Before you connect

- A TickTick account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect TickTick

1. Open **Plugins**, select **TickTick**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in TickTick.

Sign in to TickTick and approve access. Agents can read, create, update, and complete tasks and projects in your authorized TickTick account.

Paperclip connects to `https://mcp.ticktick.com`.

## What agents can do

Paperclip classifies TickTick's tools by risk level:

- **Read** — 33 actions, including `fetch`, `filter_tasks`, `get_comment`, `get_focus`, `get_focuses_by_time`, `get_habit`, `get_habit_checkins`, `get_project_by_id`, `get_project_with_undone_tasks`, `get_task_attachment_download_url`, and 23 more.
- **Write** — 25 actions, including `add_comment`, `assign_task`, `batch_add_tasks`, `batch_update_tasks`, `complete_checklist_item`, `complete_task`, `complete_tasks_in_project`, `create_column`, `create_focus`, `create_habit`, and 15 more.
- **Destructive** — `delete_comment`, `delete_focus`, `delete_project_group`, `delete_tag`, and `delete_task`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using TickTick, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/ticktick/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [TickTick documentation](https://help.ticktick.com/articles/7438129581631995904)
