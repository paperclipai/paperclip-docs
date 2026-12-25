---
paperclip_version: v2026.1221.0
seo_title: SurveyMonkey Connector
seo_description: Surveys, questions, collectors, and responses. Agents create surveys and collectors. Connect with an API key and set per-action permissions in Paperclip.
---

# SurveyMonkey

Surveys, questions, collectors, and responses. Agents create surveys and collectors.

## Before you connect

- A SurveyMonkey account with access to the resources you want agents to use.
- For key-based setup, **SurveyMonkey Access Token** from [SurveyMonkey](https://developer.surveymonkey.com/apps/).

## Connect SurveyMonkey

1. Open **Plugins**, select **SurveyMonkey**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **SurveyMonkey Access Token** and select **Connect**.

Open the SurveyMonkey Developer Portal (My Apps -> Settings), enable the required Users/Surveys/Collectors/Responses scopes, copy the Access Token, and paste it below. Paperclip stores the token in its encrypted vault and authenticates requests with `Authorization: Bearer <token>`.

Paperclip connects to `https://api.surveymonkey.com/v3`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using SurveyMonkey, inspect my connected workspace and summarize the top five items it can see. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/survey-monkey/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [SurveyMonkey documentation](https://api.surveymonkey.com/v3/docs)
