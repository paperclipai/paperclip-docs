---
paperclip_version: v2026.1221.0
seo_title: ImgBB Connector
seo_description: Image hosting. Agents upload images from a URL or as base64 data. Connect with an API key and set per-action permissions in Paperclip.
---

# ImgBB

Image hosting. Agents upload images from a URL or as base64 data.

## Before you connect

- A ImgBB account with access to the resources you want agents to use.
- For key-based setup, **ImgBB API Key** from [ImgBB](https://api.imgbb.com/).

## Connect ImgBB

1. Open **Plugins**, select **ImgBB**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **ImgBB API Key** and select **Connect**.

Get your API key from the [ImgBB API page](https://api.imgbb.com/) and paste it below. Paperclip stores it in your encrypted vault and verifies it with a zero-upload probe.

Paperclip connects to `https://api.imgbb.com/1`.

## What agents can do

Paperclip classifies ImgBB's tools by risk level:

- **Write** — `imgbb_upload_image_base64` and `imgbb_upload_image_url`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ImgBB, inspect my connected workspace and summarize the top five items it can see. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/imgbb/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ImgBB documentation](https://api.imgbb.com/)
