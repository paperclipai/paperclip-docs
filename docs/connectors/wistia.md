---
paperclip_version: v2026.1221.0
seo_title: Wistia Connector
seo_description: Video projects, media, and account stats. Agents create projects and update media details. Set up access and per-action permissions in Paperclip.
---

# Wistia

Video projects, media, and account stats. Agents create projects and update media details.

## Before you connect

- A Wistia account with access to the resources you want agents to use.
- For key-based setup, **Wistia API Token** from your Wistia account settings.

## Connect Wistia

1. Open **Plugins**, select **Wistia**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Wistia API Token** and select **Connect**.

Create an API token in Wistia under **Account → Settings → API Access** and paste it below. Paperclip stores the token in the encrypted vault and sends it as an `Authorization: Bearer` header to `https://api.wistia.com/v1`.

Paperclip connects to `https://api.wistia.com/v1`.

## What agents can do

Paperclip classifies Wistia's tools by risk level:

- **Read** — `wistia_get_account`, `wistia_list_projects`, `wistia_get_project`, `wistia_list_medias`, `wistia_get_media`, and `wistia_get_account_stats`.
- **Write** — `wistia_create_project` and `wistia_update_media`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Wistia, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/wistia/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Wistia documentation](https://docs.wistia.com/docs/data-api)
