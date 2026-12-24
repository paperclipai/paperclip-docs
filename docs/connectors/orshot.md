---
paperclip_version: v2026.1221.0
seo_title: Orshot Connector
seo_description: Brand colors, brand images, and Studio templates. Agents render templates and add brand colors. Set up access and per-action permissions in Paperclip.
---

# Orshot

Brand colors, brand images, and Studio templates. Agents render templates and add brand colors.

## Before you connect

- A Orshot account with access to the resources you want agents to use.
- For key-based setup, **Orshot API key** from [Orshot](https://orshot.com/dashboard).

## Connect Orshot

1. Open **Plugins**, select **Orshot**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Orshot API key** and select **Connect**.

Create an API key in Orshot Workspace Settings -> API Keys. Paperclip invokes only reviewed account, brand asset, template listing, color creation, and Studio render endpoints.

Paperclip connects to `https://api.orshot.com/v1`.

## What agents can do

Paperclip classifies Orshot's tools by risk level:

- **Read** — `orshot_get_account`, `orshot_list_brand_colors`, `orshot_list_brand_images`, and `orshot_list_studio_templates`.
- **Write** — `orshot_create_brand_color` and `orshot_render_studio_template`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Orshot, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/orshot/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Orshot documentation](https://orshot.com/docs/api-reference)
