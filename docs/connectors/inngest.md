---
paperclip_version: v2026.1221.0
seo_title: Inngest Connector
seo_description: Events, function runs, and bulk cancellations. Agents cancel runs and create and delete cancellations. Set up access and per-action permissions in Paperclip.
---

# Inngest

Events, function runs, and bulk cancellations. Agents cancel runs and create and delete cancellations.

## Before you connect

- A Inngest account with access to the resources you want agents to use.
- For key-based setup, **Inngest Signing Key** from [Inngest](https://app.inngest.com/env/production/manage/signing-key).

## Connect Inngest

1. Open **Plugins**, select **Inngest**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Inngest Signing Key** and select **Connect**.

Open Inngest Cloud -> Manage -> Signing Key for the target environment, copy the Signing Key, and paste it below. Paperclip stores the key in its encrypted vault and authenticates requests with `Authorization: Bearer <signing_key>`.

Paperclip connects to `https://api.inngest.com/v1`.

## What agents can do

Paperclip provides 8 Inngest actions:

- **Read** — `inngest_list_events`, `inngest_get_event`, `inngest_list_event_runs`, `inngest_get_run`, and `inngest_list_cancellations`.
- **Destructive** — `inngest_create_cancellation`, `inngest_cancel_run`, and `inngest_delete_cancellation`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Inngest, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/inngest/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Inngest documentation](https://api-docs.inngest.com/docs/inngest-api)
