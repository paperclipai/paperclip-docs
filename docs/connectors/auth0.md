---
paperclip_version: v2026.1221.0
seo_title: Auth0 Connector
seo_description: Users, tenant logs, applications, and roles. Agents update users and create roles. Connect with an API key and set per-action permissions in Paperclip.
---

# Auth0

Users, tenant logs, applications, and roles. Agents update users and create roles.

## Before you connect

- A Auth0 account with access to the resources you want agents to use.
- For key-based setup, **Auth0 M2M Management URL** from [Auth0](https://manage.auth0.com/).

## Connect Auth0

1. Open **Plugins**, select **Auth0**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Auth0 M2M Management URL** and select **Connect**.

In the Auth0 Dashboard (https://manage.auth0.com/), create or open a Machine-to-Machine application authorized for the Auth0 Management API, then format its credentials as `https://<client_id>:<client_secret>@<tenant>.auth0.com`. Paperclip stores this URL in its encrypted vault and exchanges short-lived Management API tokens via `client_credentials`.

Paperclip connects to `https://auth0.com/api/v2`.

## What agents can do

Paperclip classifies Auth0's tools by risk level:

- **Read** — `auth0_list_users`, `auth0_get_user`, `auth0_list_roles`, `auth0_list_clients`, and `auth0_list_logs`.
- **Write** — `auth0_update_user` and `auth0_create_role`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Auth0, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/auth0/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Auth0 documentation](https://auth0.com/docs/api/management/v2)
