---
paperclip_version: v2026.1221.0
seo_title: Trigger.dev Connector
seo_description: Trigger background tasks, inspect runs, replay or cancel them, and view schedules and queues. Set up access and per-action permissions in Paperclip.
---

# Trigger.dev

Trigger background tasks, inspect runs, replay or cancel them, and view schedules and queues.

## Before you connect

- A Trigger.dev account with access to the resources you want agents to use.
- For key-based setup, **Trigger.dev Secret API key** from [Trigger.dev](https://cloud.trigger.dev).

## Connect Trigger.dev

1. Open **Plugins**, select **Trigger.dev**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Trigger.dev Secret API key** and select **Connect**.

Open your Trigger.dev project dashboard → API Keys (https://cloud.trigger.dev), copy the Secret key for the target environment (`tr_dev_...` for development or `tr_prod_...` for production), and paste it here. Paperclip stores the key in its encrypted vault and sends it as `Authorization: Bearer <key>`.

Paperclip connects to `https://api.trigger.dev/api/v1`.

## What agents can do

Paperclip provides 9 Trigger.dev actions:

- **Read** — `trigger_dev_list_runs`, `trigger_dev_get_run`, `trigger_dev_list_schedules`, `trigger_dev_get_schedule`, `trigger_dev_list_queues`, and `trigger_dev_get_queue`.
- **Write** — `trigger_dev_cancel_run`, `trigger_dev_replay_run`, and `trigger_dev_trigger_task`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Trigger.dev, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/trigger-dev/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Trigger.dev documentation](https://trigger.dev/docs/management/overview)
