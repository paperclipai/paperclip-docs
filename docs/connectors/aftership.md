---
paperclip_version: v2026.1221.0
seo_title: AfterShip Connector
seo_description: Shipment tracking. Agents read trackings and carriers, and create, update, and delete trackings. Set up access and per-action permissions in Paperclip.
---

# AfterShip

Shipment tracking. Agents read trackings and carriers, and create, update, and delete trackings.

## Before you connect

- A AfterShip account with access to the resources you want agents to use.
- For key-based setup, **AfterShip API key** from your AfterShip account settings.

## Connect AfterShip

1. Open **Plugins**, select **AfterShip**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **AfterShip API key** and select **Connect**.

Create a Tracking API key in **AfterShip Admin** (`Organization Settings -> API keys`) with Tracking read/write and Carriers read permissions, and paste it here. Paperclip sends the key in the `as-api-key` header to `https://api.aftership.com` and exposes 6 reviewed tools (3 read, 3 write) defaulted to Allowed.

Paperclip connects to `https://api.aftership.com`.

## What agents can do

Paperclip classifies AfterShip's tools by risk level:

- **Read** — `aftership_list_couriers`, `aftership_list_trackings`, and `aftership_get_tracking`.
- **Write** — `aftership_create_tracking` and `aftership_update_tracking`.
- **Destructive** — `aftership_delete_tracking`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using AfterShip, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/aftership/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [AfterShip documentation](https://www.aftership.com/docs/tracking/quickstart/api-quick-start)
