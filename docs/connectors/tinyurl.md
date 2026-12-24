---
paperclip_version: v2026.1221.0
seo_title: TinyURL Connector
seo_description: Short links. Agents create, update, redirect, and archive links. Connect with an API key and set per-action permissions in Paperclip.
---

# TinyURL

Short links. Agents create, update, redirect, and archive links.

> **Warning:** Your TinyURL API token can read, create, update, redirect, and archive short links according to the permissions granted on the token. Discovered read and write actions start Allowed; switch any action to Ask first or Off on the Permissions screen, and newly added tools are quarantined until reviewed.

## Before you connect

- A TinyURL account with access to the resources you want agents to use.
- For key-based setup, **TinyURL API token** from [TinyURL](https://tinyurl.com/app/settings/api).

## Connect TinyURL

1. Open **Plugins**, select **TinyURL**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **TinyURL API token** and select **Connect**.

Create an API token in TinyURL under Account → API (https://tinyurl.com/app/settings/api), then paste it here. Paperclip stores it in the vault and sends it to https://api.tinyurl.com.

Paperclip connects to `https://api.tinyurl.com`.

## What agents can do

Paperclip classifies TinyURL's tools by risk level:

- **Read** — `tinyurl_count_links`, `tinyurl_list_links`, and `tinyurl_get_link`.
- **Write** — `tinyurl_create_link`, `tinyurl_update_link`, `tinyurl_change_destination`, and `tinyurl_archive_link`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using TinyURL, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/tinyurl/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [TinyURL documentation](https://tinyurl.com/app/dev)
