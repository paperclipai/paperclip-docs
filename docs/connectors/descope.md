---
paperclip_version: v2026.1221.0
seo_title: Descope Connector
seo_description: Users, tenants, roles, and permissions. Agents create users and tenants. Connect with an API key and set per-action permissions in Paperclip.
---

# Descope

Users, tenants, roles, and permissions. Agents create users and tenants.

## Before you connect

- A Descope account with access to the resources you want agents to use.
- For key-based setup, **Descope Management Key** from [Descope](https://app.descope.com/settings/company/managementkeys).
- Account or instance details when prompted: **Descope Project ID**.

## Connect Descope

1. Open **Plugins**, select **Descope**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Descope Project ID** and paste your credential into **Descope Management Key**, then select **Connect**.

In the Descope Console, copy your Project ID from Project Settings and create a Management Key under Company → Management Keys. Paperclip stores the Management Key in its encrypted vault and authenticates requests against `https://api.descope.com/v1/mgmt`.

Paperclip connects to `https://api.descope.com/v1/mgmt`.

## What agents can do

Paperclip classifies Descope's tools by risk level:

- **Read** — `descope_search_users`, `descope_get_user`, `descope_list_tenants`, `descope_list_roles`, and `descope_list_permissions`.
- **Write** — `descope_create_user` and `descope_create_tenant`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Descope, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/descope/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Descope documentation](https://docs.descope.com/api/management)
