---
paperclip_version: v2026.1221.0
seo_title: Dovetail Connector
seo_description: Customer research: projects, channels, highlights, docs, and insights. Agents search and read them, and create docs, highlights, and tags.
---

# Dovetail

Customer research: projects, channels, highlights, docs, and insights. Agents search and read them, and create docs, highlights, and tags.

> **Warning:** A Dovetail workspace account with a Personal API key. Customer interviews, feedback channels, and comments come from external sources and should be treated as untrusted content. Newly added tools on future catalog refreshes are quarantined until reviewed.

## Before you connect

- A Dovetail account with access to the resources you want agents to use.
- For key-based setup, **Dovetail API key** from [Dovetail](https://dovetail.com/settings/account).

## Connect Dovetail

1. Open **Plugins**, select **Dovetail**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Dovetail API key** and select **Connect**.

Create a Personal API key in Dovetail under Settings → Account → Personal API keys and paste it here. All discovered tools start Allowed and can be narrowed anytime on Permissions.

Paperclip connects to `https://dovetail.com/api/mcp`.

## What agents can do

Paperclip classifies Dovetail's tools by risk level:

- **Read** — 51 actions, including `list_channels`, `get_channel`, `list_channel_data`, `get_channel_datum`, `list_channel_themes`, `list_channel_evidence`, `list_channel_tags`, `list_ideas`, `get_idea`, `list_idea_comments`, and 41 more.
- **Write** — 22 actions, including `create_channel_datum`, `update_idea`, `create_idea_comment`, `create_folder`, `create_project`, `add_project_context_keywords`, `add_project_context_doc`, `link_workspace_field_group`, `create_data`, `import_file_to_data`, and 12 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Dovetail, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/dovetail/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Dovetail documentation](https://developers.dovetail.com/docs/mcp)
