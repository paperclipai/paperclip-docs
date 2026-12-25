---
paperclip_version: v2026.1221.0
seo_title: Prismic Connector
seo_description: Headless CMS repositories, custom types, slices, documents, and releases. Agents create and update documents and publish releases.
---

# Prismic

Headless CMS repositories, custom types, slices, documents, and releases. Agents create and update documents and publish releases.

## Before you connect

- A Prismic account with access to the resources you want agents to use.

## Connect Prismic

1. Open **Plugins**, select **Prismic**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Prismic.

Connect your Prismic account in the browser using OAuth 2.0 DCR against Prismic's official hosted MCP server (`https://mcp.prismic.io/mcp`). Paperclip stores your OAuth tokens in its encrypted vault and lets you manage individual tool permissions.

Paperclip connects to `https://mcp.prismic.io/mcp`.

## What agents can do

Paperclip classifies Prismic's tools by risk level:

- **Read** — 24 actions, including `app_get_release_publication`, `app_track_next_step`, `diff_documents`, `diff_release`, `get_custom_type`, `get_document`, `get_document_publication`, `get_documents`, `get_field_shapes`, `get_shared_slice`, and 14 more.
- **Write** — `create_document`, `create_release`, `restore_document_version`, `submit_feedback`, `update_release`, `upload_asset`, and `upload_assets`.
- **Destructive** — `app_confirm_publish_release`, `archive_documents`, `delete_releases`, `publish_release`, `replace_document`, `update_asset_tags`, `update_assets`, `update_document`, `update_documents`, and `update_draft_document`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Prismic, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/prismic/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Prismic documentation](https://prismic.io/docs/ai)
