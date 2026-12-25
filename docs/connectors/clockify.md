---
paperclip_version: v2026.1221.0
seo_title: Clockify Connector
seo_description: Time tracking. Agents read workspaces, projects, tags, and time entries, log time, and create projects. Set up access and per-action permissions in Paperclip.
---

# Clockify

Time tracking. Agents read workspaces, projects, tags, and time entries, log time, and create projects.

## Before you connect

- A Clockify account with access to the resources you want agents to use.
- For key-based setup, **Clockify API key** from [Clockify](https://app.clockify.me/user/preferences#advanced).

## Connect Clockify

1. Open **Plugins**, select **Clockify**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Clockify API key** and select **Connect**.

In Clockify, open Preferences -> Advanced -> API, generate a key for Paperclip, and paste it below.

Paperclip connects to `https://api.clockify.me/api/v1`.

## What agents can do

Paperclip provides 7 Clockify actions:

- **Read** — `clockify_get_user`, `clockify_list_workspaces`, `clockify_list_projects`, `clockify_list_tags`, and `clockify_list_time_entries`.
- **Write** — `clockify_create_time_entry` and `clockify_create_project`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Clockify, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/clockify/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Clockify documentation](https://docs.clockify.me/)
