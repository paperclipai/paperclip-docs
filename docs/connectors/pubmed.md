---
paperclip_version: v2026.1221.0
seo_title: PubMed Connector
seo_description: Biomedical literature. Agents search articles, read summaries and abstracts, and find related papers. Set up access and per-action permissions in Paperclip.
---

# PubMed

Biomedical literature. Agents search articles, read summaries and abstracts, and find related papers.

## Before you connect

- A PubMed account with access to the resources you want agents to use.
- For key-based setup, **NCBI API key** from [PubMed](https://www.ncbi.nlm.nih.gov/account/settings/).

## Connect PubMed

PubMed supports 2 connection methods. The setup screen opens on **Connect PubMed (Public API)** by default; select **Change** to switch methods.

1. Open **Plugins**, select **PubMed**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect PubMed (Public API)** — Connect immediately to NCBI PubMed E-utilities without an API key (up to 3 requests/second). Connects to `https://eutils.ncbi.nlm.nih.gov/entrez/eutils`.
- **Use an NCBI API key** — Use an optional NCBI account API key for higher throughput (up to 10 requests/second). Connects to `https://eutils.ncbi.nlm.nih.gov/entrez/eutils`.

## What agents can do

Paperclip provides 5 PubMed actions:

- **Read** — `pubmed_search_articles`, `pubmed_get_article_summaries`, `pubmed_get_article_abstract`, `pubmed_find_related_articles`, and `pubmed_get_database_info`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using PubMed, search for recent publications on "agentic workflows" and summarize the top three results with links.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/pubmed/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [PubMed documentation](https://www.ncbi.nlm.nih.gov/books/NBK25501/)
