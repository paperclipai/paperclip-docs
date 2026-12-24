---
paperclip_version: v2026.1221.0
seo_title: Mailboxlayer Connector
seo_description: Email verification: syntax, MX records, SMTP deliverability, disposable domains, and quality scores, for one address or a batch.
---

# Mailboxlayer

Email verification: syntax, MX records, SMTP deliverability, disposable domains, and quality scores, for one address or a batch.

## Before you connect

- A Mailboxlayer account with access to the resources you want agents to use.
- For key-based setup, **Mailboxlayer API access key** from [Mailboxlayer](https://mailboxlayer.com/dashboard).

## Connect Mailboxlayer

1. Open **Plugins**, select **Mailboxlayer**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Mailboxlayer API access key** and select **Connect**.

Sign in to your Mailboxlayer dashboard (https://mailboxlayer.com/dashboard), copy your API Access Key, and paste it below. Paperclip stores the key in its encrypted vault and uses it for read-only email verification.

Paperclip connects to `https://apilayer.net/api`.

## What agents can do

Paperclip classifies Mailboxlayer's tools by risk level:

- **Read** — `mailboxlayer_verify_email`, `mailboxlayer_check_syntax_and_mx`, and `mailboxlayer_verify_emails_batch`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Mailboxlayer, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/mailboxlayer/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Mailboxlayer documentation](https://mailboxlayer.com/documentation)
