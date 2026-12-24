---
paperclip_version: v2026.1221.0
seo_title: Fibery Connector
seo_description: Workspace databases and entities. Agents inspect database schemas, query entities, and create and update them.
---

# Fibery

Workspace databases and entities. Agents inspect database schemas, query entities, and create and update them.

> **Warning:** A Fibery account (Free or paid). Write tools can create or update entities in your authorized Fibery workspace.

## Before you connect

- A Fibery account with access to the resources you want agents to use.
- For key-based setup, **Fibery API token** from your Fibery account settings.
- Account or instance details when prompted: **Workspace subdomain**.

## Connect Fibery

1. Open **Plugins**, select **Fibery**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Workspace subdomain** and paste your credential into **Fibery API token**, then select **Connect**.

Open your Fibery workspace settings -> API Keys (or https://<workspace>.fibery.io/fibery/settings/api-keys) to generate an API token. Enter your workspace subdomain (the part before .fibery.io) and paste the API token. Paperclip stores the token in its encrypted vault and authenticates via Fibery's Token header.

Paperclip connects to `https://fibery.io/api`.

## What agents can do

Paperclip classifies Fibery's tools by risk level:

- **Read** — `fibery_list_databases`, `fibery_get_database_schema`, `fibery_query_entities`, and `fibery_get_entity`.
- **Write** — `fibery_create_entity` and `fibery_update_entity`.

Any tool not listed above is classified as **write** by default.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Fibery, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/fibery/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Fibery documentation](https://api.fibery.io/)
