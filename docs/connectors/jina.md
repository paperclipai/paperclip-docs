---
paperclip_version: v2026.1221.0
seo_title: Jina AI Connector
seo_description: Read web pages and PDFs as Markdown, search the web, arXiv, and SSRN, and rerank and deduplicate text. Set up access and per-action permissions in Paperclip.
---

# Jina AI

Read web pages and PDFs as Markdown, search the web, arXiv, and SSRN, and rerank and deduplicate text.

## Before you connect

- A Jina AI account with access to the resources you want agents to use.
- For key-based setup, **Jina AI API key** from [Jina AI](https://jina.ai/api-dashboard/).

## Connect Jina AI

1. Open **Plugins**, select **Jina AI**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Jina AI API key** and select **Connect**.

Create or copy your API key from the [Jina AI API Dashboard](https://jina.ai/api-dashboard/). Paperclip stores the key in its encrypted vault and authenticates against `https://mcp.jina.ai/v1`.

Paperclip connects to `https://mcp.jina.ai/v1`.

## What agents can do

Paperclip classifies Jina AI's tools by risk level:

- **Read** — 12 actions, including `capture_screenshot_url`, `deduplicate_strings`, `extract_pdf`, `guess_datetime_url`, `primer`, `read_url`, `search_arxiv`, `search_images`, `search_jina_blog`, `search_ssrn`, and 2 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Jina AI, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/jina/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Jina AI documentation](https://jina.ai/mcp/)
