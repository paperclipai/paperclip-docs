---
paperclip_version: v2026.1221.0
seo_title: Sanity Connector
seo_description: Query, create, edit, and publish documents, and work with schemas, datasets, and releases. Set up access and per-action permissions in Paperclip.
---

# Sanity

Query, create, edit, and publish documents, and work with schemas, datasets, and releases.

> **Warning:** A Sanity account with access to the relevant projects and datasets. Write tools can create, patch, publish, and delete content. A Sanity project API token. Permissions are bounded by the token's configured role.

## Before you connect

- A Sanity account with access to the resources you want agents to use.
- For key-based setup, **Sanity API token** from [Sanity](https://www.sanity.io/manage).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Sanity

Sanity supports 2 connection methods. The setup screen opens on **Sign in with Sanity** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Sanity**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Sign in with Sanity** — Use browser sign-in for Sanity's official hosted MCP server. Connects to `https://mcp.sanity.io`.
- **Use an API token** — Use a project API token when browser sign-in is not suitable. Connects to `https://mcp.sanity.io`.

## What agents can do

Paperclip classifies Sanity's tools by risk level:

- **Read** — 37 actions, including `_get_ui_context`, `assets_upload_status`, `cors_origins_list`, `documents_validate`, `get_document`, `get_project_studios`, `get_sanity_rules`, `get_schema`, `list_datasets`, `list_embeddings_indices`, and 27 more.
- **Write** — 25 actions, including `add_cors_origin`, `create_dataset`, `create_documents`, `create_project`, `create_release`, `create_version`, `dataset_assets_upload_from_file`, `dataset_assets_upload_from_url`, `dataset_assets_upload_from_web_chatgpt`, `generate_image`, and 15 more.
- **Destructive** — 14 actions, including `cors_origins_delete`, `deploy_schema`, `deploy_studio`, `discard_drafts`, `media_library_discard_drafts`, `media_library_patch_documents`, `patch_documents`, `run_sanity_cli`, `schema_fields_patch`, `schema_types_delete`, and 4 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Sanity, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/sanity/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Sanity documentation](https://www.sanity.io/docs/ai/mcp-server)
