---
paperclip_version: v2026.1221.0
seo_title: Algolia Connector
seo_description: Read-only search and inspection of Algolia applications, indices, and records. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Algolia

Read-only search and inspection of Algolia applications, indices, and records.

## Before you connect

- A Algolia account with access to the resources you want agents to use.

## Connect Algolia

1. Open **Plugins**, select **Algolia**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Algolia.

Connect your Algolia account in the browser using OAuth 2.0 DCR against Algolia's official hosted MCP server (`https://mcp.algolia.com/mcp`). Paperclip stores your OAuth tokens in its encrypted vault and lets you manage individual tool permissions.

Paperclip connects to `https://mcp.algolia.com/mcp`.

## What agents can do

Paperclip classifies Algolia's tools by risk level:

- **Read** — `algolia_call_read_tool`, `algolia_describe_tool`, and `algolia_discover_tools`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Algolia, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/algolia/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Algolia documentation](https://www.algolia.com/doc/guides/algolia-ai/mcp-server)
