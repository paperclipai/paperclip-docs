---
paperclip_version: v2026.1221.0
seo_title: OpenCage Connector
seo_description: Forward and reverse geocoding, plus rate-limit status. Connect with an API key and set per-action permissions in Paperclip.
---

# OpenCage

Forward and reverse geocoding, plus rate-limit status.

## Before you connect

- A OpenCage account with access to the resources you want agents to use.
- For key-based setup, **OpenCage API Key** from [OpenCage](https://opencagedata.com/dashboard).

## Connect OpenCage

1. Open **Plugins**, select **OpenCage**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **OpenCage API Key** and select **Connect**.

Copy an API key from your OpenCage Dashboard (https://opencagedata.com/dashboard) and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://api.opencagedata.com/geocode/v1`.

## What agents can do

Paperclip classifies OpenCage's tools by risk level:

- **Read** — `opencage_forward_geocode`, `opencage_reverse_geocode`, and `opencage_get_rate_limit`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using OpenCage, look up the latest USD to EUR and GBP exchange rates and list the values.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/opencage/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [OpenCage documentation](https://opencagedata.com/api)
