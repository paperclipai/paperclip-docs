---
paperclip_version: v2026.1221.0
seo_title: Mermaid Chart Connector
seo_description: Mermaid diagrams and projects. Agents create, validate, render, update, and repair diagrams. Set up access and per-action permissions in Paperclip.
---

# Mermaid Chart

Mermaid diagrams and projects. Agents create, validate, render, update, and repair diagrams.

> **Warning:** A Mermaid Chart account (Free or paid). Write tools can create or modify diagrams and invoke Mermaid AI.

## Before you connect

- A Mermaid Chart account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Mermaid Chart

1. Open **Plugins**, select **Mermaid Chart**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Mermaid Chart.

Sign in to Mermaid Chart and approve access. Agents can list projects, inspect and render diagrams, and create or update Mermaid diagrams in your authorized account.

Paperclip connects to `https://mcp.mermaidchart.com/mcp`.

## What agents can do

Paperclip classifies Mermaid Chart's tools by risk level:

- **Read** — 24 actions, including `generate_jira_kanban_board`, `generate_ticket_dependency_tree`, `generate_ticket_diagram`, `generate_ticket_timeline`, `get_ai_credits_usage`, `get_diagram_summary`, `get_diagram_title`, `get_issue_comments`, `get_mermaid_chart_diagram`, `get_mermaid_syntax_document`, and 14 more.
- **Write** — `chat_with_mermaid_ai`, `create_issue`, `create_mermaid_chart_diagram`, `create_pr`, `insert_notion_mermaid_diagram`, `mermaid_pr_summary`, `push_file`, `repair_mermaid_chart_diagram`, `update_mermaid_chart_diagram`, and `update_notion_mermaid_diagram`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Mermaid Chart, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/mermaid-chart/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Mermaid Chart documentation](https://docs.mermaidchart.com)
