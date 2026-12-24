---
paperclip_version: v2026.1221.0
seo_title: Hacker News Connector
seo_description: Search stories and comments, and read the front page, items, and user profiles. Set up access and per-action permissions in Paperclip.
---

# Hacker News

Search stories and comments, and read the front page, items, and user profiles.

## Before you connect

- No Hacker News account or API key is required. This connector reads from Hacker News's public API.

## Connect Hacker News

1. Open **Plugins**, select **Hacker News**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

No API key or sign-in is required. Paperclip connects directly to the public read-only Algolia Hacker News Search API at `https://hn.algolia.com/api/v1`.

Paperclip connects to `https://hn.algolia.com/api/v1`.

## What agents can do

Paperclip classifies Hacker News's tools by risk level:

- **Read** — `hacker_news_search`, `hacker_news_search_by_date`, `hacker_news_get_front_page`, `hacker_news_get_item`, and `hacker_news_get_user`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from Hacker News and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Hacker News, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/hacker-news/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Hacker News documentation](https://hn.algolia.com/api)
