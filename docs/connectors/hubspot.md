---
paperclip_version: v2026.1221.0
seo_title: HubSpot CRM Connector
seo_description: Connect HubSpot with a Service Key or private app token so agents can look up contacts, companies, and deals and add CRM records and notes.
---

# HubSpot

Agents can work with HubSpot: list, search, create, and update CRM contacts, list and create companies and deals, and add notes.

## Before you connect

- A HubSpot account and a Service Key or Private App access token. The setup screen asks for a token with the `crm.objects.contacts`, `crm.objects.companies`, and `crm.objects.deals` scopes.

## Connect HubSpot

1. Open **Plugins**, select **HubSpot**, then select **Add key**.
2. Paste the token into the **Your HubSpot key** field. **Where do I find this?** opens HubSpot's private apps page.
3. Select **Connect**.

A token is the only method. Paperclip sends agents' requests to `https://api.hubapi.com`.

## What agents can do

Paperclip offers ten HubSpot actions:

- **Read** — `hubspot_get_account_info`, `hubspot_list_contacts`, `hubspot_search_contacts`, `hubspot_list_companies`, and `hubspot_list_deals`.
- **Write** — `hubspot_create_contact`, `hubspot_update_contact`, `hubspot_create_company`, `hubspot_create_deal`, and `hubspot_create_note`.

## Choose access

Set what agents may do with each action on **Permissions**. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using HubSpot, search for contacts at acme.com and list their names and email addresses. Do not create or update anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/hubspot/)
- [Attio](attio.md) — another CRM.
- [Apollo](apollo.md) — contact and company search and enrichment.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [HubSpot CRM API documentation](https://developers.hubspot.com/docs/api/crm/understanding-the-crm)
