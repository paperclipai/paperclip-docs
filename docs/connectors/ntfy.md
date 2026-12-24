---
paperclip_version: v2026.1221.0
seo_title: ntfy Connector
seo_description: Push notifications over ntfy.sh topics. Agents publish messages and poll cached ones. Set up access and per-action permissions in Paperclip.
---

# ntfy

Push notifications over ntfy.sh topics. Agents publish messages and poll cached ones.

## Before you connect

- No ntfy account or API key is required. This connector reads from ntfy's public API.

## Connect ntfy

1. Open **Plugins**, select **ntfy**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

ntfy provides a free HTTP-based pub-sub push notification service at `https://ntfy.sh` with no account or API key required for public topics. Click Connect to let agents publish alerts and poll cached messages on your chosen topics.

Paperclip connects to `https://ntfy.sh`.

## What agents can do

Paperclip classifies ntfy's tools by risk level:

- **Read** — `ntfy_check_health` and `ntfy_poll_messages`.
- **Write** — `ntfy_publish_message`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from ntfy and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ntfy, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/ntfy/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ntfy documentation](https://docs.ntfy.sh/)
