---
paperclip_version: v2026.1221.0
seo_title: ScrapingBee Connector
seo_description: Scrape pages as Markdown, text, or HTML, extract fields with CSS or XPath rules, run Google searches, and check credit usage.
---

# ScrapingBee

Scrape pages as Markdown, text, or HTML, extract fields with CSS or XPath rules, run Google searches, and check credit usage.

## Before you connect

- A ScrapingBee account with access to the resources you want agents to use.
- For key-based setup, **ScrapingBee API key** from [ScrapingBee](https://dashboard.scrapingbee.com/dashboard).

## Connect ScrapingBee

1. Open **Plugins**, select **ScrapingBee**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **ScrapingBee API key** and select **Connect**.

Copy your API key from ScrapingBee Dashboard -> API Key. Paperclip stores the key in its encrypted vault and authenticates requests to https://app.scrapingbee.com/api/v1.

Paperclip connects to `https://app.scrapingbee.com/api/v1`.

## What agents can do

Paperclip classifies ScrapingBee's tools by risk level:

- **Read** — `scrapingbee_get_usage`, `scrapingbee_scrape_url`, `scrapingbee_extract_url`, and `scrapingbee_google_search`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ScrapingBee, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/scrapingbee/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ScrapingBee documentation](https://www.scrapingbee.com/documentation/)
