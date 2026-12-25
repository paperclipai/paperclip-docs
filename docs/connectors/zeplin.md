---
paperclip_version: v2026.1221.0
seo_title: Zeplin Connector
seo_description: Design projects, screens, components, and styleguides. Agents post screen notes. Connect with an API key and set per-action permissions in Paperclip.
---

# Zeplin

Design projects, screens, components, and styleguides. Agents post screen notes.

## Before you connect

- A Zeplin account with access to the resources you want agents to use.
- For key-based setup, **Personal Access Token** from [Zeplin](https://app.zeplin.io/profile/developer).

## Connect Zeplin

1. Open **Plugins**, select **Zeplin**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Personal Access Token** and select **Connect**.

Generate a Personal Access Token at [app.zeplin.io/profile/developer](https://app.zeplin.io/profile/developer) and paste it below. Paperclip stores the token in the encrypted vault and sends it as an `Authorization: Bearer` header to `https://api.zeplin.dev/v1`.

Paperclip connects to `https://api.zeplin.dev/v1`.

## What agents can do

Paperclip classifies Zeplin's tools by risk level:

- **Read** — `zeplin_get_current_user`, `zeplin_list_projects`, `zeplin_get_project`, `zeplin_list_screens`, `zeplin_get_screen`, `zeplin_list_components`, and `zeplin_list_styleguides`.
- **Write** — `zeplin_create_screen_note`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Zeplin, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/zeplin/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Zeplin documentation](https://docs.zeplin.dev/reference)
