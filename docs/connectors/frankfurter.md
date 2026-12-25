---
paperclip_version: v2026.1221.0
seo_title: Frankfurter Connector
seo_description: Current and historical exchange reference rates and currency conversion. Connect with no credentials required and set per-action permissions in Paperclip.
---

# Frankfurter

Current and historical exchange reference rates and currency conversion.

> **Warning:** Frankfurter returns official central bank reference rates, not live market execution prices. Do not include secrets or private customer data in queries.

## Before you connect

- No Frankfurter account or API key is required. This connector reads from Frankfurter's public API.

## Connect Frankfurter

1. Open **Plugins**, select **Frankfurter**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

Frankfurter provides a free, open-source hosted MCP server at `https://mcp.frankfurter.dev/` backed by official central bank reference rates with no account or API key required. Click Connect to enable currency conversion and FX rate lookups for your agents.

Paperclip connects to `https://mcp.frankfurter.dev/`.

## What agents can do

Paperclip classifies Frankfurter's tools by risk level:

- **Read** — `convert`, `get_rates`, `list_currencies`, and `list_providers`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from Frankfurter and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Frankfurter, look up the latest USD to EUR and GBP exchange rates and list the values.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/frankfurter/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Frankfurter documentation](https://frankfurter.dev/mcp/)
