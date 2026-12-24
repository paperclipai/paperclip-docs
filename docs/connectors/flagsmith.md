---
paperclip_version: v2026.1221.0
seo_title: Flagsmith Connector
seo_description: Organisations, projects, environments, feature flags, and segments. Agents create flags and update flag states.
---

# Flagsmith

Organisations, projects, environments, feature flags, and segments. Agents create flags and update flag states.

## Before you connect

- A Flagsmith account with access to the resources you want agents to use.
- For key-based setup, **Flagsmith Organisation Admin API Key** from [Flagsmith](https://app.flagsmith.com/).

## Connect Flagsmith

1. Open **Plugins**, select **Flagsmith**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Flagsmith Organisation Admin API Key** and select **Connect**.

In Flagsmith, open Organisation Settings -> API Keys, create an Organisation Admin API key for Paperclip, and paste it below.

Paperclip connects to `https://api.flagsmith.com/api/v1`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Flagsmith, inspect my connected workspace and summarize the top five items it can see. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/flagsmith/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Flagsmith documentation](https://docs.flagsmith.com/clients/rest)
