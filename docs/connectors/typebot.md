---
paperclip_version: v2026.1221.0
seo_title: Typebot Connector
seo_description: Chatbot workspaces, typebots, results, and analytics. Agents create and publish typebots. Connect with an API key and set per-action permissions in Paperclip.
---

# Typebot

Chatbot workspaces, typebots, results, and analytics. Agents create and publish typebots.

## Before you connect

- A Typebot account with access to the resources you want agents to use.
- For key-based setup, **Your Typebot API token** from [Typebot](https://app.typebot.com).

## Connect Typebot

1. Open **Plugins**, select **Typebot**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Your Typebot API token** and select **Connect**.

Create an API token in Typebot under Settings & Members → My account → API tokens. Paperclip stores the token in the encrypted vault and attaches it via Authorization: Bearer.

Paperclip connects to `https://app.typebot.com/api/v1`.

## What agents can do

Paperclip classifies Typebot's tools by risk level:

- **Read** — `typebot_list_workspaces`, `typebot_get_workspace`, `typebot_list_typebots`, `typebot_get_typebot`, `typebot_list_results`, and `typebot_get_analytics_stats`.
- **Write** — `typebot_create_typebot` and `typebot_publish_typebot`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Typebot, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/typebot/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Typebot documentation](https://docs.typebot.io/api-reference/authentication)
