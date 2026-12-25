---
paperclip_version: v2026.1221.0
seo_title: Bugsnag Connector
seo_description: Organizations, projects, errors, and releases. Agents update errors and comment on them. Connect with an API key and set per-action permissions in Paperclip.
---

# Bugsnag

Organizations, projects, errors, and releases. Agents update errors and comment on them.

## Before you connect

- A Bugsnag account with access to the resources you want agents to use.
- For key-based setup, **Personal Auth Token** from [Bugsnag](https://app.bugsnag.com/settings/my-account).

## Connect Bugsnag

1. Open **Plugins**, select **Bugsnag**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Personal Auth Token** and select **Connect**.

Create a Personal Auth Token in Bugsnag under Settings → My account → Personal auth tokens (https://app.bugsnag.com/settings/my-account) and paste it here. Paperclip stores the token in its encrypted vault.

Paperclip connects to `https://api.bugsnag.com`.

## What agents can do

Paperclip classifies Bugsnag's tools by risk level:

- **Read** — `bugsnag_list_organizations`, `bugsnag_list_projects`, `bugsnag_list_collaborators`, `bugsnag_list_errors`, `bugsnag_get_error`, and `bugsnag_list_releases`.
- **Write** — `bugsnag_update_error` and `bugsnag_create_comment`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Bugsnag, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/bugsnag/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Bugsnag documentation](https://bugsnagapiv2.docs.apiary.io/)
