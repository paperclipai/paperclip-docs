---
paperclip_version: v2026.1221.0
seo_title: Liveblocks Connector
seo_description: Collaboration rooms, active users, and comment threads. Agents create and update rooms. Connect with an API key and set per-action permissions in Paperclip.
---

# Liveblocks

Collaboration rooms, active users, and comment threads. Agents create and update rooms.

> **Warning:** A Liveblocks secret key grants full project access. Use a development key (sk_dev_...) for testing and narrow write permissions on Permissions for production projects.

## Before you connect

- A Liveblocks account with access to the resources you want agents to use.
- For key-based setup, **Liveblocks secret key** from [Liveblocks](https://liveblocks.io/dashboard).

## Connect Liveblocks

1. Open **Plugins**, select **Liveblocks**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Liveblocks secret key** and select **Connect**.

Enter your Liveblocks project secret key. Paperclip verifies access with GET /v2/rooms?limit=1 and defaults all 6 tools (4 read, 2 write) to Allowed; narrow write permissions anytime on Permissions.

Paperclip connects to `https://api.liveblocks.io/v2`.

## What agents can do

Paperclip classifies Liveblocks's tools by risk level:

- **Read** — `liveblocks_list_rooms`, `liveblocks_get_room`, `liveblocks_list_threads`, and `liveblocks_list_active_users`.
- **Write** — `liveblocks_create_room` and `liveblocks_update_room`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Liveblocks, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/liveblocks/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Liveblocks documentation](https://liveblocks.io/docs/api-reference/rest-api-endpoints)
