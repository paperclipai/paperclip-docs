---
paperclip_version: v2026.1221.0
seo_title: People Data Labs Connector
seo_description: Person, company, and job title enrichment, plus autocomplete and cleaning for companies, locations, and schools.
---

# People Data Labs

Person, company, and job title enrichment, plus autocomplete and cleaning for companies, locations, and schools.

> **Warning:** Person, company, and job title enrichment calls consume account enrichment credits on match; autocomplete and clean lookups are zero-credit. Discovered read actions start Allowed; switch any action to Ask first or Off on the Permissions screen, and newly added tools are quarantined until reviewed.

## Before you connect

- A People Data Labs account with access to the resources you want agents to use.
- For key-based setup, **People Data Labs API key** from [People Data Labs](https://dashboard.peopledatalabs.com/api-keys).

## Connect People Data Labs

1. Open **Plugins**, select **People Data Labs**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **People Data Labs API key** and select **Connect**.

Copy your API key from the People Data Labs Dashboard (https://dashboard.peopledatalabs.com/api-keys), then paste it here. Paperclip stores it in the vault and sends it to https://api.peopledatalabs.com/v5.

Paperclip connects to `https://api.peopledatalabs.com/v5`.

## What agents can do

Paperclip classifies People Data Labs's tools by risk level:

- **Read** — `peopledatalabs_autocomplete`, `peopledatalabs_clean_company`, `peopledatalabs_clean_location`, `peopledatalabs_clean_school`, `peopledatalabs_enrich_person`, `peopledatalabs_enrich_company`, and `peopledatalabs_enrich_job_title`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using People Data Labs, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/peopledatalabs/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [People Data Labs documentation](https://docs.peopledatalabs.com/docs/reference-api-overview)
