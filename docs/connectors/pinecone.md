---
paperclip_version: v2026.1221.0
seo_title: Pinecone Connector
seo_description: Vector indexes. Agents query and fetch vectors, check index stats, and upsert or update vectors. Set up access and per-action permissions in Paperclip.
---

# Pinecone

Vector indexes. Agents query and fetch vectors, check index stats, and upsert or update vectors.

## Before you connect

- A Pinecone account with access to the resources you want agents to use.
- For key-based setup, **Pinecone API key** from [Pinecone](https://app.pinecone.io/).

## Connect Pinecone

1. Open **Plugins**, select **Pinecone**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Pinecone API key** and select **Connect**.

Paste your Pinecone project API key below. Paperclip validates the key against `https://api.pinecone.io/indexes` and routes data-plane queries only to verified `*.pinecone.io` index hosts returned by the Pinecone control plane.

Paperclip connects to `https://api.pinecone.io`.

## What agents can do

Paperclip provides 9 Pinecone actions:

- **Read** — `pinecone_list_indexes`, `pinecone_describe_index`, `pinecone_list_collections`, `pinecone_describe_index_stats`, `pinecone_query_vectors`, and `pinecone_fetch_vectors`.
- **Write** — `pinecone_upsert_vectors`, `pinecone_update_vector`, and `pinecone_create_serverless_index`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Pinecone, list the available databases, tables, or indexes in my account and summarize their structure. Do not modify any data.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/pinecone/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Pinecone documentation](https://docs.pinecone.io/reference/api/introduction)
