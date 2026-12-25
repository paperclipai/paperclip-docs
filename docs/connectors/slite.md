---
paperclip_version: v2026.1221.0
seo_title: Slite Connector
seo_description: Knowledge-base docs, channels, collections, and comment threads. Agents search, read, create, and edit docs. Manage agent access and permissions in Paperclip.
---

# Slite

Knowledge-base docs, channels, collections, and comment threads. Agents search, read, create, and edit docs.

> **Warning:** A Slite account (Free or paid). Write tools can create, edit, move, and archive docs, channels, and comment threads in your Slite workspace.

## Before you connect

- A Slite account with access to the resources you want agents to use.
- For key-based setup, **Slite API key** from [Slite](https://slite.com/api).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Slite

Slite supports 2 connection methods. The setup screen opens on **Use a Slite API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Slite**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use a Slite API key** — Connect directly to Slite's official hosted MCP server using a Slite API key (no OAuth redirect needed). Connects to `https://api.slite.com/mcp`.
- **Sign in with Slite** — Use browser OAuth sign-in for Slite's official hosted MCP server. Connects to `https://api.slite.com/mcp`.

## What agents can do

Paperclip classifies Slite's tools by risk level:

- **Read** — 21 actions, including `get-comment-thread-on-note`, `get-note`, `get-note-children`, `get-note-history`, `get-note-version`, `get-user`, `get-user-group`, `list-channels`, `list-comment-threads`, `list-empty-notes-for-knowledge-management`, and 11 more.
- **Write** — 24 actions, including `append-blocks`, `ask-slite`, `create-channel`, `create-collection`, `create-comment-thread`, `create-note`, `edit-document`, `modify-block`, `modify-range`, `move-note`, and 14 more.
- **Destructive** — `archive-note` and `remove-blocks`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Slite, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/slite/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Slite documentation](https://developers.slite.com/)
