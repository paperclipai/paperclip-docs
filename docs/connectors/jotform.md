---
paperclip_version: v2026.1221.0
seo_title: Jotform Connector
seo_description: Forms, questions, and submissions. Agents read forms and submissions and create submissions. Set up access and per-action permissions in Paperclip.
---

# Jotform

Forms, questions, and submissions. Agents read forms and submissions and create submissions.

## Before you connect

- A Jotform account with access to the resources you want agents to use.
- For key-based setup, **Jotform API key** from [Jotform](https://www.jotform.com/myaccount/api).

## Connect Jotform

1. Open **Plugins**, select **Jotform**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Jotform API key** and select **Connect**.

Open Jotform Settings -> API (https://www.jotform.com/myaccount/api), create an API key (Read Access for read-only workflows or Full Access to submit form entries), and paste it here. Paperclip stores the key in its encrypted vault and sends it in the `APIKEY` header.

Paperclip connects to `https://api.jotform.com`.

## What agents can do

Paperclip provides 8 Jotform actions:

- **Read** — `jotform_get_user`, `jotform_get_usage`, `jotform_list_forms`, `jotform_get_form`, `jotform_list_form_questions`, `jotform_list_form_submissions`, and `jotform_get_submission`.
- **Write** — `jotform_create_form_submission`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Jotform, list my active forms and summarize the count of recent submissions. Do not create or edit any forms.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/jotform/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Jotform documentation](https://api.jotform.com/docs/)
