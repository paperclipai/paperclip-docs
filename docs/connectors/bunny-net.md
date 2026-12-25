---
paperclip_version: v2026.1221.0
seo_title: Bunny.net Connector
seo_description: CDN pull zones, storage zones, DNS zones, and regions. Agents purge cached files. Connect with an API key and set per-action permissions in Paperclip.
---

# Bunny.net

CDN pull zones, storage zones, DNS zones, and regions. Agents purge cached files.

## Before you connect

- A Bunny.net account with access to the resources you want agents to use.
- For key-based setup, **Bunny.net API Key** from [Bunny.net](https://dash.bunny.net/account/api-key).

## Connect Bunny.net

1. Open **Plugins**, select **Bunny.net**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Bunny.net API Key** and select **Connect**.

Create or copy an API key in [Bunny.net Account → API](https://dash.bunny.net/account/api-key) and paste it below. Paperclip stores it in your encrypted vault and authenticates requests via the `AccessKey` header.

Paperclip connects to `https://api.bunny.net`.

## What agents can do

Paperclip classifies Bunny.net's tools by risk level:

- **Read** — `bunny_net_list_pull_zones`, `bunny_net_list_storage_zones`, `bunny_net_get_storage_zone`, `bunny_net_list_dns_zones`, and `bunny_net_list_regions`.
- **Write** — `bunny_net_purge_pull_zone_cache` and `bunny_net_purge_url`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Bunny.net, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/bunny-net/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Bunny.net documentation](https://docs.bunny.net/reference/bunnynet-api-overview)
