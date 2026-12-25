---
paperclip_version: v2026.1221.0
seo_title: Brevo Connector
seo_description: Email marketing and CRM: contacts, lists, campaigns, transactional templates, and deals. Set up access and per-action permissions in Paperclip.
---

# Brevo

Email marketing and CRM: contacts, lists, campaigns, transactional templates, and deals.

> **Warning:** Brevo's hosted MCP server exposes read and write actions across contacts, campaigns, templates, and CRM deals; review Paperclip action policies before enabling outbound sends. External contact data and campaign replies should be treated as untrusted content.

## Before you connect

- A Brevo account with access to the resources you want agents to use.
- For key-based setup, **Brevo MCP key** from [Brevo](https://app.brevo.com/settings/keys/api).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Brevo

Brevo supports 2 connection methods. The setup screen opens on **Sign in with Brevo** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Brevo**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Sign in with Brevo** — Use browser sign-in for Brevo's official hosted MCP server. Connects to `https://mcp.brevo.com/v1/brevo/mcp`.
- **Use a Brevo MCP key** — Connect with a Brevo MCP key from Account -> SMTP & API -> API Keys when browser sign-in is not suitable. Connects to `https://mcp.brevo.com/v1/brevo/mcp`.

## What agents can do

Paperclip classifies Brevo's tools by risk level:

- **Read** — 139 actions, including `accounts_get_account`, `accounts_get_account_activity`, `accounts_get_corporate_invited_users_list`, `accounts_get_corporate_ip`, `accounts_get_corporate_master_account`, `accounts_get_corporate_sub_account`, `accounts_get_corporate_sub_account_by_id`, `accounts_get_corporate_user_permission`, `agent_insight_invoke_agent`, `attributes_get_attributes`, and 129 more.
- **Write** — 138 actions, including `accounts_invite_admin_user`, `accounts_post_corporate_sso_token`, `accounts_post_corporate_sub_account`, `accounts_post_corporate_sub_account_ip_associate`, `accounts_post_corporate_sub_account_key`, `accounts_post_corporate_sub_account_sso_token`, `accounts_put_corporate_sub_account_applications_toggle`, `accounts_put_corporate_sub_account_ip_dissociate`, `accounts_put_corporate_sub_account_plan`, `accounts_put_corporate_sub_accounts_plan`, and 128 more.
- **Destructive** — 47 actions, including `accounts_delete_corporate_sub_account_by_id`, `accounts_delete_corporate_user_revoke_by_email`, `attributes_delete_attribute`, `attributes_delete_crm_attributes_by_id`, `attributes_delete_multi_attribute_options`, `automation_update_workflow`, `automation_update_workflow_status`, `billing_update_address`, `branding_update_brand`, `branding_update_brand_website`, and 37 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Brevo, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/brevo/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Brevo documentation](https://developers.brevo.com/)
