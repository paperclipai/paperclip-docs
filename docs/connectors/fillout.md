---
paperclip_version: v2026.1221.0
seo_title: Fillout Connector
seo_description: Fillout and Zite workspaces, tables, records, apps, and automations. Agents query records, run read-only SQL, build apps, and run automations.
---

# Fillout

Fillout and Zite workspaces, tables, records, apps, and automations. Agents query records, run read-only SQL, build apps, and run automations.

> **Warning:** A Fillout account (Free or paid). Write tools can create, update, and delete workspaces, tables, fields, records, apps, and automations.

## Before you connect

- A Fillout account with access to the resources you want agents to use.
- For key-based setup, **Fillout API key** from [Fillout](https://build.fillout.com/home/settings/developer).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Fillout

Fillout supports 2 connection methods. The setup screen opens on **Use an API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Fillout**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use an API key** — Connect immediately using a Fillout developer API key stored in Paperclip's encrypted vault. Connects to `https://mcp.fillout.com/mcp`.
- **Sign in with Fillout** — Use browser sign-in instead of an API key for Fillout's hosted MCP server. Connects to `https://mcp.fillout.com/mcp`.

## What agents can do

Paperclip classifies Fillout's tools by risk level:

- **Read** — 16 actions, including `check_app`, `execute_sql`, `get_database_schema`, `get_logs`, `get_record`, `get_security_findings`, `get_table_schema`, `get_workspace`, `grep`, `list_files`, and 6 more.
- **Write** — 17 actions, including `audit_dependencies`, `build_app`, `bulk_create_records`, `commit`, `create_app`, `create_automation`, `create_field`, `create_record`, `create_sandbox`, `create_table`, and 7 more.
- **Destructive** — 12 actions, including `bash`, `bulk_update_records`, `delete_field`, `delete_record`, `delete_table`, `edit_file`, `run_automation`, `run_one_off_script`, `trash_app`, `update_field`, and 2 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Fillout, list the available databases, tables, or indexes in my account and summarize their structure. Do not modify any data.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/fillout/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Fillout documentation](https://www.fillout.com/help/fillout-rest-api)
