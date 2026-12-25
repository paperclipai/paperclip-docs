---
paperclip_version: v2026.1221.0
seo_title: Hightouch Connector
seo_description: Reverse ETL. Agents read syncs, sync runs, models, destinations, and sources, and trigger sync runs. Set up access and per-action permissions in Paperclip.
---

# Hightouch

Reverse ETL. Agents read syncs, sync runs, models, destinations, and sources, and trigger sync runs.

## Before you connect

- A Hightouch account with access to the resources you want agents to use.
- For key-based setup, **Hightouch Workspace API key** from [Hightouch](https://app.hightouch.com/settings/api-keys).

## Connect Hightouch

1. Open **Plugins**, select **Hightouch**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Hightouch Workspace API key** and select **Connect**.

Open Hightouch Settings -> API keys (https://app.hightouch.com/settings/api-keys), create a Workspace API key, and paste it here. Paperclip stores the key in its encrypted vault and sends it as a Bearer token.

Paperclip connects to `https://api.hightouch.com/api/v1`.

## What agents can do

Paperclip classifies Hightouch's tools by risk level:

- **Read** — `hightouch_get_sync`, `hightouch_list_destinations`, `hightouch_list_models`, `hightouch_list_sources`, `hightouch_list_sync_runs`, and `hightouch_list_syncs`.
- **Write** — `hightouch_trigger_sync`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Hightouch, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/hightouch/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Hightouch documentation](https://hightouch.com/docs/api-reference)
