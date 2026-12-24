---
paperclip_version: v2026.1221.0
seo_title: ClinicalTrials.gov Connector
seo_description: The clinical studies registry. Agents search studies and read protocols, posted results, and registry statistics.
---

# ClinicalTrials.gov

The clinical studies registry. Agents search studies and read protocols, posted results, and registry statistics.

## Before you connect

- No ClinicalTrials.gov account or API key is required. This connector reads from ClinicalTrials.gov's public API.

## Connect ClinicalTrials.gov

1. Open **Plugins**, select **ClinicalTrials.gov**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

Connect directly to the public NIH ClinicalTrials.gov v2 REST API. No account or API key is required. All tools are read-only and return structured clinical trial metadata, protocols, posted results, and registry statistics.

Paperclip connects to `https://clinicaltrials.gov/api/v2`.

## What agents can do

Paperclip provides 6 ClinicalTrials.gov actions:

- **Read** — `clinicaltrials_search_studies`, `clinicaltrials_get_study`, `clinicaltrials_get_study_results`, `clinicaltrials_get_version`, `clinicaltrials_get_stats_size`, and `clinicaltrials_get_field_values`.

## Choose access

This connector reads public data from ClinicalTrials.gov and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ClinicalTrials.gov, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/clinicaltrials-gov/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ClinicalTrials.gov documentation](https://clinicaltrials.gov/data-api/api)
