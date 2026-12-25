---
paperclip_version: v2026.1221.0
seo_title: Crossref Connector
seo_description: Scholarly works, journals, and funders. Connect with no credentials required and set per-action permissions in Paperclip.
---

# Crossref

Scholarly works, journals, and funders.

## Before you connect

- No Crossref account or API key is required. This connector reads from Crossref's public API.

## Connect Crossref

1. Open **Plugins**, select **Crossref**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

Crossref provides a free, public read-only REST API at `https://api.crossref.org` for scholarly DOIs, journals, and funders with no account or API key required. Click Connect to enable scholarly metadata and citation lookups for your agents.

Paperclip connects to `https://api.crossref.org`.

## What agents can do

Paperclip classifies Crossref's tools by risk level:

- **Read** — `crossref_get_work`, `crossref_search_funders`, `crossref_search_journals`, and `crossref_search_works`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from Crossref and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Crossref, search for recent publications on "agentic workflows" and summarize the top three results with links.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/crossref/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Crossref documentation](https://api.crossref.org/swagger-ui/index.html)
