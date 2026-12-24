---
paperclip_version: v2026.1221.0
seo_title: Canny Connector
seo_description: Customer feedback boards. Agents read posts, comments, and votes, add posts, comments, and votes, and change a post's status.
---

# Canny

Customer feedback boards. Agents read posts, comments, and votes, add posts, comments, and votes, and change a post's status.

> **Warning:** Canny API keys have workspace-level access to boards, posts, comments, votes, and users. Customer feedback and comments come from external users and should be treated as untrusted content.

## Before you connect

- A Canny account with access to the resources you want agents to use.
- For key-based setup, **Canny API key** from [Canny](https://canny.io/admin/settings/api).

## Connect Canny

1. Open **Plugins**, select **Canny**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Canny API key** and select **Connect**.

Copy your Secret API Key from Canny under Settings → API & Webhooks and paste it here. Paperclip stores the key in its encrypted vault. All discovered tools start Allowed and can be narrowed anytime on Permissions.

Paperclip connects to `https://canny.io/api/v1`.

## What agents can do

Paperclip provides 11 Canny actions:

- **Read** — `canny_list_boards`, `canny_list_posts`, `canny_get_post`, `canny_list_comments`, `canny_list_votes`, `canny_list_status_changes`, and `canny_list_users`.
- **Write** — `canny_create_post`, `canny_change_post_status`, `canny_create_comment`, and `canny_create_vote`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Canny, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/canny/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Canny documentation](https://developers.canny.io/api-reference)
