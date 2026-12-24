---
paperclip_version: v2026.1221.0
seo_title: DocuSeal Connector
seo_description: E-signature templates, submissions, and signers. Agents create and archive submissions. Connect with an API key and set per-action permissions in Paperclip.
---

# DocuSeal

E-signature templates, submissions, and signers. Agents create and archive submissions.

## Before you connect

- A DocuSeal account with access to the resources you want agents to use.
- For key-based setup, **DocuSeal API Key** from [DocuSeal](https://console.docuseal.com/settings/api).

## Connect DocuSeal

1. Open **Plugins**, select **DocuSeal**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **DocuSeal API Key** and select **Connect**.

Open your DocuSeal Console, navigate to Settings -> API, and copy your API key. Paperclip stores the key in its encrypted vault and authenticates requests with the `X-Auth-Token` header.

Paperclip connects to `https://api.docuseal.com`.

## What agents can do

Paperclip provides 8 DocuSeal actions:

- **Read** — `docuseal_list_templates`, `docuseal_get_template`, `docuseal_list_submissions`, `docuseal_get_submission`, `docuseal_list_submitters`, and `docuseal_get_submitter`.
- **Write** — `docuseal_create_submission` and `docuseal_archive_submission`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using DocuSeal, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/docuseal/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [DocuSeal documentation](https://www.docuseal.com/docs/api)
