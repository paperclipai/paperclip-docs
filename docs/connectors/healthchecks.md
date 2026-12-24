---
paperclip_version: v2026.1221.0
seo_title: Healthchecks.io Connector
seo_description: Checks for cron jobs and background tasks, with pings, status flips, badges, and notification channels. Agents create, pause, and resume checks.
---

# Healthchecks.io

Checks for cron jobs and background tasks, with pings, status flips, badges, and notification channels. Agents create, pause, and resume checks.

## Before you connect

- A Healthchecks.io account with access to the resources you want agents to use.
- For key-based setup, **Healthchecks.io API key** from [Healthchecks.io](https://healthchecks.io/projects/).

## Connect Healthchecks.io

1. Open **Plugins**, select **Healthchecks.io**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Healthchecks.io API key** and select **Connect**.

Create or copy a project API key in [Healthchecks.io Project Settings -> API Access](https://healthchecks.io/docs/api/) (Read-Only for monitoring, or Read & Write to also create, pause, and resume checks). Paperclip stores the key in its encrypted vault and authenticates against `https://healthchecks.io/api/v3`.

Paperclip connects to `https://healthchecks.io/api/v3`.

## What agents can do

Paperclip classifies Healthchecks.io's tools by risk level:

- **Read** — `healthchecks_get_check`, `healthchecks_list_badges`, `healthchecks_list_channels`, `healthchecks_list_check_flips`, `healthchecks_list_check_pings`, and `healthchecks_list_checks`.
- **Write** — `healthchecks_create_check`, `healthchecks_pause_check`, and `healthchecks_resume_check`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Healthchecks.io, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/healthchecks/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Healthchecks.io documentation](https://healthchecks.io/docs/api/)
