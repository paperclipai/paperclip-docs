---
paperclip_version: v2026.1221.0
seo_title: Framer Connector
seo_description: Workspaces and projects. Agents list, open, and create projects. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Framer

Workspaces and projects. Agents list, open, and create projects.

## Before you connect

- A Framer account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Framer

1. Open **Plugins**, select **Framer**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Framer.

Connect Framer in your browser via OAuth 2.0 and approve project access for Paperclip.

Paperclip connects to `https://mcp.framer.com/mcp`.

## What agents can do

Paperclip classifies Framer's tools by risk level:

- **Read** — `list_projects`, `list_workspaces`, `open_project`, `read_docs`, and `view_image`.
- **Write** — `create_project`, `create_upload_url`, and `submit_feedback`.
- **Destructive** — `exec`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Framer, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/framer/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Framer documentation](https://www.framer.com/developers/mcp)
