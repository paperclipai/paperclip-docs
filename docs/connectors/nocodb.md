---
paperclip_version: v2026.1221.0
seo_title: NocoDB Connector
seo_description: Workspaces, bases, and tables. Agents read records and create, update, and delete them. Connect with an API key and set per-action permissions in Paperclip.
---

# NocoDB

Workspaces, bases, and tables. Agents read records and create, update, and delete them.

## Before you connect

- A NocoDB account with access to the resources you want agents to use.
- For key-based setup, **NocoDB API token** from your NocoDB account settings.

## Connect NocoDB

1. Open **Plugins**, select **NocoDB**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **NocoDB API token** and select **Connect**.

Create an API token in NocoDB Cloud under **Account Settings -> Tokens** and paste it here. Paperclip sends the token in the `xc-token` header to `https://app.nocodb.com` and exposes 8 reviewed tools (5 read, 3 write) defaulted to Allowed.

Paperclip connects to `https://app.nocodb.com`.

## What agents can do

Paperclip classifies NocoDB's tools by risk level:

- **Read** — `nocodb_list_workspaces`, `nocodb_list_bases`, `nocodb_list_tables`, `nocodb_list_records`, and `nocodb_get_record`.
- **Write** — `nocodb_create_record` and `nocodb_update_record`.
- **Destructive** — `nocodb_delete_record`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using NocoDB, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/nocodb/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [NocoDB documentation](https://docs.nocodb.com/developer-resources/rest-apis/)
