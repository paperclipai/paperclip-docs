---
paperclip_version: v2026.1221.0
seo_title: cron-job.org Connector
seo_description: Scheduled HTTP cron jobs and their history. Agents create, update, and delete jobs. Connect with an API key and set per-action permissions in Paperclip.
---

# cron-job.org

Scheduled HTTP cron jobs and their history. Agents create, update, and delete jobs.

## Before you connect

- A cron-job.org account with access to the resources you want agents to use.
- For key-based setup, **Your cron-job.org API key** from [cron-job.org](https://console.cron-job.org/settings).

## Connect cron-job.org

1. Open **Plugins**, select **cron-job.org**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Your cron-job.org API key** and select **Connect**.

Create an API key in the cron-job.org console under Settings → API. Paperclip stores the key in the encrypted vault and attaches it via Authorization: Bearer.

Paperclip connects to `https://api.cron-job.org`.

## What agents can do

Paperclip classifies cron-job.org's tools by risk level:

- **Read** — `cron_job_org_list_jobs`, `cron_job_org_get_job`, and `cron_job_org_get_job_history`.
- **Write** — `cron_job_org_create_job` and `cron_job_org_update_job`.
- **Destructive** — `cron_job_org_delete_job`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using cron-job.org, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/cron-job-org/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [cron-job.org documentation](https://docs.cron-job.org/rest-api.html)
