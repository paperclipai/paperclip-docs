---
paperclip_version: v2026.1221.0
seo_title: Refiner Connector
seo_description: In-product surveys, responses, contacts, segments, and team stats. Agents identify users and track events. Manage agent access and permissions in Paperclip.
---

# Refiner

In-product surveys, responses, contacts, segments, and team stats. Agents identify users and track events.

## Before you connect

- A Refiner account with access to the resources you want agents to use.
- For key-based setup, **Refiner API key** from [Refiner](https://app.refiner.io/settings/api-keys).

## Connect Refiner

1. Open **Plugins**, select **Refiner**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Refiner API key** and select **Connect**.

Create or copy a Refiner API key in Refiner under Settings → Integrations → API Keys (https://app.refiner.io/settings/api-keys) and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://api.refiner.io/v1`.

## What agents can do

Paperclip classifies Refiner's tools by risk level:

- **Read** — `refiner_get_project`, `refiner_get_team_stats`, `refiner_list_forms`, `refiner_list_responses`, `refiner_list_contacts`, and `refiner_list_segments`.
- **Write** — `refiner_identify_user` and `refiner_track_event`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Refiner, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/refiner/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Refiner documentation](https://refiner.io/docs/api/)
