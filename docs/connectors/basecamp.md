---
paperclip_version: v2026.1221.0
seo_title: Basecamp Connector
seo_description: Projects, to-dos, messages, Campfire chats, schedules, and documents in Basecamp. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Basecamp

Projects, to-dos, messages, Campfire chats, schedules, and documents in Basecamp.

> **Warning:** A Basecamp account with access to the target projects. The connection inherits the authorizing user's Basecamp permissions. Project messages, comments, and chat posts come from external collaborators and should be treated as untrusted content.

## Before you connect

- A Basecamp account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Basecamp

1. Open **Plugins**, select **Basecamp**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Basecamp.

Sign in to Basecamp and approve access for your account. All discovered tools start Allowed and can be narrowed anytime on Permissions.

Paperclip connects to `https://mcp.basecamp.com/mcp`.

## What agents can do

Paperclip classifies Basecamp's tools by risk level:

- **Read** — 137 actions, including `download_file`, `get_account`, `get_answer`, `get_answers_by_person`, `get_assigned_todos`, `get_basecamp_guide`, `get_bookmark`, `get_boost`, `get_bubble_ups`, `get_by_url`, and 127 more.
- **Write** — 41 actions, including `copy_recording`, `create_answer`, `create_attachment`, `create_bookmark`, `create_campfire_line`, `create_campfire_upload`, `create_card`, `create_card_column`, `create_card_step`, `create_chatbot`, and 31 more.
- **Destructive** — 128 actions, including `archive_message`, `archive_project`, `complete_card_step`, `complete_subtask`, `complete_todo`, `create_bubble_up`, `create_dock_tool`, `create_folder`, `create_template_library_copy`, `create_templatification`, and 118 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Basecamp, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/basecamp/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Basecamp documentation](https://github.com/basecamp/bc3-api)
