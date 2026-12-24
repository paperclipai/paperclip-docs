---
paperclip_version: v2026.1221.0
seo_title: Tally Connector
seo_description: Forms, submissions, and webhooks. Agents create, edit, and publish forms and read submissions. Set up access and per-action permissions in Paperclip.
---

# Tally

Forms, submissions, and webhooks. Agents create, edit, and publish forms and read submissions.

> **Warning:** A Tally account (Free or paid). Write tools can create, edit, publish, or delete forms, submissions, and webhooks.

## Before you connect

- A Tally account with access to the resources you want agents to use.
- For key-based setup, **Tally API key** from [Tally](https://tally.so/settings/api-keys).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Tally

Tally supports 2 connection methods. The setup screen opens on **Use an API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Tally**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use an API key** — Connect immediately using a Tally API key stored in Paperclip’s encrypted vault. Connects to `https://api.tally.so/mcp`.
- **Sign in with Tally** — Use browser sign-in instead of an API key for Tally’s hosted MCP server. Connects to `https://api.tally.so/mcp`.

## What agents can do

Paperclip classifies Tally's tools by risk level:

- **Read** — 11 actions, including `extract_brand`, `fetch_insights`, `fetch_submissions`, `inspect_custom_css`, `list_blocks`, `list_forms`, `list_webhooks`, `list_workspaces`, `load_form`, `read_reference`, and 1 more.
- **Write** — 18 actions, including `apply_logic`, `configure_blocks`, `create_blocks`, `create_new_form`, `create_webhook`, `manage_translations`, `move_blocks`, `publish_form`, `reposition_pages`, `reposition_questions`, and 8 more.
- **Destructive** — `delete_forms`, `delete_submissions`, `delete_webhook`, `remove_blocks`, `remove_pages`, and `remove_questions`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Tally, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/tally/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Tally documentation](https://developers.tally.so)
