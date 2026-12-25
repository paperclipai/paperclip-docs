---
paperclip_version: v2026.1221.0
seo_title: Serper Connector
seo_description: Google web, news, image, places, Scholar, and shopping results, plus remaining credits. Connect with an API key and set per-action permissions in Paperclip.
---

# Serper

Google web, news, image, places, Scholar, and shopping results, plus remaining credits.

## Before you connect

- A Serper account with access to the resources you want agents to use.
- For key-based setup, **Serper API key** from [Serper](https://serper.dev/api-key).

## Connect Serper

1. Open **Plugins**, select **Serper**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Serper API key** and select **Connect**.

Copy your API key from Serper Dashboard -> API Key. Paperclip stores the key in its encrypted vault and sends it in the X-API-KEY header to https://google.serper.dev.

Paperclip connects to `https://google.serper.dev`.

## What agents can do

Paperclip classifies Serper's tools by risk level:

- **Read** — `serper_get_account`, `serper_search`, `serper_news`, `serper_images`, `serper_places`, `serper_scholar`, and `serper_shopping`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Serper, search for recent publications on "agentic workflows" and summarize the top three results with links.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/serper/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Serper documentation](https://serper.dev/playground)
