---
paperclip_version: v2026.1221.0
seo_title: ScreenshotOne Connector
seo_description: Website screenshots and PDFs, page metadata, and Markdown. Agents also check usage. Connect with an API key and set per-action permissions in Paperclip.
---

# ScreenshotOne

Website screenshots and PDFs, page metadata, and Markdown. Agents also check usage.

## Before you connect

- A ScreenshotOne account with access to the resources you want agents to use.
- For key-based setup, **ScreenshotOne Access Key** from [ScreenshotOne](https://dash.screenshotone.com/access).

## Connect ScreenshotOne

1. Open **Plugins**, select **ScreenshotOne**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **ScreenshotOne Access Key** and select **Connect**.

Open your ScreenshotOne Dashboard Access page (https://dash.screenshotone.com/access), copy your Access Key, and paste it here. Paperclip stores the key in its encrypted vault and sends it in the `X-Access-Key` header.

Paperclip connects to `https://api.screenshotone.com`.

## What agents can do

Paperclip classifies ScreenshotOne's tools by risk level:

- **Read** — `screenshotone_get_usage`, `screenshotone_take`, and `screenshotone_extract_md`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ScreenshotOne, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/screenshotone/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ScreenshotOne documentation](https://screenshotone.com/docs/options/)
