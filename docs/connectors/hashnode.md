---
paperclip_version: v2026.1221.0
seo_title: Hashnode Connector
seo_description: Publications, posts, drafts, series, and comments. Agents create, update, and publish posts and drafts. Set up access and per-action permissions in Paperclip.
---

# Hashnode

Publications, posts, drafts, series, and comments. Agents create, update, and publish posts and drafts.

> **Warning:** A Hashnode account (Free or paid). Write tools can create drafts, edit articles, and publish posts to your Hashnode publications.

## Before you connect

- A Hashnode account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Hashnode

1. Open **Plugins**, select **Hashnode**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Hashnode.

Sign in to Hashnode and approve access. Agents can inspect publications, read posts and drafts, and publish or manage articles in your authorized Hashnode account.

Paperclip connects to `https://mcp.hashnode.com/mcp`.

## What agents can do

Paperclip classifies Hashnode's tools by risk level:

- **Read** — 21 actions, including `get_draft`, `get_post`, `get_post_by_slug`, `get_publication`, `get_series`, `get_tag`, `get_user`, `list_all_drafts`, `list_all_scheduled_drafts`, `list_comments`, and 11 more.
- **Write** — `confirm_image_upload`, `create_draft`, `create_image_upload_url`, `create_post`, `publish_draft`, `reject_draft_submission`, `submit_draft_for_review`, `update_draft`, and `update_post`.
- **Destructive** — `delete_draft` and `delete_post`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Hashnode, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/hashnode/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Hashnode documentation](https://hashnode.com/)
