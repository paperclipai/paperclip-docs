---
paperclip_version: v2026.1221.0
seo_title: Kitful SEO Articles Connector
seo_description: Let agents read your Kitful sites, articles, and Search Console data, connect with browser sign-in, and keep article writing and publishing on Ask first.
---

# Kitful

Agents can work with Kitful: read your sites, articles, and Google Search Console data, save draft articles, and, with your OK, write and publish articles to your site.

> **Warning:** `write_article` spends Kitful credits, and `publish_article` puts an article live on your site. New connections start both on **Ask first**. Leave them there until you trust the workflow.

## Before you connect

- A Kitful account. The connection acts as the Kitful account that signs in.

## Connect Kitful

1. Open **Plugins** and select **Kitful**.
2. Sign in to Kitful in the browser and approve access.

Browser sign-in is the only method.

## What agents can do

Paperclip sorts Kitful's tools by a reviewed list:

- **Read** — 10 tools: `list_sites`, `list_articles`, `get_article`, `get_article_status`, `site_summary`, `find_opportunities`, `page_detail`, `search_console_query`, `fix_impact`, and `article_journeys`.
- **Write** — `add_site`, `save_article`, and `upload_image`, plus any tool not on the list.
- **Destructive** — `write_article` and `publish_article`.

When Kitful marks a tool as riskier than the list does, the riskier level wins.

## Choose access

On a new connection, read actions are **Allowed** and write and destructive actions start on **Ask first**. You can change each one on **Permissions**. See [Set action permissions](action-permissions.md).

When a refresh finds a tool that is new since your last review, Paperclip holds it back until you review it.

## Try it

```txt
Using Kitful, list my sites and summarize the Search Console performance of one of them. Do not write, save, or publish anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/kitful/)
- [GSC Wizard](gsc-wizard.md) — search performance from Search Console and Bing.
- [SpreadJam](spreadjam.md) — AI search visibility, prompts, and citations.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Kitful MCP documentation](https://kitful.ai/docs/integrations/mcp)
