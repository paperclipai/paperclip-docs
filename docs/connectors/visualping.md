---
paperclip_version: v2026.1221.0
seo_title: Visualping Connector
seo_description: Web page change monitoring. Agents read jobs and reports, and create, update, and run jobs. Set up access and per-action permissions in Paperclip.
---

# Visualping

Web page change monitoring. Agents read jobs and reports, and create, update, and run jobs.

## Before you connect

- A Visualping account with access to the resources you want agents to use.
- For key-based setup, **Visualping API key** from [Visualping](https://visualping.io/account/api-keys).

## Connect Visualping

1. Open **Plugins**, select **Visualping**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Visualping API key** and select **Connect**.

Create a Bearer API key in Visualping Settings -> API Keys. Paperclip invokes only reviewed monitor read/create/update/launch endpoints; destructive monitor deletion is excluded in v1.

Paperclip connects to `https://job.api.visualping.io/v2`.

## What agents can do

Paperclip classifies Visualping's tools by risk level:

- **Read** — `visualping_list_jobs`, `visualping_get_job`, and `visualping_get_report_page`.
- **Write** — `visualping_create_job`, `visualping_update_job`, and `visualping_launch_job`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Visualping, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/visualping/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Visualping documentation](https://visualping.io/api/)
