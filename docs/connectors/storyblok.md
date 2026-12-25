---
paperclip_version: v2026.1221.0
seo_title: Storyblok Connector
seo_description: Spaces, stories, components, and assets. Agents create and update stories. Connect with an API key and set per-action permissions in Paperclip.
---

# Storyblok

Spaces, stories, components, and assets. Agents create and update stories.

## Before you connect

- A Storyblok account with access to the resources you want agents to use.
- For key-based setup, **Storyblok Personal Access Token** from [Storyblok](https://app.storyblok.com/#/me/account?tab=token).

## Connect Storyblok

1. Open **Plugins**, select **Storyblok**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Storyblok Personal Access Token** and select **Connect**.

In Storyblok, open My Account -> Personal access tokens, create a token for Paperclip, and paste it below.

Paperclip connects to `https://mapi.storyblok.com/v1`.

## What agents can do

Paperclip provides 7 Storyblok actions:

- **Read** — `storyblok_list_spaces`, `storyblok_list_stories`, `storyblok_get_story`, `storyblok_list_components`, and `storyblok_list_assets`.
- **Write** — `storyblok_create_story` and `storyblok_update_story`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Storyblok, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/storyblok/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Storyblok documentation](https://www.storyblok.com/docs/api/management)
