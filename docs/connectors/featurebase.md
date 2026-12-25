---
paperclip_version: v2026.1221.0
seo_title: Featurebase Connector
seo_description: Customer feedback and support. Agents work with feedback posts, boards, and comments, help center articles, and changelogs.
---

# Featurebase

Customer feedback and support. Agents work with feedback posts, boards, and comments, help center articles, and changelogs.

## Before you connect

- A Featurebase account with access to the resources you want agents to use.

## Connect Featurebase

1. Open **Plugins**, select **Featurebase**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Featurebase.

Connect your Featurebase account in the browser using OAuth 2.0 DCR against Featurebase's official hosted MCP server (`https://mcp.featurebase.app/mcp`). Paperclip stores your OAuth tokens in its encrypted vault and lets you manage individual tool permissions.

Paperclip connects to `https://mcp.featurebase.app/mcp`.

## What agents can do

Paperclip classifies Featurebase's tools by risk level:

- **Read** — 152 actions, including `aiAgent_evals_list`, `aiAgent_evals_results_retrieve`, `aiAgent_evals_retrieve`, `aiAgent_evals_retrieveUsage`, `aiAgent_evals_runs_retrieve`, `auditLogs_list`, `awayReasons_retrieveAwayReasons`, `contactRoles_list`, `conversationAttributes_list`, `conversationAttributes_retrieve`, and 142 more.
- **Write** — 21 actions, including `aiAgent_evals_cases_create`, `aiAgent_evals_create`, `contactRoles_create`, `feedback_posts_voters_add`, `helpCenter_apiSpecs_create`, `helpCenter_articles_create`, `helpCenter_collections_create`, `helpdeskImports_create`, `helpdeskImports_pull`, `helpdeskImports_sync`, and 11 more.
- **Destructive** — 111 actions, including `aiAgent_evals_cases_delete`, `aiAgent_evals_cases_update`, `aiAgent_evals_runs_cancel`, `aiAgent_evals_runs_create`, `aiAgent_evals_update`, `feedback_comments_create`, `feedback_comments_delete`, `feedback_comments_update`, `feedback_posts_create`, `feedback_posts_delete`, and 101 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Featurebase, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/featurebase/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Featurebase documentation](https://help.featurebase.app/en/articles/mcp)
