---
paperclip_version: v2026.1221.0
seo_title: Rollbar Connector
seo_description: Error items, occurrences, deploys, and environments. Agents update items. Connect with an API key and set per-action permissions in Paperclip.
---

# Rollbar

Error items, occurrences, deploys, and environments. Agents update items.

## Before you connect

- A Rollbar account with access to the resources you want agents to use.
- For key-based setup, **Rollbar Project Access Token** from [Rollbar](https://app.rollbar.com/).

## Connect Rollbar

1. Open **Plugins**, select **Rollbar**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Rollbar Project Access Token** and select **Connect**.

Open Rollbar Project Settings -> Project Access Tokens, copy a token with `read` (and `write` if agents should resolve or update items), and paste it below. Paperclip stores the token in its encrypted vault and authenticates requests with `X-Rollbar-Access-Token`.

Paperclip connects to `https://api.rollbar.com/api/1`.

## What agents can do

Paperclip provides 7 Rollbar actions:

- **Read** — `rollbar_list_items`, `rollbar_get_item`, `rollbar_list_item_instances`, `rollbar_get_instance`, `rollbar_list_deploys`, and `rollbar_list_environments`.
- **Write** — `rollbar_update_item`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Rollbar, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/rollbar/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Rollbar documentation](https://docs.rollbar.com/reference/introduction)
