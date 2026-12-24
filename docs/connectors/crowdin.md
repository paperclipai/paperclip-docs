---
paperclip_version: v2026.1221.0
seo_title: Crowdin Connector
seo_description: Localization projects, language progress, files, strings, and translations. Agents add strings, translations, and comments.
---

# Crowdin

Localization projects, language progress, files, strings, and translations. Agents add strings, translations, and comments.

> **Warning:** A Crowdin Personal Access Token inherits the scopes selected when creating the token across accessible localization projects.

## Before you connect

- A Crowdin account with access to the resources you want agents to use.
- For key-based setup, **Crowdin Personal Access Token** from [Crowdin](https://crowdin.com/settings#api-key).

## Connect Crowdin

1. Open **Plugins**, select **Crowdin**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Crowdin Personal Access Token** and select **Connect**.

Create a Personal Access Token in Crowdin under Account Settings → API and paste it here. Paperclip stores the token in its encrypted vault. All discovered tools start Allowed and can be narrowed anytime on Permissions.

Paperclip connects to `https://api.crowdin.com/api/v2`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Crowdin, inspect my connected workspace and summarize the top five items it can see. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/crowdin/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Crowdin documentation](https://developer.crowdin.com/api/v2/)
