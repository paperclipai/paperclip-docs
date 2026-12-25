---
paperclip_version: v2026.1221.0
seo_title: PandaDoc Connector
seo_description: Documents, templates, contacts, and folders. Agents create documents from templates and send them. Set up access and per-action permissions in Paperclip.
---

# PandaDoc

Documents, templates, contacts, and folders. Agents create documents from templates and send them.

## Before you connect

- A PandaDoc account with access to the resources you want agents to use.
- For key-based setup, **PandaDoc API key** from [PandaDoc](https://app.pandadoc.com/a/#/settings/api-dashboard/configuration).

## Connect PandaDoc

1. Open **Plugins**, select **PandaDoc**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **PandaDoc API key** and select **Connect**.

Open PandaDoc Developer Dashboard -> Configuration (https://app.pandadoc.com/a/#/settings/api-dashboard/configuration), generate a Sandbox or Production API key, and paste it here. Paperclip stores the key in its encrypted vault and sends it as `Authorization: API-Key <key>`.

Paperclip connects to `https://api.pandadoc.com/public/v1`.

## What agents can do

Paperclip provides 9 PandaDoc actions:

- **Read** — `pandadoc_list_documents`, `pandadoc_get_document`, `pandadoc_get_document_details`, `pandadoc_list_templates`, `pandadoc_list_contacts`, and `pandadoc_list_folders`.
- **Write** — `pandadoc_create_document_from_template`, `pandadoc_send_document`, and `pandadoc_create_contact`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using PandaDoc, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/pandadoc/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [PandaDoc documentation](https://developers.pandadoc.com/reference/about)
