---
paperclip_version: v2026.1221.0
seo_title: Folk Connector
seo_description: CRM groups, people, companies, and notes. Agents create people and notes. Connect with an API key and set per-action permissions in Paperclip.
---

# Folk

CRM groups, people, companies, and notes. Agents create people and notes.

## Before you connect

- A Folk account with access to the resources you want agents to use.
- For key-based setup, **Folk API key** from [Folk](https://app.folk.app/apps/settings/api-keys).

## Connect Folk

1. Open **Plugins**, select **Folk**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Folk API key** and select **Connect**.

Create an API key in [Folk Settings -> API keys](https://app.folk.app/apps/settings/api-keys). Paperclip stores the key in its encrypted vault and authenticates requests with `Authorization: Bearer <key>`.

Paperclip connects to `https://api.folk.app/v1`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Folk, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/folk/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Folk documentation](https://developer.folk.app/)
