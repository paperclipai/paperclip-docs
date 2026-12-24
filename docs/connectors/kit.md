---
paperclip_version: v2026.1221.0
seo_title: Kit Connector
seo_description: Kit (ConvertKit) subscribers, tags, forms, sequences, and broadcasts. Agents add and tag subscribers. Set up access and per-action permissions in Paperclip.
---

# Kit

Kit (ConvertKit) subscribers, tags, forms, sequences, and broadcasts. Agents add and tag subscribers.

## Before you connect

- A Kit account with access to the resources you want agents to use.
- For key-based setup, **Kit V4 API key** from [Kit](https://app.kit.com/account_settings/developer_settings).

## Connect Kit

1. Open **Plugins**, select **Kit**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Kit V4 API key** and select **Connect**.

Open Kit Settings -> Developer (https://app.kit.com/account_settings/developer_settings), create a V4 API key, and paste it here. Paperclip stores the key in its encrypted vault and sends it in the `X-Kit-Api-Key` header.

Paperclip connects to `https://api.kit.com/v4`.

## What agents can do

Paperclip provides 10 Kit actions:

- **Read** — `kit_get_account`, `kit_list_subscribers`, `kit_get_subscriber`, `kit_list_tags`, `kit_list_forms`, `kit_list_sequences`, and `kit_list_broadcasts`.
- **Write** — `kit_upsert_subscriber`, `kit_create_tag`, and `kit_tag_subscriber`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Kit, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/kit/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Kit documentation](https://developers.kit.com/v4)
