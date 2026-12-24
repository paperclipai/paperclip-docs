---
paperclip_version: v2026.1221.0
seo_title: Buffer Social Media Connector
seo_description: Connect Buffer with an API key so agents can check your social channels, draft and schedule posts, capture ideas, and review post performance.
---

# Buffer

Agents can work with Buffer: inspect your connected social channels, draft and schedule posts, capture ideas, manage post templates, and review post performance.

> **Warning:** `create_post` can publish a post immediately, and `delete_post`, `delete_post_template`, and `delete_tag` cannot be undone. Consider setting those actions to **Ask first** until you trust the workflow.

## Before you connect

- A Buffer account, and a personal API key from **Settings → API** in Buffer ([publish.buffer.com/settings/api](https://publish.buffer.com/settings/api)).

## Connect Buffer

1. Open **Plugins** and select **Buffer**.
2. Paste the key into the **Your Buffer key** field. **Where do I find this?** opens [publish.buffer.com/settings/api](https://publish.buffer.com/settings/api).
3. Select **Connect**.

An API key is the only method for a new connection. Paperclip connects to `https://mcp.buffer.com/mcp` and sends the key as a Bearer token in the `Authorization` header.

## Choose access

Set what agents may do with each action on **Permissions**. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Buffer, list my connected channels and the drafts scheduled for next week. Do not create, change, or publish anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/buffer/)
- [LinkedIn](linkedin.md) — publish posts on your personal LinkedIn profile.
- [Composio](composio.md)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Buffer MCP documentation](https://developers.buffer.com/guides/integrations/mcp.html)
