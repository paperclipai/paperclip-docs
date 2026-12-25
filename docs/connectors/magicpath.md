---
paperclip_version: v2026.1221.0
seo_title: MagicPath Connector
seo_description: Interactive React and TypeScript UI designs. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# MagicPath

Interactive React and TypeScript UI designs.

> **Warning:** Creating or editing canvas components and shapes modifies the connected MagicPath workspace and may produce shareable design links.

## Before you connect

- A MagicPath account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect MagicPath

1. Open **Plugins**, select **MagicPath**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in MagicPath.

Sign in to MagicPath in your browser to authorize Paperclip against https://api.magicpath.ai/mcp. Paperclip discovers OAuth endpoints via https://api.magicpath.ai/.well-known/oauth-protected-resource/mcp and registers automatically via OAuth 2.1 DCR with PKCE S256.

Paperclip connects to `https://api.magicpath.ai/mcp`.

## What agents can do

Paperclip classifies MagicPath's tools by risk level:

- **Read** — `get_context`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using MagicPath, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/magicpath/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [MagicPath documentation](https://github.com/MagicPathAI/magicpath-agent-plugin)
