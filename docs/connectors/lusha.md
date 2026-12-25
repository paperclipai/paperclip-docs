---
paperclip_version: v2026.1221.0
seo_title: Lusha Connector
seo_description: Search and enrich B2B contacts and companies, check buying signals, and manage prospecting tables. Set up access and per-action permissions in Paperclip.
---

# Lusha

Search and enrich B2B contacts and companies, check buying signals, and manage prospecting tables.

> **Warning:** A Lusha account with API access. Contact and company enrichment tools consume Lusha credits according to your plan. Newly added tools on future catalog refreshes are quarantined until reviewed.

## Before you connect

- A Lusha account with access to the resources you want agents to use.
- For key-based setup, **Lusha API key** from [Lusha](https://dashboard.lusha.com/api).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Lusha

Lusha supports 2 connection methods. The setup screen opens on **Use a Lusha API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Lusha**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use a Lusha API key** — Connect headlessly with a Lusha API key from Dashboard -> API (sent in the x-api-key header). Connects to `https://mcp.lusha.com/mcp`.
- **Sign in with Lusha** — Use browser sign-in for Lusha's official hosted MCP server. Connects to `https://mcp.lusha.com/mcp`.

## What agents can do

Paperclip classifies Lusha's tools by risk level:

- **Read** — 18 actions, including `account_usage`, `contacts_enrich_job_list`, `contacts_enrich_job_results`, `contacts_enrich_job_status`, `get_supported_integrations`, `icp_filters_get`, `icp_profiles_get`, `lookalike_company_filters`, `lookalike_contact_filters`, `prospecting_company_filters`, and 8 more.
- **Write** — 26 actions, including `companies_search`, `connect_crm`, `contacts_search`, `conversations_search`, `conversations_transcript_get`, `decision_makers_buying_group_search`, `icp_fit_score_companies`, `icp_fit_score_contacts`, `icp_profile_create`, `icp_profile_status_set`, and 16 more.
- **Destructive** — `export_companies_to_crm`, `export_contacts_to_crm`, `icp_profile_delete`, `icp_profile_update`, `table_delete`, `table_remove_column`, `table_remove_entities`, `table_run_column`, `table_update`, and `waterfall_settings_update`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Lusha, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/lusha/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Lusha documentation](https://docs.lusha.com/mcp/overview)
