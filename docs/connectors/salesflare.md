---
paperclip_version: v2026.1221.0
seo_title: Salesflare Connector
seo_description: CRM accounts, contacts, opportunities, tasks, and pipelines. Agents create accounts and tasks. Set up access and per-action permissions in Paperclip.
---

# Salesflare

CRM accounts, contacts, opportunities, tasks, and pipelines. Agents create accounts and tasks.

## Before you connect

- A Salesflare account with access to the resources you want agents to use.
- For key-based setup, **Salesflare API key** from [Salesflare](https://app.salesflare.com/settings/api-keys).

## Connect Salesflare

1. Open **Plugins**, select **Salesflare**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Salesflare API key** and select **Connect**.

In Salesflare (https://app.salesflare.com), open Settings -> API keys, create a new API key, and paste it below. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://api.salesflare.com`.

## What agents can do

Paperclip classifies Salesflare's tools by risk level:

- **Read** — `salesflare_list_accounts`, `salesflare_get_account`, `salesflare_list_contacts`, `salesflare_list_opportunities`, `salesflare_list_tasks`, and `salesflare_list_pipelines`.
- **Write** — `salesflare_create_account` and `salesflare_create_task`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Salesflare, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/salesflare/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Salesflare documentation](https://api.salesflare.com/docs)
