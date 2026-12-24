---
paperclip_version: v2026.1221.0
seo_title: Novu Connector
seo_description: Subscribers, workflows, topics, and notification activity. Agents create subscribers and trigger workflows. Manage agent access and permissions in Paperclip.
---

# Novu

Subscribers, workflows, topics, and notification activity. Agents create subscribers and trigger workflows.

> **Warning:** Triggering a workflow can send real emails, SMS, push, or in-app notifications to recipients. Use a Development environment key for testing and narrow write permissions on Permissions for production.

## Before you connect

- A Novu account with access to the resources you want agents to use.
- For key-based setup, **Novu API key** from [Novu](https://dashboard.novu.co/).

## Connect Novu

1. Open **Plugins**, select **Novu**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Novu API key** and select **Connect**.

Enter your Novu environment API key. Paperclip verifies access with GET /v1/subscribers?page=0&limit=1 and defaults all 7 tools (5 read, 2 write) to Allowed; narrow write permissions anytime on Permissions.

Paperclip connects to `https://api.novu.co/v1`.

## What agents can do

Paperclip classifies Novu's tools by risk level:

- **Read** — `novu_list_subscribers`, `novu_get_subscriber`, `novu_list_workflows`, `novu_list_topics`, and `novu_list_notifications`.
- **Write** — `novu_create_subscriber` and `novu_trigger_event`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Novu, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/novu/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Novu documentation](https://docs.novu.co/api-reference/overview)
