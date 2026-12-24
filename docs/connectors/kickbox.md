---
paperclip_version: v2026.1221.0
seo_title: Kickbox Connector
seo_description: Email verification. Agents verify addresses, check batch verification jobs, and check whether a domain is disposable.
---

# Kickbox

Email verification. Agents verify addresses, check batch verification jobs, and check whether a domain is disposable.

## Before you connect

- A Kickbox account with access to the resources you want agents to use.
- For key-based setup, **API key** from [Kickbox](https://app.kickbox.com/verify/api).

## Connect Kickbox

1. Open **Plugins**, select **Kickbox**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API key** and select **Connect**.

Verify email deliverability, check batch verification status, and detect disposable email domains via Kickbox's read-only REST API.

Paperclip connects to `https://api.kickbox.com`.

## What agents can do

Paperclip classifies Kickbox's tools by risk level:

- **Read** — `kickbox_verify_email`, `kickbox_check_batch_status`, and `kickbox_check_disposable_domain`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Kickbox, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/kickbox/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Kickbox documentation](https://docs.kickbox.com/docs/using-the-api)
