---
paperclip_version: v2026.1221.0
seo_title: Toggl Track Connector
seo_description: Organizations, workspaces, projects, tags, and clients in Toggl Track. Agents create projects and tags. Set up access and per-action permissions in Paperclip.
---

# Toggl Track

Organizations, workspaces, projects, tags, and clients in Toggl Track. Agents create projects and tags.

## Before you connect

- A Toggl Track account with access to the resources you want agents to use.
- For key-based setup, **Toggl Track API token** from [Toggl Track](https://track.toggl.com/profile).

## Connect Toggl Track

1. Open **Plugins**, select **Toggl Track**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Toggl Track API token** and select **Connect**.

Create a scoped Toggl Track API token (`toggl_sk_...`) in your Toggl profile settings (https://track.toggl.com/profile) and paste it here. Paperclip stores the token in its encrypted vault and sends it as `Authorization: Bearer <token>` against `https://app.toggl.com/api`.

Paperclip connects to `https://app.toggl.com/api`.

## What agents can do

Paperclip provides 9 Toggl Track actions:

- **Read** — `toggl_get_user_settings`, `toggl_list_organizations`, `toggl_get_workspace_settings`, `toggl_list_projects`, `toggl_get_project`, `toggl_list_tags`, and `toggl_list_clients`.
- **Write** — `toggl_create_project` and `toggl_create_tag`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Toggl Track, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/toggl/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Toggl Track documentation](https://engineering.toggl.com/docs/)
