---
paperclip_version: v2026.1221.0
seo_title: Prisma Connector
seo_description: Prisma Postgres databases, backups, connection strings, and Prisma Console workspaces. Set up access and per-action permissions in Paperclip.
---

# Prisma

Prisma Postgres databases, backups, connection strings, and Prisma Console workspaces.

> **Warning:** All read and write actions start Allowed; adjust any tool to Ask first or Blocked on the Permissions screen.

## Before you connect

- A Prisma account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Prisma

1. Open **Plugins**, select **Prisma**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Prisma.

Sign in to Prisma in your browser to authorize Paperclip against `https://mcp.prisma.io/mcp`.

Paperclip connects to `https://mcp.prisma.io/mcp`.

## What agents can do

Paperclip classifies Prisma's tools by risk level:

- **Read** — 25 actions, including `fetch_workspace_details`, `get_agent_approval`, `get_agent_connection`, `get_database_schema`, `get_prisma_composer_topology`, `get_prisma_compute_build_logs`, `get_prisma_compute_deployment_logs`, `get_prisma_github_setup`, `get_prisma_postgres_pitr_window`, `get_prisma_postgres_query_insights`, and 15 more.
- **Write** — 12 actions, including `create_object_store_bucket`, `create_object_store_bucket_key`, `create_prisma_branch`, `create_prisma_postgres_connection_string`, `create_prisma_postgres_database`, `create_prisma_postgres_recovery`, `create_prisma_postgres_task_database`, `create_prisma_project`, `create_prisma_variable_group`, `link_prisma_github_repository`, and 2 more.
- **Destructive** — 16 actions, including `delete_object_store_bucket`, `delete_object_store_bucket_key`, `delete_prisma_compute_app`, `delete_prisma_compute_deployment`, `delete_prisma_compute_env_var`, `delete_prisma_group_variable`, `delete_prisma_postgres_connection_string`, `delete_prisma_postgres_database`, `delete_prisma_variable_group`, `execute_prisma_postgres_schema_update`, and 6 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Prisma, list the available databases, tables, or indexes in my account and summarize their structure. Do not modify any data.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/prisma/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Prisma documentation](https://www.prisma.io/docs/postgres/integrations/mcp-server)
