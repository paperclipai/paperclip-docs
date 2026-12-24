---
paperclip_version: v2026.1221.0
seo_title: ScrapingAnt Connector
seo_description: Scrape public pages as Markdown or HTML, extract structured fields, and check credit usage. Set up access and per-action permissions in Paperclip.
---

# ScrapingAnt

Scrape public pages as Markdown or HTML, extract structured fields, and check credit usage.

## Before you connect

- A ScrapingAnt account with access to the resources you want agents to use.
- For key-based setup, **ScrapingAnt API key** from [ScrapingAnt](https://app.scrapingant.com/dashboard).

## Connect ScrapingAnt

1. Open **Plugins**, select **ScrapingAnt**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **ScrapingAnt API key** and select **Connect**.

Sign in to ScrapingAnt (https://app.scrapingant.com/dashboard), copy your API key, and paste it below. Paperclip stores the key in its encrypted vault and blocks private or loopback target URLs before dispatch.

Paperclip connects to `https://api.scrapingant.com/v2`.

## What agents can do

Paperclip classifies ScrapingAnt's tools by risk level:

- **Read** — `scrapingant_get_usage`, `scrapingant_scrape_markdown`, `scrapingant_scrape_extended`, and `scrapingant_extract_data`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ScrapingAnt, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/scrapingant/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ScrapingAnt documentation](https://docs.scrapingant.com/)
