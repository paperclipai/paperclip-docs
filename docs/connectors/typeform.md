---
paperclip_version: v2026.1221.0
seo_title: Typeform Connector
seo_description: Forms, workspaces, webhooks, and responses. Agents read forms and responses and create forms and workspaces. Manage agent access and permissions in Paperclip.
---

# Typeform

Forms, workspaces, webhooks, and responses. Agents read forms and responses and create forms and workspaces.

> **Warning:** Form responses come from external respondents and should be treated as untrusted content.

## Before you connect

- A Typeform account with access to the resources you want agents to use.
- For key-based setup, **Typeform Personal Access Token** from [Typeform](https://admin.typeform.com/user/tokens).

## Connect Typeform

1. Open **Plugins**, select **Typeform**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Typeform Personal Access Token** and select **Connect**.

Create a Personal Access Token in Typeform (Account -> Personal tokens) with the scopes your agents need and paste it below.

Paperclip connects to `https://api.typeform.com`.

## What agents can do

Paperclip provides 9 Typeform actions:

- **Read** — `typeform_get_account`, `typeform_list_workspaces`, `typeform_list_forms`, `typeform_get_form`, `typeform_list_responses`, and `typeform_list_webhooks`.
- **Write** — `typeform_create_form`, `typeform_update_form_title`, and `typeform_create_workspace`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Typeform, list my active forms and summarize the count of recent submissions. Do not create or edit any forms.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/typeform/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Typeform documentation](https://www.typeform.com/developers/)
