---
paperclip_version: v2026.1221.0
seo_title: Wikipedia Connector
seo_description: Search English Wikipedia, read page summaries and extracts, and browse On This Day. Set up access and per-action permissions in Paperclip.
---

# Wikipedia

Search English Wikipedia, read page summaries and extracts, and browse On This Day.

## Before you connect

- No Wikipedia account or API key is required. This connector reads from Wikipedia's public API.

## Connect Wikipedia

1. Open **Plugins**, select **Wikipedia**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

Click Connect to enable read-only access to English Wikipedia's public REST and MediaWiki APIs. No account or API key is required.

Paperclip connects to `https://en.wikipedia.org`.

## What agents can do

Paperclip classifies Wikipedia's tools by risk level:

- **Read** — `wikipedia_search_pages`, `wikipedia_get_page_summary`, `wikipedia_get_page_extract`, and `wikipedia_get_on_this_day`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from Wikipedia and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Wikipedia, search for "Model Context Protocol" and return a brief summary with the article URL.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/wikipedia/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Wikipedia documentation](https://en.wikipedia.org/api/rest_v1/)
