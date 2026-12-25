---
paperclip_version: v2026.1221.0
seo_title: Vimeo Connector
seo_description: Videos, folders, showcases, transcripts, captions, and analytics. Agents read them; changes go through a separate action marked destructive.
---

# Vimeo

Videos, folders, showcases, transcripts, captions, and analytics. Agents read them; changes go through a separate action marked destructive.

## Before you connect

- A Vimeo account with access to the resources you want agents to use.
- For key-based setup, **Vimeo access token** from [Vimeo](https://developer.vimeo.com/apps).

## Connect Vimeo

1. Open **Plugins**, select **Vimeo**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Vimeo access token** and select **Connect**.

Create an authenticated personal access token in Vimeo Developer Portal -> My Apps -> Generate Access Token. Paperclip stores the token in its encrypted vault and connects to Vimeo's official hosted MCP server.

Paperclip connects to `https://mcp.vimeo.com/mcp`.

## What agents can do

Paperclip classifies Vimeo's tools by risk level:

- **Read** — `vimeo_api_search`, `vimeo_api_details`, and `vimeo_api_read`.
- **Write** — `request_tool`.
- **Destructive** — `vimeo_api_write`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Vimeo, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/vimeo/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Vimeo documentation](https://developer.vimeo.com/api/guides/start)
