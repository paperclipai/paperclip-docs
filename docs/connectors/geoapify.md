---
paperclip_version: v2026.1221.0
seo_title: Geoapify Connector
seo_description: Geocoding, reverse geocoding, autocomplete, nearby place search, and IP geolocation. Connect with an API key and set per-action permissions in Paperclip.
---

# Geoapify

Geocoding, reverse geocoding, autocomplete, nearby place search, and IP geolocation.

## Before you connect

- A Geoapify account with access to the resources you want agents to use.
- For key-based setup, **Geoapify API Key** from [Geoapify](https://myprojects.geoapify.com/).

## Connect Geoapify

1. Open **Plugins**, select **Geoapify**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Geoapify API Key** and select **Connect**.

Create or copy an API key from your Geoapify project dashboard (https://myprojects.geoapify.com/) and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://api.geoapify.com`.

## What agents can do

Paperclip classifies Geoapify's tools by risk level:

- **Read** — `geoapify_geocode_search`, `geoapify_geocode_reverse`, `geoapify_autocomplete`, `geoapify_search_places`, and `geoapify_ip_geolocation`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Geoapify, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/geoapify/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Geoapify documentation](https://apidocs.geoapify.com/)
