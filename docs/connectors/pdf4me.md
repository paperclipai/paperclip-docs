---
paperclip_version: v2026.1221.0
seo_title: PDF4me Connector
seo_description: PDF tools. Agents read PDF metadata, extract text, convert documents to PDF, and compress and merge PDFs. Manage agent access and permissions in Paperclip.
---

# PDF4me

PDF tools. Agents read PDF metadata, extract text, convert documents to PDF, and compress and merge PDFs.

## Before you connect

- A PDF4me account with access to the resources you want agents to use.
- For key-based setup, **PDF4me API Key** from [PDF4me](https://dev.pdf4me.com/dashboard/).

## Connect PDF4me

1. Open **Plugins**, select **PDF4me**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **PDF4me API Key** and select **Connect**.

Open the PDF4me Developer Portal under API Keys & Apps, copy your API key, and paste it below. Paperclip stores the key in its encrypted vault and authenticates requests with `Authorization: Basic <api_key>`.

Paperclip connects to `https://api.pdf4me.com/api/v2`.

## What agents can do

Paperclip provides 5 PDF4me actions:

- **Read** — `pdf4me_get_pdf_metadata` and `pdf4me_extract_text_by_expression`.
- **Write** — `pdf4me_convert_to_pdf`, `pdf4me_compress_pdf`, and `pdf4me_merge_pdfs`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using PDF4me, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/pdf4me/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [PDF4me documentation](https://dev.pdf4me.com/apiv2/)
