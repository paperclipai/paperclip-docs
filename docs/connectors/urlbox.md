---
paperclip_version: v2026.1221.0
seo_title: Urlbox Connector
seo_description: Screenshots, PDFs, Markdown, and HTML of public web pages. Connect with an API key and set per-action permissions in Paperclip.
---

# Urlbox

Screenshots, PDFs, Markdown, and HTML of public web pages.

## Before you connect

- A Urlbox account with access to the resources you want agents to use.
- For key-based setup, **Secret API key** from [Urlbox](https://urlbox.com/dashboard).

## Connect Urlbox

1. Open **Plugins**, select **Urlbox**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Secret API key** and select **Connect**.

Copy your Secret API Key from the [Urlbox Dashboard](https://urlbox.com/dashboard). Paperclip connects over HTTPS to `https://api.urlbox.com` for webpage screenshot, PDF, and metadata rendering.

Paperclip connects to `https://api.urlbox.com`.

## What agents can do

Paperclip classifies Urlbox's tools by risk level:

- **Read** — `urlbox_get_render` and `urlbox_render_sync`.
- **Write** — `urlbox_render_async`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Urlbox, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/urlbox/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Urlbox documentation](https://urlbox.com/docs/overview)
