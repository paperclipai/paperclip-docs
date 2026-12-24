---
paperclip_version: v2026.1221.0
seo_title: Typefully Connector
seo_description: Social media drafts, queues, tags, comments, and engagements. Agents create and edit drafts and set the queue schedule.
---

# Typefully

Social media drafts, queues, tags, comments, and engagements. Agents create and edit drafts and set the queue schedule.

## Before you connect

- A Typefully account with access to the resources you want agents to use.
- For key-based setup, **Typefully API key** from [Typefully](https://typefully.com/settings/api).

## Connect Typefully

1. Open **Plugins**, select **Typefully**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Typefully API key** and select **Connect**.

Create an API key in Typefully Settings -> API & Integrations. Paperclip stores the key in its encrypted vault and connects to Typefully's official hosted MCP server.

Paperclip connects to `https://mcp.typefully.com/mcp`.

## What agents can do

Paperclip classifies Typefully's tools by risk level:

- **Read** — 13 actions, including `get_me`, `list_social_sets`, `get_social_set_details`, `list_drafts`, `get_draft`, `get_media_status`, `list_tags`, `get_queue_schedule`, `get_queue`, `linkedin_resolve_linkedin_organization_from_url`, and 3 more.
- **Write** — 13 actions, including `create_draft`, `edit_draft`, `create_media_upload`, `update_media`, `create_tag`, `queue_put_queue_schedule`, `create_comment`, `comments_add_comment_to_thread`, `comments_resolve_thread`, `update_comment`, and 3 more.
- **Destructive** — `delete_draft`, `delete_comment`, and `delete_thread`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Typefully, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/typefully/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Typefully documentation](https://typefully.com/docs/api)
