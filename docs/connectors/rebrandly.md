---
paperclip_version: v2026.1221.0
seo_title: Rebrandly Connector
seo_description: Branded short links, domains, and workspaces. Agents create and update links. Connect with an API key and set per-action permissions in Paperclip.
---

# Rebrandly

Branded short links, domains, and workspaces. Agents create and update links.

## Before you connect

- A Rebrandly account with access to the resources you want agents to use.
- For key-based setup, **Rebrandly API key** from [Rebrandly](https://app.rebrandly.com/account/api-keys).

## Connect Rebrandly

1. Open **Plugins**, select **Rebrandly**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Rebrandly API key** and select **Connect**.

Create an API key in Rebrandly Account -> API Keys. Paperclip stores the key in its encrypted vault and sends it in the apikey header to https://api.rebrandly.com/v1.

Paperclip connects to `https://api.rebrandly.com/v1`.

## What agents can do

Paperclip classifies Rebrandly's tools by risk level:

- **Read** — `rebrandly_get_account`, `rebrandly_list_links`, `rebrandly_get_link`, `rebrandly_count_links`, `rebrandly_list_domains`, and `rebrandly_list_workspaces`.
- **Write** — `rebrandly_create_link` and `rebrandly_update_link`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Rebrandly, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/rebrandly/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Rebrandly documentation](https://developers.rebrandly.com/docs)
