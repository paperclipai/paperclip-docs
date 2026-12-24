---
paperclip_version: v2026.1221.0
seo_title: You.com Connector
seo_description: Connect You.com by browser sign-in, API key, or a keyless free profile. Understand reduced tools, provider limits, and unverified setup.
---

# You.com

You.com connects agents to its hosted web intelligence server. Choose browser sign-in, an API key, or a reduced keyless free profile.

## Before you connect

- A You.com account for browser sign-in, or an API key from `you.com/platform` for the key method.
- No account is required for **Use the free profile**, which has a reduced read-only tool set and provider rate limits.

## Connect You.com

> **Unverified setup:** This procedure follows the pinned Paperclip definition and You.com's documentation. It has not been tested with a live You.com connection. Each step below is unverified.

1. **Unverified:** Open **Plugins**, select **You.com**, then select **Connect**.
2. **Unverified:** Choose **Sign in with You.com**, **Use an API key**, or **Use the free profile**.
3. **Unverified:** On **Access**, choose the identity and the agents that may use it.
4. **Unverified:** Complete browser sign-in, paste the key into **Your You.com key**, or continue without credentials for the free profile. Sign-in and key methods use `https://api.you.com/mcp`; the free method uses `https://api.you.com/mcp?profile=free`. Paperclip sends API keys as an `Authorization: Bearer` header.
5. **Unverified:** Finish the check and inspect the action list for the chosen profile.

The product server is separate from You.com's documentation-search server. Use the endpoints above for this connector.

## Choose access

Every tool starts as **Allowed**. Set any exposed action to **Ask first** or **Off** on **Permissions**. Read-only calls can still send search terms or requested URLs to the provider.

After the first discovery, an action that You.com adds or changes is held back instead of switching on, and agents can't call it until you turn it on from the connection's **Review** tab. See [What happens to a brand-new action](action-permissions.md#what-happens-to-a-brand-new-action).

A new connection also comes with suggested guidance for agents under **Agent instructions** on the **Permissions** tab, switched on. You can edit it or switch it off; see [Saved connection instructions](connection-instructions.md).

The free profile offers fewer tools than authenticated access. Inspect the connected profile's list rather than assuming that every You.com API is exposed as an action. Provider rate limits and account entitlements apply.

## Run agent models through the You.com Inference Router

The connector above gives agents tools from the server You.com hosts. If you also want an agent's model to run through your You.com account, connect **You.com Inference Router**. It's a separate model provider, so it gets its own connection and API key.

1. Open **Plugins** and select **You.com Inference Router**.
2. Paste your You.com API key into **API key**. You can get a key at [you.com/platform](https://you.com/platform).
3. Choose who can use the connection and which agents, then select **Connect**.

Paperclip checks the key with You.com and saves the list of models that key can use. Each key gets its own list. If the key has no models available, the connection isn't saved. To pick up models added to your account later, reconnect the connection.

The connection works with Claude Code, Codex, OpenCode, and Hermes agents. On an environment plugin that runs Paperclip Runner, only OpenCode agents can use it.

## Try it

```txt
Search the web for the official Paperclip documentation and report the source URL. Do not send private company information in the query.
```

Inspect the returned sources and the connector call in Paperclip.

> **Unverified check:** Illustrative task, not a recorded test result.

## Troubleshooting and limitations

| Problem | Check |
| --- | --- |
| A tool is missing on the free profile | It may require authenticated access; inspect the provider's profile documentation. |
| A key is refused | Check the key's validity and product access in You.com, then reconnect. |
| A request reaches a rate limit | Check the current profile limits in You.com. |
| Only documentation search appears | Confirm that the connection uses the product endpoint, not the documentation server. |

Switching credentials does not remove provider limits. This page does not promise a fixed quota or a frozen tool list.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/youcom/)

- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [You.com server documentation](https://you.com/docs/build-with-agents/mcp-server)

## Sources

- [Paperclip connector definition](https://github.com/paperclipai/paperclip/blob/3166e93a7eee315e3bfbda622e080044ec5c343d/packages/shared/src/app-definitions/youcom.json#L19) — method names, authentication, endpoints, and connector-specific limits at the pinned product version. Provider setup documentation is linked above.
