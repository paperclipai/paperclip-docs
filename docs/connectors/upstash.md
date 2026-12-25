---
paperclip_version: v2026.1221.0
seo_title: Upstash Connector
seo_description: Redis databases, Vector indexes, Search databases, QStash, Workflows, Boxes, and Blob storage. Set up access and per-action permissions in Paperclip.
---

# Upstash

Redis databases, Vector indexes, Search databases, QStash, Workflows, Boxes, and Blob storage.

> **Warning:** An Upstash account (Free or paid). Write tools can create or delete databases and indexes, run mutating Redis or Box commands, rotate credentials, and change billing plans.

## Before you connect

- A Upstash account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Upstash

1. Open **Plugins**, select **Upstash**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Upstash.

Sign in to Upstash and approve access. Agents can list and manage your serverless Redis databases, Vector indexes, Search databases, QStash queues and schedules, Workflows, Boxes, and Blob storage in your authorized Upstash account.

Paperclip connects to `https://mcp.upstash.com/mcp`.

## What agents can do

Paperclip classifies Upstash's tools by risk level:

- **Read** — 28 actions, including `blob_download_url`, `box_account`, `box_logs`, `box_metrics`, `console_redis_keys`, `console_redis_value`, `dlq_list`, `index_fetch`, `index_get`, `index_get_stats`, and 18 more.
- **Write** — `blob_upload_url`, `box_browser`, `index_create`, `qstash_publish_message`, `redis_create_backup`, `redis_create_branch`, `redis_create_database`, `redis_set_daily_backup`, and `submit_feedback_to_upstash_team`.
- **Destructive** — 41 actions, including `blob_bucket`, `blob_object`, `box_apikey`, `box_config`, `box_env`, `box_exec`, `box_git`, `box_manage`, `box_preview`, `box_runs`, and 31 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Upstash, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/upstash/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Upstash documentation](https://upstash.com/docs/redis/overall/mcp)
