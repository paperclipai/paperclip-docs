---
paperclip_version: v2026.1221.0
seo_title: Turso Connector
seo_description: Organizations, groups, libSQL databases, usage, and locations. Agents create and delete databases. Set up access and per-action permissions in Paperclip.
---

# Turso

Organizations, groups, libSQL databases, usage, and locations. Agents create and delete databases.

## Before you connect

- A Turso account with access to the resources you want agents to use.
- For key-based setup, **Turso Platform API Token** from [Turso](https://app.turso.tech/).

## Connect Turso

1. Open **Plugins**, select **Turso**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Turso Platform API Token** and select **Connect**.

In Turso, open your Dashboard -> Settings -> API Tokens, create a Platform API token for Paperclip, and paste it below.

Paperclip connects to `https://api.turso.tech/v1`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Turso, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/turso/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Turso documentation](https://docs.turso.tech/api-reference/introduction)
