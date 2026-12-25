---
paperclip_version: v2026.1221.0
seo_title: Mintlify Connector
seo_description: Documentation sites: pages, navigation, configuration, analytics, and members. Agents edit pages and publish. Control every action on the Permissions tab.
---

# Mintlify

Documentation sites: pages, navigation, configuration, analytics, and members. Agents edit pages and publish.

> **Warning:** A Mintlify account (Free or paid). Write and deployment tools can edit documentation, navigation, configuration, and publish changes in your Mintlify organization.

## Before you connect

- A Mintlify account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Mintlify

1. Open **Plugins**, select **Mintlify**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Mintlify.

Sign in to Mintlify and approve access. Agents can inspect and manage documentation pages, navigation, configuration, deployments, analytics, and workspace members in your authorized Mintlify organization.

Paperclip connects to `https://mcp.mintlify.com/mcp`.

## What agents can do

Paperclip classifies Mintlify's tools by risk level:

- **Read** — 19 actions, including `deployment_status`, `diff`, `get_analytics_report`, `get_analytics_schema`, `get_deployment_settings`, `get_workflows`, `list_branches`, `list_deployments`, `list_nodes`, `list_repos_and_prs`, and 9 more.
- **Write** — 11 actions, including `add_comment`, `create_branch`, `join_page`, `leave_page`, `move_node`, `reply_to_comment`, `resolve_comment`, `submit_mcp_feedback`, `suggest_edit`, `update_node`, and 1 more.
- **Destructive** — 15 actions, including `create_node`, `delete_node`, `discard`, `edit_page`, `finalize_file_upload`, `manage_access_auth`, `manage_custom_domain`, `manage_git_source`, `manage_members_sharing`, `manage_workflow`, and 5 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Mintlify, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/mintlify/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Mintlify documentation](https://mintlify.com/docs)
