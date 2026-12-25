---
paperclip_version: v2026.1221.0
seo_title: 21st Dev UI Components Connector
seo_description: Connect 21st Dev with an API key so agents can search UI components, retrieve their code, and generate designs, with each action's access set by you.
---

# 21st Dev

Agents can work with 21st Dev: search UI components, retrieve their code, and generate designs.

> **Warning:** The 21st Dev account behind the key decides which components agents can retrieve and whether hosted generation is available. Paperclip can't turn on paid capabilities or widen a key's permissions.

## Before you connect

- A 21st Dev account. Sign in at [21st.dev/mcp](https://21st.dev/mcp) and create a fresh API key for the account agents should use. Keys from the retired Magic console no longer work.

## Connect 21st Dev

1. Open **Plugins**, select **21st Dev**, and select **Connect** on its page. The **+** button on the 21st Dev tile opens the same setup; its tooltip reads **Add key 21st Dev**.
2. Paste the key into the **Your 21st Dev key** field. **Where do I find this?** opens [21st.dev/mcp](https://21st.dev/mcp).
3. Select **Connect**.

An API key is the only method. Paperclip connects to `https://21st.dev/api/mcp` and sends the key in the `x-api-key` header.

## Choose access

Set what agents may do with each action on **Permissions**. See [Set action permissions](action-permissions.md).

Hosted generation needs AI access and credits on the account. Before generating, have the agent check `get_usage.aiGenerationEnabled`. After you turn on AI access in 21st Dev, refresh the tools or reconnect.

## Try it

```txt
Using 21st Dev, search for a pricing table component and show me its code. Do not generate anything new.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/21st-dev/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [21st Dev MCP documentation](https://github.com/21st-dev/magic-mcp/blob/main/README.md)
