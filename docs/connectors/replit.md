---
paperclip_version: v2026.1221.0
seo_title: Replit Connector
seo_description: Full-stack Replit apps. Agents ask questions about an app, and create or change apps from a prompt through Replit Agent, which can use account credits.
---

# Replit

Full-stack Replit apps. Agents ask questions about an app, and create or change apps from a prompt through Replit Agent, which can use account credits.

> **Warning:** Creating or updating Replit apps invokes Replit Agent and can consume account usage credits.

## Before you connect

- A Replit account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Replit

1. Open **Plugins**, select **Replit**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Replit.

Sign in with your Replit account to authorize access to Replit's hosted MCP server. Paperclip registers automatically via OAuth DCR on both loopback and HTTPS instances.

Paperclip connects to `https://mcp.replit.com/server/mcp`.

## What agents can do

Paperclip classifies Replit's tools by risk level:

- **Read** — `ask_question`.
- **Write** — `create_app_from_prompt` and `update_app_using_prompt`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Replit, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/replit/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Replit documentation](https://docs.replit.com)
