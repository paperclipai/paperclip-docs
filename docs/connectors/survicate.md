---
paperclip_version: v2026.1221.0
seo_title: Survicate Connector
seo_description: Surveys, questions, responses, and respondent attributes. Connect with an API key and set per-action permissions in Paperclip.
---

# Survicate

Surveys, questions, responses, and respondent attributes.

## Before you connect

- A Survicate account with access to the resources you want agents to use.
- For key-based setup, **Survicate Data Export API key** from [Survicate](https://panel.survicate.com/).

## Connect Survicate

1. Open **Plugins**, select **Survicate**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Survicate Data Export API key** and select **Connect**.

Copy your Data Export API key in Survicate under Settings → Access keys → Data Export API (https://panel.survicate.com/) and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://data-api.survicate.com/v2`.

## What agents can do

Paperclip classifies Survicate's tools by risk level:

- **Read** — `survicate_list_surveys`, `survicate_get_survey`, `survicate_list_survey_questions`, `survicate_list_survey_responses`, `survicate_get_respondent_attributes`, and `survicate_list_respondent_responses`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Survicate, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/survicate/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Survicate documentation](https://developers.survicate.com/data-export-api/)
