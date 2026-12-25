---
paperclip_version: v2026.1221.0
seo_title: Clay Connector
seo_description: Search and enrich people and companies, query workspace tables, and run Clay workflows. Enrichment and workflows use Clay credits.
---

# Clay

Search and enrich people and companies, query workspace tables, and run Clay workflows. Enrichment and workflows use Clay credits.

> **Warning:** A Clay account (Free or paid). Enrichment and workflow actions consume Clay workspace credits subject to your workspace's MCP credit limits.

## Before you connect

- A Clay account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Clay

1. Open **Plugins**, select **Clay**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Clay.

Sign in to Clay and approve access for your workspace. Agents can search and enrich people and companies, inspect tables, and run authorized Clay workflows.

Paperclip connects to `https://api.clay.com/v3/mcp`.

## What agents can do

Paperclip classifies Clay's tools by risk level:

- **Read** — 14 actions, including `ask-question-about-accounts`, `get-credits-available`, `get-current-workspace`, `get-task`, `get-task-context`, `get_subroutine_input_options`, `list_subroutines`, `load-more-search-results`, `query-objects`, `render-search-results`, and 4 more.
- **Write** — `add-company-data-points`, `add-contact-data-points`, `run_subroutine`, `run_subroutine_direct`, and `run_subroutine_no_mapping`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Clay, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/clay/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Clay documentation](https://university.clay.com/docs/connect-to-clay-mcp)
