---
paperclip_version: v2026.1221.0
seo_title: Clerk Connector
seo_description: Instances, domains, users, organizations, and invitations. Agents create invitations. Connect with an API key and set per-action permissions in Paperclip.
---

# Clerk

Instances, domains, users, organizations, and invitations. Agents create invitations.

## Before you connect

- A Clerk account with access to the resources you want agents to use.
- For key-based setup, **Clerk Secret Key** from [Clerk](https://dashboard.clerk.com/).

## Connect Clerk

1. Open **Plugins**, select **Clerk**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Clerk Secret Key** and select **Connect**.

Open your Clerk Dashboard, navigate to Configure -> API Keys, and copy your Backend Secret Key (`sk_test_...` for development or `sk_live_...` for production). Paperclip stores the key in its encrypted vault and authenticates requests with `Authorization: Bearer <secret_key>`.

Paperclip connects to `https://api.clerk.com/v1`.

## What agents can do

Paperclip provides 8 Clerk actions:

- **Read** — `clerk_get_instance`, `clerk_list_domains`, `clerk_count_users`, `clerk_list_users`, `clerk_get_user`, `clerk_list_invitations`, and `clerk_list_organizations`.
- **Write** — `clerk_create_invitation`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Clerk, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/clerk/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Clerk documentation](https://clerk.com/docs/reference/backend-api)
