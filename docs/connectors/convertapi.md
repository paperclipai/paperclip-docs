---
paperclip_version: v2026.1221.0
seo_title: ConvertAPI Connector
seo_description: Document conversion. Agents read converters, convert files, turn web pages into PDFs, and extract PDF text. Manage agent access and permissions in Paperclip.
---

# ConvertAPI

Document conversion. Agents read converters, convert files, turn web pages into PDFs, and extract PDF text.

## Before you connect

- A ConvertAPI account with access to the resources you want agents to use.
- For key-based setup, **ConvertAPI API Token** from [ConvertAPI](https://www.convertapi.com/a/auth).

## Connect ConvertAPI

1. Open **Plugins**, select **ConvertAPI**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **ConvertAPI API Token** and select **Connect**.

Sign in to ConvertAPI, navigate to Authentication -> API Tokens, and copy your API Token. Paperclip stores the token in its encrypted vault and authenticates requests with `Authorization: Bearer <token>`.

Paperclip connects to `https://v2.convertapi.com`.

## What agents can do

Paperclip provides 6 ConvertAPI actions:

- **Read** — `convertapi_get_user`, `convertapi_get_converter_info`, and `convertapi_list_converters`.
- **Write** — `convertapi_convert_file`, `convertapi_convert_web_to_pdf`, and `convertapi_extract_pdf_text`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ConvertAPI, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/convertapi/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ConvertAPI documentation](https://docs.convertapi.com/docs/rest-api)
