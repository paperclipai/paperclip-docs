---
paperclip_version: v2026.1221.0
seo_title: Shippo Connector
seo_description: Addresses, shipments, labels, carrier accounts, and tracking. Agents create addresses and shipments. Set up access and per-action permissions in Paperclip.
---

# Shippo

Addresses, shipments, labels, carrier accounts, and tracking. Agents create addresses and shipments.

## Before you connect

- A Shippo account with access to the resources you want agents to use.
- For key-based setup, **Shippo API Token** from [Shippo](https://apps.goshippo.com/settings/api/).

## Connect Shippo

1. Open **Plugins**, select **Shippo**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Shippo API Token** and select **Connect**.

In Shippo, open Settings -> Advanced -> API, generate an API token for Paperclip, and paste it below.

Paperclip connects to `https://api.goshippo.com`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Shippo, inspect my connected workspace and summarize the top five items it can see. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/shippo/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Shippo documentation](https://docs.goshippo.com/shippoapi/public-api/)
