---
paperclip_version: v2026.1221.0
seo_title: Appwrite Connector
seo_description: Projects, databases, tables, rows, users, teams, storage, functions, and sites. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Appwrite

Projects, databases, tables, rows, users, teams, storage, functions, and sites. Agents look up Appwrite operations and run them; changes go through a separate action marked destructive.

> **Warning:** An Appwrite Cloud account (Free or paid). Write tools can create, update, and delete databases, tables, rows, users, storage files, and deployments.

## Before you connect

- A Appwrite account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Appwrite

1. Open **Plugins**, select **Appwrite**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Appwrite.

Sign in to Appwrite Cloud and approve access. Agents can inspect and manage projects, databases, tables, rows, users, teams, storage, functions, and sites in your authorized Appwrite account.

Paperclip connects to `https://mcp.appwrite.io/mcp`.

## What agents can do

Paperclip classifies Appwrite's tools by risk level:

- **Read** — `appwrite_call_tool`, `appwrite_get_context`, `appwrite_search_docs`, `appwrite_search_tools`, and `appwrite_show`.
- **Write** — `appwrite_send_feedback`.
- **Destructive** — `appwrite_call_write_tool` and `appwrite_view_write`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Appwrite, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/appwrite/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Appwrite documentation](https://appwrite.io/docs/tooling/mcp)
