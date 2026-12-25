---
paperclip_version: v2026.1214.0
seo_title: Okara AI CMO Connector
seo_description: Let agents run SEO and AI visibility audits, find Reddit threads, and draft posts and campaigns in Okara, with publishing and ad spend left out of sign-in.
---

# Okara

Agents can work with Okara AI CMO: run SEO and AI visibility audits, find Reddit threads, and draft marketing posts and campaigns for your Okara projects.

## Before you connect

- An Okara account. The connection reaches every Okara project that account owns or has been shared into.

## Connect Okara

1. Open **Plugins** and select **Okara**.
2. Sign in to Okara in the browser and approve access.

Browser sign-in is the only method. Paperclip asks Okara for the `mcp:read` and `mcp:write` scopes. It leaves out `mcp:publish` and `mcp:spend`, so agents can audit and draft but don't get Okara's publishing or paid ad spend scopes.

## What agents can do

Paperclip gives each tool Okara's server offers a risk level:

- **Destructive** — a tool Okara marks destructive, or whose name includes one of the words `delete`, `remove`, `destroy`, `unpublish`, `publish`, `spend`, `launch`, `activate`, `cancel`, or `revoke`.
- **Read** — a tool Okara marks read-only, as long as nothing above applies and it carries no write hint.
- **Write** — every other tool, including one Okara doesn't annotate.

## Choose access

On a new connection, read actions are **Allowed** and write and destructive actions start on **Ask first**. You can change each one on **Permissions**. See [Set action permissions](action-permissions.md).

When a refresh finds a tool that is new since your last review, Paperclip holds it back until you review it.

## Try it

```txt
Using Okara, list the projects you can see and summarize the latest SEO audit for one of them. Do not draft or change anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/okara/)
- [SpreadJam](spreadjam.md) — AI search visibility, prompts, and citations.
- [GSC Wizard](gsc-wizard.md) — search performance from Search Console and Bing.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Okara MCP documentation](https://okara.ai/mcp)
