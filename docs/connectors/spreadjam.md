---
paperclip_version: v2026.1221.0
seo_title: SpreadJam Connector
seo_description: Let agents read SpreadJam AI search visibility, prompts, and citations, connect with sign-in or an API key, and keep credit-spending actions on Ask first.
---

# SpreadJam

Agents can check how your brand shows up in AI search answers through SpreadJam: analytics, tracked prompts and their answers, opportunities, content, and visibility runs. With your OK, they can also run SpreadJam's actions, such as publishing content or starting research.

> **Warning:** Some SpreadJam actions spend workspace credits, publish content, change billing allocations, or delete records. New connections start those on **Ask first**. Leave them there until you trust the workflow.

## Before you connect

- A SpreadJam account in the workspace you want agents to use. Either way you connect, the connection works with that account's workspace role.
- To connect with a key, a workspace API key. Create it in SpreadJam under **Settings → Developer → Create API key**. Keys start with `sk_`.
- Optionally, the ID of one Jam project to pin the connection to.

## Connect SpreadJam

1. Open **Plugins** and select **SpreadJam**.
2. Choose a method:
   - Browser sign-in: sign in to SpreadJam and approve access.
   - Workspace API key: paste the `sk_` key. Paperclip sends it as a bearer token.
3. Optionally, pin the connection to one Jam project. Before you continue, select **Change** below the setup form and enter the project's ID in **Pin to project ID**. Paperclip then sends it to SpreadJam in the `X-Jam-Project` header. Leave the field blank if you don't want to pin a project.

Neither method asks SpreadJam for narrower scopes, so choose the account whose access you want agents to have.

## What agents can do

Paperclip sorts SpreadJam's tools by a reviewed list:

- **Read** — 42 lookup tools, such as `get_analytics_overview`, `list_prompts`, `list_answers`, `list_opportunities`, and `get_visibility_run`.
- **Destructive** — 26 tools, among them `publish_content`, `create_research_request`, `set_billing_allocations`, `delete_webhook`, `revoke_api_key`, and `create_site_change_pull_request`.
- **Write** — any other tool.

When SpreadJam marks a tool as riskier than the list does, the riskier level wins.

## Choose access

On a new connection, read actions are **Allowed** and write and destructive actions start on **Ask first**. You can change each one on **Permissions**. See [Set action permissions](action-permissions.md).

When a refresh finds a tool that is new since your last review, Paperclip holds it back until you review it.

## Try it

```txt
Using SpreadJam, give me the analytics overview for our main project. Do not publish, start research, or change anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/spreadjam/)
- [GSC Wizard](gsc-wizard.md) — search performance from Search Console and Bing.
- [Okara](okara.md) — SEO and AI visibility audits.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [SpreadJam MCP documentation](https://docs.spreadjam.com/api-reference/mcp)
