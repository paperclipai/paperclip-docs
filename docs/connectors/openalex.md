---
paperclip_version: v2026.1221.0
seo_title: OpenAlex Connector
seo_description: Scholarly works, authors, institutions, and topics. Connect with no credentials required and set per-action permissions in Paperclip.
---

# OpenAlex

Scholarly works, authors, institutions, and topics.

## Before you connect

- No OpenAlex account or API key is required. This connector reads from OpenAlex's public API.

## Connect OpenAlex

1. Open **Plugins**, select **OpenAlex**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

Click Connect to enable read-only access to OpenAlex's public bibliographic API (works, authors, institutions, and topics). No account or API key is required.

Paperclip connects to `https://api.openalex.org`.

## What agents can do

Paperclip classifies OpenAlex's tools by risk level:

- **Read** — `openalex_search_works`, `openalex_get_work`, `openalex_search_authors`, `openalex_search_institutions`, and `openalex_search_topics`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from OpenAlex and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using OpenAlex, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/openalex/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [OpenAlex documentation](https://docs.openalex.org/)
