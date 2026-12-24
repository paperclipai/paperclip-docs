---
paperclip_version: v2026.1221.0
seo_title: Figma Design Files Connector
seo_description: Connect Figma with a personal access token so agents can inspect files, nodes, versions, rendered images, and comments, and post new comments.
---

# Figma

Agents can work with Figma: inspect files, nodes, versions, rendered images, and comments, and post comments.

## Before you connect

- A Figma account and a personal access token. The setup screen asks for a token with the `current_user:read`, `file_content:read`, `file_comments:read`, `file_comments:write`, and `folders:read` scopes.

## Connect Figma

1. Open **Plugins** and select **Figma**.
2. Paste the token into the **Your Figma key** field. **Where do I find this?** opens your Figma settings.
3. Select **Connect**.

A personal access token is the only method. Paperclip sends agents' requests to `https://api.figma.com/v1`.

## What agents can do

Paperclip offers eight Figma actions:

- **Read** — `figma_get_me`, `figma_get_file`, `figma_get_file_nodes`, `figma_get_file_comments`, `figma_get_file_versions`, `figma_get_images`, and `figma_get_project_files`.
- **Write** — `figma_post_comment`.

## Choose access

Set what agents may do with each action on **Permissions**. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Figma, open the file at this link and list its pages and the open comments on it. Do not post anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/figma/)
- [Canva](canva.md) — create and organize designs.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Figma REST API documentation](https://www.figma.com/developers/api)
