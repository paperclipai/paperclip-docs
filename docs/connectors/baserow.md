---
paperclip_version: v2026.1221.0
seo_title: Baserow Connector
seo_description: Database tables. Agents read fields and rows and create, update, and delete rows. Connect with an API key and set per-action permissions in Paperclip.
---

# Baserow

Database tables. Agents read fields and rows and create, update, and delete rows.

## Before you connect

- A Baserow account with access to the resources you want agents to use.
- For key-based setup, **Database token** from [Baserow](https://baserow.io/settings/tokens).

## Connect Baserow

1. Open **Plugins**, select **Baserow**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Database token** and select **Connect**.

Inspect Baserow table fields and rows, and create, update, or delete rows using human-readable field names via a scoped Baserow Database Token.

Paperclip connects to `https://api.baserow.io`.

## What agents can do

Paperclip classifies Baserow's tools by risk level:

- **Read** — `baserow_list_fields`, `baserow_list_rows`, and `baserow_get_row`.
- **Write** — `baserow_create_row` and `baserow_update_row`.
- **Destructive** — `baserow_delete_row`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Baserow, list the available databases, tables, or indexes in my account and summarize their structure. Do not modify any data.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/baserow/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Baserow documentation](https://baserow.io/api-docs)
