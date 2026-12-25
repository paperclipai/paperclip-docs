---
paperclip_version: v2026.1221.0
seo_title: Jam Connector
seo_description: Bug reports with recordings, console logs, network requests, and user events. Agents search and read them, and manage comments and folders.
---

# Jam

Bug reports with recordings, console logs, network requests, and user events. Agents search and read them, and manage comments and folders.

## Before you connect

- A Jam account with access to the resources you want agents to use.
- For key-based setup, **Jam Personal Access Token** from [Jam](https://jam.dev/s/settings).

## Connect Jam

Jam supports 2 connection methods. The setup screen opens on **Connect with Jam Personal Access Token** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Jam**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect with Jam Personal Access Token** — Connect directly to Jam's hosted MCP server using a Personal Access Token with no browser redirect. Connects to `https://mcp.jam.dev/mcp`.
- **Sign in with Jam (OAuth)** — Sign in with your Jam account in the browser using OAuth 2.0 DCR. Connects to `https://mcp.jam.dev/mcp`.

## What agents can do

Paperclip classifies Jam's tools by risk level:

- **Read** — 22 actions, including `analyzeVideo`, `fetch`, `getConsoleLogs`, `getDetails`, `getEvents`, `getFrames`, `getMetadata`, `getNetworkRequests`, `getRecordingLink`, `getRecordingUrlVerifyLink`, and 12 more.
- **Write** — `addResource`, `markRelated`, and `submitFeedback`.
- **Destructive** — 15 actions, including `addReaction`, `createComment`, `createFolder`, `createRecordingLink`, `deleteComment`, `deleteFolder`, `deleteJam`, `deleteRecordingLink`, `editComment`, `markUnrelated`, and 5 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Jam, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/jam-dev/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Jam documentation](https://jam.dev/docs/debug-a-jam/mcp)
