---
paperclip_version: v2026.1221.0
seo_title: Pusher Connector
seo_description: Pusher Channels. Agents check channels and their users, and trigger events. Connect with an API key and set per-action permissions in Paperclip.
---

# Pusher

Pusher Channels. Agents check channels and their users, and trigger events.

## Before you connect

- A Pusher account with access to the resources you want agents to use.
- For key-based setup, **Pusher Channels App URL** from [Pusher](https://dashboard.pusher.com/).

## Connect Pusher

1. Open **Plugins**, select **Pusher**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Pusher Channels App URL** and select **Connect**.

Open your Pusher Channels app App Keys page (https://dashboard.pusher.com/) and format your app credentials as `https://<key>:<secret>@api-<cluster>.pusher.com/apps/<app_id>` (the standard Pusher Channels URL format). Paperclip stores the URL in its encrypted vault and signs each request with HMAC-SHA256.

Paperclip connects to `https://api.pusher.com`.

## What agents can do

Paperclip classifies Pusher's tools by risk level:

- **Read** — `pusher_list_channels`, `pusher_get_channel`, and `pusher_get_channel_users`.
- **Write** — `pusher_trigger_event` and `pusher_trigger_batch`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Pusher, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/pusher/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Pusher documentation](https://pusher.com/docs/channels/library_auth_reference/rest-api/)
