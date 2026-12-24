---
paperclip_version: v2026.1221.0
seo_title: Oh Dear Connector
seo_description: Website monitors: uptime, downtime, SSL certificates, broken links, and status pages. Agents request check runs and snooze checks.
---

# Oh Dear

Website monitors: uptime, downtime, SSL certificates, broken links, and status pages. Agents request check runs and snooze checks.

## Before you connect

- A Oh Dear account with access to the resources you want agents to use.
- For key-based setup, **Oh Dear API Token** from [Oh Dear](https://ohdear.app/user/api-tokens).

## Connect Oh Dear

1. Open **Plugins**, select **Oh Dear**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Oh Dear API Token** and select **Connect**.

Create an API token in [Oh Dear API Tokens](https://ohdear.app/user/api-tokens) and paste it below. Paperclip stores it in your encrypted vault and authenticates requests with Bearer auth.

Paperclip connects to `https://ohdear.app/api`.

## What agents can do

Paperclip classifies Oh Dear's tools by risk level:

- **Read** — `oh_dear_list_monitors`, `oh_dear_get_monitor`, `oh_dear_get_uptime`, `oh_dear_get_downtime`, `oh_dear_list_broken_links`, `oh_dear_get_certificate_health`, and `oh_dear_list_status_pages`.
- **Write** — `oh_dear_request_check_run` and `oh_dear_snooze_check`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Oh Dear, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/oh-dear/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Oh Dear documentation](https://ohdear.app/docs/integrations/the-oh-dear-api)
