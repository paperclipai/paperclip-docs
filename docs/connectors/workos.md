---
paperclip_version: v2026.1221.0
seo_title: WorkOS Connector
seo_description: Organizations, AuthKit users, SSO connections, and directories. Agents create and update organizations and send invitations.
---

# WorkOS

Organizations, AuthKit users, SSO connections, and directories. Agents create and update organizations and send invitations.

## Before you connect

- A WorkOS account with access to the resources you want agents to use.
- For key-based setup, **WorkOS API key** from [WorkOS](https://dashboard.workos.com/).

## Connect WorkOS

1. Open **Plugins**, select **WorkOS**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **WorkOS API key** and select **Connect**.

Paste your WorkOS environment API key below. Paperclip validates the key against `https://api.workos.com/organizations?limit=1` and scopes all requests to that environment.

Paperclip connects to `https://api.workos.com`.

## What agents can do

Paperclip provides 9 WorkOS actions:

- **Read** — `workos_list_organizations`, `workos_get_organization`, `workos_list_users`, `workos_get_user`, `workos_list_connections`, and `workos_list_directories`.
- **Write** — `workos_create_organization`, `workos_update_organization`, and `workos_send_invitation`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using WorkOS, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/workos/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [WorkOS documentation](https://workos.com/docs/reference)
