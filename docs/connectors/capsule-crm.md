---
paperclip_version: v2026.1221.0
seo_title: Capsule CRM Connector
seo_description: CRM contacts, organisations, opportunities, tasks, and projects. Agents search and read them, and create contacts, organisations, and tasks.
---

# Capsule CRM

CRM contacts, organisations, opportunities, tasks, and projects. Agents search and read them, and create contacts, organisations, and tasks.

## Before you connect

- A Capsule CRM account with access to the resources you want agents to use.
- For key-based setup, **Capsule CRM Personal Access Token** from [Capsule CRM](https://developer.capsulecrm.com/v2/overview/authentication).

## Connect Capsule CRM

1. Open **Plugins**, select **Capsule CRM**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Capsule CRM Personal Access Token** and select **Connect**.

Open Capsule CRM My Preferences -> API Authentication Tokens, generate a Personal Access Token, and paste it below. Paperclip stores the token in its encrypted vault and authenticates requests with `Authorization: Bearer <token>`.

Paperclip connects to `https://api.capsulecrm.com/api/v2`.

## What agents can do

Paperclip provides 9 Capsule CRM actions:

- **Read** — `capsule_crm_get_current_user`, `capsule_crm_list_parties`, `capsule_crm_search_parties`, `capsule_crm_get_party`, `capsule_crm_list_opportunities`, `capsule_crm_list_tasks`, and `capsule_crm_list_projects`.
- **Write** — `capsule_crm_create_party` and `capsule_crm_create_task`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Capsule CRM, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/capsule-crm/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Capsule CRM documentation](https://developer.capsulecrm.com/v2/overview/getting-started)
