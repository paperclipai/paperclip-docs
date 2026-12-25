---
paperclip_version: v2026.1221.0
seo_title: Copper Connector
seo_description: CRM for Google Workspace teams. Agents search companies, people, opportunities, and tasks, and create companies and tasks.
---

# Copper

CRM for Google Workspace teams. Agents search companies, people, opportunities, and tasks, and create companies and tasks.

## Before you connect

- A Copper account with access to the resources you want agents to use.
- For key-based setup, **Copper credentials (user_email:api_key)** from [Copper](https://app.copper.com/settings/api_keys).

## Connect Copper

1. Open **Plugins**, select **Copper**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Copper credentials (user_email:api_key)** and select **Connect**.

Create an API key in Copper Settings -> Integrations -> API Keys (https://app.copper.com/settings/api_keys) and paste it here as `user_email:api_key` using the email address of the Copper user who generated the key. Paperclip stores the credential in its encrypted vault and sends `X-PW-AccessToken`, `X-PW-Application: developer_api`, and `X-PW-UserEmail`.

Paperclip connects to `https://api.copper.com/developer_api/v1`.

## What agents can do

Paperclip classifies Copper's tools by risk level:

- **Read** — `copper_get_account`, `copper_search_companies`, `copper_get_company`, `copper_search_people`, `copper_get_person`, `copper_search_opportunities`, and `copper_search_tasks`.
- **Write** — `copper_create_task` and `copper_create_company`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Copper, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/copper/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Copper documentation](https://developer.copper.com/)
