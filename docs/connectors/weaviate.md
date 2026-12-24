---
paperclip_version: v2026.1221.0
seo_title: Weaviate Cloud Connector
seo_description: Vector database. Agents read cluster metadata, collections, and objects, and create collections and objects. Manage agent access and permissions in Paperclip.
---

# Weaviate Cloud

Vector database. Agents read cluster metadata, collections, and objects, and create collections and objects.

## Before you connect

- A Weaviate Cloud account with access to the resources you want agents to use.
- For key-based setup, **Weaviate Cloud API key** from [Weaviate Cloud](https://console.weaviate.cloud/).
- Account or instance details when prompted: **Weaviate Cloud cluster host**.

## Connect Weaviate Cloud

1. Open **Plugins**, select **Weaviate Cloud**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Weaviate Cloud cluster host** and paste your credential into **Weaviate Cloud API key**, then select **Connect**.

Open your cluster in the [Weaviate Cloud Console](https://console.weaviate.cloud/), copy the **REST Endpoint** host (ending in `.weaviate.cloud`) and an **API Key** (Read-Only or Admin). Paperclip stores the key in its encrypted vault and pins requests to your cluster's HTTPS host.

Paperclip connects to `https://api.weaviate.cloud/v1`.

## What agents can do

Paperclip classifies Weaviate Cloud's tools by risk level:

- **Read** — `weaviate_get_collection`, `weaviate_get_meta`, `weaviate_get_object`, `weaviate_list_collections`, and `weaviate_list_objects`.
- **Write** — `weaviate_create_collection` and `weaviate_create_object`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Weaviate Cloud, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/weaviate/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Weaviate Cloud documentation](https://weaviate.io/developers/weaviate/api/rest)
