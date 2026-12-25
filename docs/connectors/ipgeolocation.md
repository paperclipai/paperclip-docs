---
paperclip_version: v2026.1221.0
seo_title: IPGeolocation Connector
seo_description: IP geolocation, time zones, sunrise and sunset data, and User-Agent parsing. Connect with an API key and set per-action permissions in Paperclip.
---

# IPGeolocation

IP geolocation, time zones, sunrise and sunset data, and User-Agent parsing.

## Before you connect

- A IPGeolocation account with access to the resources you want agents to use.
- For key-based setup, **IPGeolocation API key** from your IPGeolocation account settings.

## Connect IPGeolocation

1. Open **Plugins**, select **IPGeolocation**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **IPGeolocation API key** and select **Connect**.

Copy your API key from the **IPGeolocation dashboard** (`app.ipgeolocation.io/dashboard`) and paste it here. Paperclip stores the key in the vault, sends it as the `apiKey` query parameter to `https://api.ipgeolocation.io` without forwarding `Authorization`, and exposes 4 read-only tools defaulted to Allowed.

Paperclip connects to `https://api.ipgeolocation.io`.

## What agents can do

Paperclip classifies IPGeolocation's tools by risk level:

- **Read** — `ipgeolocation_lookup_ip`, `ipgeolocation_get_timezone`, `ipgeolocation_get_astronomy`, and `ipgeolocation_parse_user_agent`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using IPGeolocation, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/ipgeolocation/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [IPGeolocation documentation](https://ipgeolocation.io/documentation.html)
