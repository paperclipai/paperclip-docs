---
paperclip_version: v2026.1221.0
seo_title: Replicate Connector
seo_description: Find AI models, inspect hardware and collections, and run, monitor, or cancel predictions. Set up access and per-action permissions in Paperclip.
---

# Replicate

Find AI models, inspect hardware and collections, and run, monitor, or cancel predictions.

> **Warning:** Running model predictions (`replicate_create_prediction`) may incur usage charges on your Replicate account.

## Before you connect

- A Replicate account with access to the resources you want agents to use.
- For key-based setup, **Replicate API token** from [Replicate](https://replicate.com/account/api-tokens).

## Connect Replicate

1. Open **Plugins**, select **Replicate**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Replicate API token** and select **Connect**.

Open Replicate API tokens (https://replicate.com/account/api-tokens), create an API token, and paste it here. Paperclip stores the token in its encrypted vault and sends it as `Authorization: Bearer <token>`.

Paperclip connects to `https://api.replicate.com/v1`.

## What agents can do

Paperclip provides 9 Replicate actions:

- **Read** — `replicate_get_account`, `replicate_list_models`, `replicate_get_model`, `replicate_list_collections`, `replicate_list_hardware`, `replicate_list_predictions`, and `replicate_get_prediction`.
- **Write** — `replicate_create_prediction` and `replicate_cancel_prediction`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Replicate, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/replicate/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Replicate documentation](https://replicate.com/docs/reference/http)
