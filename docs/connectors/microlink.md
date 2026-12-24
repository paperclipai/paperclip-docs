---
paperclip_version: v2026.1221.0
seo_title: Microlink Connector
seo_description: Link previews and page metadata, screenshots, PDFs, HTTP headers, and technology insights for public URLs. Manage agent access and permissions in Paperclip.
---

# Microlink

Link previews and page metadata, screenshots, PDFs, HTTP headers, and technology insights for public URLs.

## Before you connect

- A Microlink account with access to the resources you want agents to use.
- For key-based setup, **Microlink Pro API key** from [Microlink](https://microlink.io/pricing).

## Connect Microlink

Microlink supports 2 connection methods. The setup screen opens on **Use Microlink (free public API)** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Microlink**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use Microlink (free public API)** — Connect immediately with Microlink's free public API (50 requests/day, no API key required). Connects to `https://api.microlink.io`.
- **Connect Microlink Pro (API key)** — Connect with a Microlink Pro API key (`x-api-key`) for higher daily rate limits and priority rendering. Connects to `https://api.microlink.io`.

## What agents can do

Paperclip classifies Microlink's tools by risk level:

- **Read** — `microlink_extract_metadata`, `microlink_capture_screenshot`, `microlink_render_pdf`, `microlink_inspect_headers`, and `microlink_get_insights`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Microlink, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/microlink/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Microlink documentation](https://microlink.io/docs/api/getting-started/overview)
