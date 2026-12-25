---
paperclip_version: v2026.1221.0
seo_title: Templated Connector
seo_description: Templates, layers, folders, and renders. Agents create image or PDF renders and delete templates. Set up access and per-action permissions in Paperclip.
---

# Templated

Templates, layers, folders, and renders. Agents create image or PDF renders and delete templates.

## Before you connect

- A Templated account with access to the resources you want agents to use.
- For key-based setup, **Templated API Key** from [Templated](https://app.templated.io/api).

## Connect Templated

1. Open **Plugins**, select **Templated**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Templated API Key** and select **Connect**.

Open the Templated dashboard, copy your API key from API Keys, and paste it below. Paperclip stores the key in its encrypted vault and authenticates requests with `Authorization: Bearer <api_key>`.

Paperclip connects to `https://api.templated.io/v1`.

## What agents can do

Paperclip provides 8 Templated actions:

- **Read** — `templated_get_account`, `templated_list_templates`, `templated_get_template`, `templated_list_template_layers`, `templated_list_renders`, and `templated_list_folders`.
- **Write** — `templated_create_render`.
- **Destructive** — `templated_delete_template`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Templated, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/templated/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Templated documentation](https://templated.io/docs)
