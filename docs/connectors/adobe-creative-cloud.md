---
paperclip_version: v2026.1221.0
seo_title: Adobe Creative Cloud Connector
seo_description: Creative Cloud assets and brand kits. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Adobe Creative Cloud

Creative Cloud assets and brand kits. Agents search assets, upload and organize files, license Adobe Stock, create Firefly boards, and render layouts. Stock licensing and generative tools can use plan credits.

> **Warning:** An Adobe ID (free or paid Creative Cloud plan) is recommended for full storage, stock, and generation limits. Stock licensing and generative tools may consume plan credits.

## Before you connect

- A Adobe Creative Cloud account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Adobe Creative Cloud

1. Open **Plugins**, select **Adobe Creative Cloud**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Adobe Creative Cloud.

Sign in with your Adobe ID (free or paid Creative Cloud plan) and approve access. Paperclip registers its own OAuth client with Adobe IMS automatically, so you do not need to create an Adobe Developer Console app.

Paperclip connects to `https://adobe-creativity.adobe.io/mcp`.

## What agents can do

Paperclip classifies Adobe Creative Cloud's tools by risk level:

- **Read** — 12 actions, including `adobe_mandatory_init`, `asset_get_brand`, `asset_get_brand_color_themes`, `asset_get_brand_colors`, `asset_get_brand_fonts`, `asset_get_brand_guidelines`, `asset_get_brand_logos`, `asset_inline_preview`, `asset_list_brands`, `asset_preview_file`, and 2 more.
- **Write** — 15 actions, including `animate_design`, `asset_add_file`, `asset_copy_assets`, `asset_create_folders`, `asset_finalize_file_upload`, `asset_initialize_file_upload`, `asset_license_and_download_stock`, `change_background_color`, `create_firefly_board`, `document_convert_pdf`, and 5 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Adobe Creative Cloud, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/adobe-creative-cloud/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Adobe Creative Cloud documentation](https://www.adobe.com/creativecloud.html)
