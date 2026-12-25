---
paperclip_version: v2026.1221.0
seo_title: Hunter Connector
seo_description: Find and verify professional email addresses, enrich companies and people, and manage leads and outreach sequences.
---

# Hunter

Find and verify professional email addresses, enrich companies and people, and manage leads and outreach sequences.

## Before you connect

- A Hunter account with access to the resources you want agents to use.
- For key-based setup, **Hunter API key** from [Hunter](https://hunter.io/api-keys).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Hunter

Hunter supports 2 connection methods. The setup screen opens on **Connect with Hunter API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Hunter**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect with Hunter API key** — Connect your Hunter account directly to Hunter's official hosted MCP server using an API key. Connects to `https://mcp.hunter.io/mcp`.
- **Sign in with Hunter** — Connect Hunter via browser sign-in (OAuth 2.0 DCR) instead of pasting an API key. Connects to `https://mcp.hunter.io/mcp`.

## What agents can do

Paperclip classifies Hunter's tools by risk level:

- **Read** — 44 actions, including `Email-Count`, `Find-Companies`, `Find-People`, `Find-Similar-Companies`, `Get-Account-Details`, `Get-Briefing`, `Get-Company-List`, `Get-Connected-App`, `Get-Custom-Attribute`, `Get-Email-Account`, and 34 more.
- **Write** — 32 actions, including `Add-Company-To-List`, `Add-Tag-To-Lead`, `Bulk-Domain-Search`, `Combined-Enrichment`, `Company-Enrichment`, `Create-Company-List`, `Create-Company-List-Folder`, `Create-Custom-Attribute`, `Create-Lead`, `Create-Lead-If-Missing`, and 22 more.
- **Destructive** — 37 actions, including `Add-Sequence-Recipients`, `Archive-Sequence`, `Bulk-Copy-Companies`, `Bulk-Delete-Companies`, `Bulk-Delete-Leads`, `Bulk-Move-Companies`, `Bulk-Move-Leads`, `Create-API-Key`, `Create-Or-Update-Lead`, `Delete-API-Key`, and 27 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Hunter, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/hunter/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Hunter documentation](https://hunter.io/api-documentation)
