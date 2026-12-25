---
paperclip_version: v2026.1221.0
seo_title: ipstack Connector
seo_description: IP geolocation, for one address or in bulk. Connect with an API key and set per-action permissions in Paperclip.
---

# ipstack

IP geolocation, for one address or in bulk.

## Before you connect

- A ipstack account with access to the resources you want agents to use.
- For key-based setup, **API Access Key** from [ipstack](https://dashboard.ipstack.com/).

## Connect ipstack

1. Open **Plugins**, select **ipstack**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API Access Key** and select **Connect**.

Create or copy your API Access Key from the [ipstack Dashboard](https://dashboard.ipstack.com/). Paperclip connects over HTTPS to `https://api.ipstack.com` for read-only IP geolocation lookups.

Paperclip connects to `https://api.ipstack.com`.

## What agents can do

Paperclip classifies ipstack's tools by risk level:

- **Read** — `ipstack_bulk_lookup`, `ipstack_lookup_ip`, and `ipstack_lookup_requester`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ipstack, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/ipstack/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ipstack documentation](https://ipstack.com/documentation)
