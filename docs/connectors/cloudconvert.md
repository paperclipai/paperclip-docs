---
paperclip_version: v2026.1221.0
seo_title: CloudConvert Connector
seo_description: File conversion. Agents read jobs, tasks, and supported formats, run conversion jobs, and cancel tasks. Set up access and per-action permissions in Paperclip.
---

# CloudConvert

File conversion. Agents read jobs, tasks, and supported formats, run conversion jobs, and cancel tasks.

## Before you connect

- A CloudConvert account with access to the resources you want agents to use.
- For key-based setup, **CloudConvert API Key** from [CloudConvert](https://cloudconvert.com/dashboard/api/v2/keys).

## Connect CloudConvert

1. Open **Plugins**, select **CloudConvert**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **CloudConvert API Key** and select **Connect**.

Generate an API key at [cloudconvert.com/dashboard/api/v2/keys](https://cloudconvert.com/dashboard/api/v2/keys) with `user.read`, `task.read`, and `task.write` scopes and paste it below. Paperclip stores the key in the encrypted vault and sends it as an `Authorization: Bearer` header to `https://api.cloudconvert.com/v2`.

Paperclip connects to `https://api.cloudconvert.com/v2`.

## What agents can do

Paperclip classifies CloudConvert's tools by risk level:

- **Read** — `cloudconvert_get_current_user`, `cloudconvert_list_jobs`, `cloudconvert_get_job`, `cloudconvert_list_tasks`, `cloudconvert_get_task`, and `cloudconvert_list_convert_formats`.
- **Write** — `cloudconvert_create_job` and `cloudconvert_cancel_task`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using CloudConvert, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/cloudconvert/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [CloudConvert documentation](https://cloudconvert.com/api/v2)
