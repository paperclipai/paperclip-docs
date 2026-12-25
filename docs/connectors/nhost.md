---
paperclip_version: v2026.1221.0
seo_title: Nhost Connector
seo_description: The Hasura GraphQL schema and tracked Postgres tables. Agents run GraphQL queries and mutations and reload metadata.
---

# Nhost

The Hasura GraphQL schema and tracked Postgres tables. Agents run GraphQL queries and mutations and reload metadata.

## Before you connect

- A Nhost account with access to the resources you want agents to use.
- For key-based setup, **Hasura Admin Secret** from [Nhost](https://app.nhost.io).
- Account or instance details when prompted: **Project subdomain**, **Project region**.

## Connect Nhost

1. Open **Plugins**, select **Nhost**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Project subdomain** and **Project region** and paste your credential into **Hasura Admin Secret**, then select **Connect**.

In the Nhost dashboard (https://app.nhost.io), open your project, copy the Subdomain and Region from the project overview, and copy the Hasura Admin Secret from Settings -> Secrets. Paperclip stores the secret in its encrypted vault and scopes all requests to your project origin.

Paperclip connects to `https://nhost.run`.

## What agents can do

Paperclip classifies Nhost's tools by risk level:

- **Read** — `nhost_get_version`, `nhost_introspect_schema`, `nhost_list_tables`, and `nhost_query_graphql`.
- **Write** — `nhost_reload_metadata`.
- **Destructive** — `nhost_mutate_graphql`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Nhost, list the available databases, tables, or indexes in my account and summarize their structure. Do not modify any data.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/nhost/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Nhost documentation](https://docs.nhost.io/products/graphql/overview)
