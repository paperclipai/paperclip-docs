---
paperclip_version: v2026.1221.0
seo_title: Loops Connector
seo_description: Mailing lists, contacts, contact properties, and transactional emails. Agents create and update contacts and send events.
---

# Loops

Mailing lists, contacts, contact properties, and transactional emails. Agents create and update contacts and send events.

## Before you connect

- A Loops account with access to the resources you want agents to use.
- For key-based setup, **Loops API Key** from [Loops](https://app.loops.so/settings?page=api).

## Connect Loops

1. Open **Plugins**, select **Loops**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Loops API Key** and select **Connect**.

Create an API key in [Loops Settings → API](https://app.loops.so/settings?page=api) and paste it below. Paperclip stores the key in the encrypted vault and sends it as an `Authorization: Bearer` header to `https://app.loops.so/api/v1`.

Paperclip connects to `https://app.loops.so/api/v1`.

## What agents can do

Paperclip classifies Loops's tools by risk level:

- **Read** — `loops_test_api_key`, `loops_list_mailing_lists`, `loops_list_contact_properties`, `loops_list_transactional_emails`, and `loops_find_contact`.
- **Write** — `loops_create_contact`, `loops_update_contact`, and `loops_send_event`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Loops, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/loops/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Loops documentation](https://loops.so/docs/api-reference/intro)
