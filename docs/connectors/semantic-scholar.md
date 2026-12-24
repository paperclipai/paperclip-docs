---
paperclip_version: v2026.1221.0
seo_title: Semantic Scholar Connector
seo_description: Papers, authors, citations, references, and paper recommendations. Connect with an API key and set per-action permissions in Paperclip.
---

# Semantic Scholar

Papers, authors, citations, references, and paper recommendations.

> **Warning:** Queries are sent to Semantic Scholar's public API. Do not include secrets, personal data, or confidential text in search queries. Unauthenticated requests share Semantic Scholar's public rate-limit pool. Configure an optional API key if you need higher dedicated throughput.

## Before you connect

- A Semantic Scholar account with access to the resources you want agents to use.
- For key-based setup, **Semantic Scholar API key** from [Semantic Scholar](https://www.semanticscholar.org/product/api#api-key).

## Connect Semantic Scholar

Semantic Scholar supports 2 connection methods. The setup screen opens on **Connect Semantic Scholar** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Semantic Scholar**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect Semantic Scholar** — Connect immediately to the public Semantic Scholar Academic Graph and Recommendations APIs with no API key required. Connects to `https://api.semanticscholar.org/graph/v1`.
- **Connect with API key** — Use a dedicated Semantic Scholar API key (`x-api-key`) for higher dedicated rate limits. Connects to `https://api.semanticscholar.org/graph/v1`.

## What agents can do

Paperclip provides 8 Semantic Scholar actions:

- **Read** — `semantic_scholar_search_papers`, `semantic_scholar_get_paper`, `semantic_scholar_get_paper_citations`, `semantic_scholar_get_paper_references`, `semantic_scholar_recommend_papers`, `semantic_scholar_search_authors`, `semantic_scholar_get_author`, and `semantic_scholar_get_author_papers`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Semantic Scholar, search for recent publications on "agentic workflows" and summarize the top three results with links.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/semantic-scholar/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Semantic Scholar documentation](https://api.semanticscholar.org/api-docs/)
