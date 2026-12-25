---
paperclip_version: v2026.1221.0
seo_title: Abstract API Connector
seo_description: Email reputation. Agents check an address's deliverability, sender, domain, and risk. Connect with an API key and set per-action permissions in Paperclip.
---

# Abstract API

Email reputation. Agents check an address's deliverability, sender, domain, and risk.

## Before you connect

- A Abstract API account with access to the resources you want agents to use.
- For key-based setup, **Abstract API Email Reputation key** from [Abstract API](https://app.abstractapi.com/dashboard).

## Connect Abstract API

1. Open **Plugins**, select **Abstract API**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Abstract API Email Reputation key** and select **Connect**.

Open your Abstract API dashboard, select the Email Reputation (Email Intelligence) API, and copy its API key. Paperclip stores the key in its encrypted vault and issues read-only requests against `https://emailreputation.abstractapi.com/v1`.

Paperclip connects to `https://emailreputation.abstractapi.com/v1`.

## What agents can do

Paperclip classifies Abstract API's tools by risk level:

- **Read** — `abstractapi_email_report`, `abstractapi_deliverability`, `abstractapi_email_domain`, `abstractapi_email_risk`, and `abstractapi_email_sender`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Abstract API, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/abstractapi/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Abstract API documentation](https://docs.abstractapi.com/email-reputation)
