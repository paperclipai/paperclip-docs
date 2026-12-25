---
paperclip_version: v2026.1221.0
seo_title: Meilisearch Connector
seo_description: Indexes, documents, and tasks in Meilisearch Cloud. Agents search, create indexes, and add documents. Set up access and per-action permissions in Paperclip.
---

# Meilisearch

Indexes, documents, and tasks in Meilisearch Cloud. Agents search, create indexes, and add documents.

> **Warning:** Use a Search-only API key if you only want read/search access, or a scoped Admin API key if agents should create indexes and upsert documents. Adding documents overwrites existing documents with matching primary keys.

## Before you connect

- A Meilisearch account with access to the resources you want agents to use.
- For key-based setup, **Meilisearch API key** from [Meilisearch](https://cloud.meilisearch.com/).
- Account or instance details when prompted: **Meilisearch Cloud host**.

## Connect Meilisearch

1. Open **Plugins**, select **Meilisearch**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Meilisearch Cloud host** and paste your credential into **Meilisearch API key**, then select **Connect**.

Enter your Meilisearch Cloud project host (*.meilisearch.io) and API key. Paperclip verifies access with GET /version and defaults all 8 tools (6 read, 2 write) to Allowed; narrow write permissions anytime on Permissions.

Paperclip connects to `https://cloud.meilisearch.com`.

## What agents can do

Paperclip classifies Meilisearch's tools by risk level:

- **Read** — `meilisearch_get_version`, `meilisearch_list_indexes`, `meilisearch_get_index_stats`, `meilisearch_list_documents`, `meilisearch_search`, and `meilisearch_list_tasks`.
- **Write** — `meilisearch_create_index` and `meilisearch_add_documents`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Meilisearch, list my active projects or open items and summarize the five most recently updated ones. Do not create or change anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/meilisearch/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Meilisearch documentation](https://www.meilisearch.com/docs/reference/api/overview)
