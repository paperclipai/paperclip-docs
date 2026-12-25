---
paperclip_version: v2026.1221.0
seo_title: Gamma Connector
seo_description: AI presentations, documents, webpages, and social posts. Connect with browser sign-in or an API key and set per-action permissions in Paperclip.
---

# Gamma

AI presentations, documents, webpages, and social posts. Agents search decks, themes, and folders, and generate, edit, and export them. Generating, editing, and exporting spend workspace AI credits; an API key needs a Pro or Ultra plan.

> **Warning:** Generating, editing, or exporting Gammas spends workspace AI credits. Gamma API keys require a Pro or Ultra plan and spend workspace AI credits on generation.

## Before you connect

- A Gamma account with access to the resources you want agents to use.
- For key-based setup, **Gamma API key** from your Gamma account settings.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Gamma

Gamma supports 2 connection methods. The setup screen opens on **Sign in with Gamma** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Gamma**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Sign in with Gamma** — Use browser sign-in for Gamma's official hosted MCP server to search decks, list themes and folders, and generate or export presentations. Connects to `https://mcp.gamma.app/mcp`.
- **Connect with Gamma API key** — Connect headlessly to Gamma's hosted MCP server using a Gamma API key from a Pro or Ultra workspace. Connects to `https://mcp.gamma.app/mcp`.

## What agents can do

Paperclip classifies Gamma's tools by risk level:

- **Read** — `get_gamma`, `get_gamma_file_urls`, `list_folders`, `list_themes`, and `search_gammas`.
- **Write** — `create_from_template`, `edit_gamma`, `export_gamma`, and `generate_gamma`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Gamma, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/gamma/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Gamma documentation](https://developers.gamma.app)
