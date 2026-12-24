---
paperclip_version: v2026.1221.0
seo_title: Lovable Connector
seo_description: Create, iterate on, inspect, and deploy full-stack Lovable apps and personalized web pages through Lovable's official MCP server.
---

# Lovable

Build and deploy Lovable apps. Agents inspect workspaces and projects, create and remix apps, send build messages, work with Lovable Cloud databases, and deploy projects. Building and deploying can spend Lovable credits and publish live URLs; write and destructive actions start on **Ask first**.

> **Warning:** Creating projects, sending build messages, and deploying can spend Lovable workspace credits and publish live URLs. Project and workspace OAuth scopes or custom hosted OAuth clients may require a Lovable Business or Enterprise plan, and Enterprise admins may need to enable third-party MCP access in workspace security settings.

## Before you connect

- A Lovable account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Lovable

1. Open **Plugins**, select **Lovable**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Lovable.

Sign in to Lovable and authorize access to your workspaces and projects. Local instances register automatically via OAuth DCR, and public HTTPS instances use Client ID Metadata Documents (CIMD). On hosted workspaces that enforce a pre-registered OAuth client, enter your Lovable workspace OAuth client ID and secret under Advanced.

Paperclip connects to `https://mcp.lovable.dev`.

## What agents can do

Paperclip classifies Lovable's tools by risk level:

- **Read** — 17 actions, including `get_database_status`, `get_diff`, `get_me`, `get_message`, `get_project`, `get_project_analytics`, `get_project_knowledge`, `get_workspace`, `get_workspace_knowledge`, `list_design_systems`, and 7 more.
- **Write** — 12 actions, including `create_project`, `deploy_project`, `enable_database`, `get_file_upload_url`, `import-claude-design-from-url`, `remix_project`, `respond_to_approval`, `send_message`, `set_project_knowledge`, `set_project_visibility`, and 2 more.
- **Destructive** — `delete_workspace_skill` and `query_database`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Write and destructive actions start on **Ask first** for new Lovable connections while read actions are immediately usable. Adjust any action to **Allowed**, **Ask first**, or **Off** on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Lovable, list the current services, projects, or recent builds in my workspace and report their status. Do not trigger any deploys or changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/lovable/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Lovable documentation](https://docs.lovable.dev/integrations/lovable-mcp-server)
