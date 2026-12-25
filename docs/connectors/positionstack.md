---
paperclip_version: v2026.1221.0
seo_title: Positionstack Connector
seo_description: Connect Positionstack in Paperclip with an API key. Forward and reverse geocoding. Manage agent access and per-action permissions.
---

# Positionstack

Forward and reverse geocoding.

## Before you connect

- A Positionstack account with access to the resources you want agents to use.
- For key-based setup, **Positionstack API key** from [Positionstack](https://app.apilayer.com/api-details/positionstack).

## Connect Positionstack

1. Open **Plugins**, select **Positionstack**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Positionstack API key** and select **Connect**.

Copy your Positionstack API access key from the APILayer Dashboard (https://app.apilayer.com/api-details/positionstack). Paperclip stores it in its encrypted vault.

Paperclip connects to `https://api.apilayer.net/positionstack/v1`.

## What agents can do

Paperclip classifies Positionstack's tools by risk level:

- **Read** — `positionstack_forward_geocode` and `positionstack_reverse_geocode`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Positionstack, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/positionstack/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Positionstack documentation](https://positionstack.com/documentation)
