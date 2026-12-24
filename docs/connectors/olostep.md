---
paperclip_version: v2026.1221.0
seo_title: Olostep Connector
seo_description: Web scraping. Agents scrape pages, map a site's URLs, and start and read crawls. Connect with an API key and set per-action permissions in Paperclip.
---

# Olostep

Web scraping. Agents scrape pages, map a site's URLs, and start and read crawls.

## Before you connect

- A Olostep account with access to the resources you want agents to use.
- For key-based setup, **Olostep API key** from [Olostep](https://www.olostep.com/dashboard).

## Connect Olostep

1. Open **Plugins**, select **Olostep**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Olostep API key** and select **Connect**.

Copy your API key from the [Olostep Dashboard](https://www.olostep.com/dashboard). Paperclip stores the key in its encrypted vault and authenticates requests with `Authorization: Bearer <key>`.

Paperclip connects to `https://api.olostep.com/v1`.

## What agents can do

Paperclip provides 7 Olostep actions:

- **Read** — `olostep_scrape_url`, `olostep_get_scrape`, `olostep_retrieve_content`, `olostep_map_website`, `olostep_get_crawl`, and `olostep_list_crawl_pages`.
- **Write** — `olostep_start_crawl`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Olostep, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/olostep/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Olostep documentation](https://docs.olostep.com/)
