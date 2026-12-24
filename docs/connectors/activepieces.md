---
paperclip_version: v2026.1221.0
seo_title: Activepieces Connector
seo_description: Workflow automation. Agents use the Activepieces workflows and connected app tools your signed-in workspace authorizes.
---

# Activepieces

Workflow automation. Agents use the Activepieces workflows and connected app tools your signed-in workspace authorizes.

## Before you connect

- A Activepieces account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Activepieces

1. Open **Plugins**, select **Activepieces**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Activepieces.

Sign in to Activepieces and approve access for your workspace. Paperclip registers an OAuth client automatically via Dynamic Client Registration and exposes the tools enabled on your Activepieces MCP server.

Paperclip connects to `https://mcp.activepieces.com/mcp`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Activepieces, inspect my connected workspace and summarize the top five items it can see. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/activepieces/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Activepieces documentation](https://www.activepieces.com/docs/ai/mcp)
