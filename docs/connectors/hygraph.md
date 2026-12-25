---
paperclip_version: v2026.1221.0
seo_title: Hygraph Connector
seo_description: Headless CMS. Agents read the schema, query content and assets, and run mutations. Connect with an API key and set per-action permissions in Paperclip.
---

# Hygraph

Headless CMS. Agents read the schema, query content and assets, and run mutations.

## Before you connect

- A Hygraph account with access to the resources you want agents to use.
- For key-based setup, **Hygraph Permanent Auth Token** from [Hygraph](https://app.hygraph.com/).
- Account or instance details when prompted: **Hygraph Content API endpoint**.

## Connect Hygraph

1. Open **Plugins**, select **Hygraph**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Hygraph Content API endpoint** and paste your credential into **Hygraph Permanent Auth Token**, then select **Connect**.

Create a Permanent Auth Token in Hygraph Project Settings -> Permanent Auth Tokens and copy your Content API endpoint URL from Project Settings -> Endpoints.

Paperclip connects to `https://api-us-east-1.hygraph.com`.

## What agents can do

Paperclip classifies Hygraph's tools by risk level:

- **Read** — `hygraph_introspect_schema`, `hygraph_query`, `hygraph_list_assets`, and `hygraph_get_asset`.
- **Destructive** — `hygraph_mutate`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Hygraph, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/hygraph/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Hygraph documentation](https://hygraph.com/docs/api-reference/content-api/queries)
