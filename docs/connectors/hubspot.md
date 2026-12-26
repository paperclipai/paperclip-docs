---
paperclip_version: v2026.1221.0
seo_title: HubSpot CRM Connector
seo_description: Connect HubSpot with a Service Key or private app token so agents can look up contacts, companies, and deals and add CRM records and notes.
---

# HubSpot

Agents can work with HubSpot: list, search, create, and update CRM contacts, list and create companies and deals, add notes, list and create tasks, build target lists of contacts, companies, or deals, log and send emails, and check how your marketing emails perform.

## Before you connect

- A HubSpot account and a Service Key or Private App access token. The hint under the key field asks for CRM contacts, companies, deals, emails, and lists scopes, plus the optional `marketing-email`, `content`, and `business-intelligence` scopes.
- Two actions name more in their descriptions: `hubspot_send_single_email` needs the `marketing-email` scope and Marketing Hub Enterprise or the Transactional Email add-on, and `hubspot_list_events` needs the `business-intelligence` scope (Marketing Hub Enterprise).

## Connect HubSpot

1. Open **Plugins**, select **HubSpot**, then select **Add key**.
2. Paste the token into the **Your HubSpot key** field. **Where do I find this?** opens HubSpot's private apps page.
3. Select **Connect**.

A token is the only method. Paperclip sends agents' requests to `https://api.hubapi.com`.

## What agents can do

Paperclip offers 25 HubSpot actions:

- **Read** — `hubspot_get_account_info`, `hubspot_list_contacts`, `hubspot_search_contacts`, `hubspot_list_companies`, `hubspot_list_deals`, `hubspot_list_tasks`, `hubspot_search_lists`, `hubspot_get_list`, `hubspot_get_list_memberships`, `hubspot_list_emails`, `hubspot_list_marketing_emails`, `hubspot_get_email_statistics`, `hubspot_list_email_events`, and `hubspot_list_events`.
- **Write** — `hubspot_create_contact`, `hubspot_update_contact`, `hubspot_create_company`, `hubspot_create_deal`, `hubspot_create_note`, `hubspot_create_task`, `hubspot_create_list`, `hubspot_add_list_members`, `hubspot_create_email`, and `hubspot_send_single_email`.
- **Destructive** — `hubspot_remove_list_members`.

### Tasks

`hubspot_list_tasks` lists your CRM tasks with their subject, status, priority, type, due time, and owner, 20 at a time unless the agent asks for up to 100. `hubspot_create_task` adds a task with a subject and, optionally, a description, a HubSpot owner to assign it to, and a contact, company, or deal to attach it to. A new task starts as `NOT_STARTED` and of type `TODO`, due now, unless the agent sets a status (`NOT_STARTED`, `IN_PROGRESS`, `WAITING`, `COMPLETED`, or `DEFERRED`), a type (`TODO`, `CALL`, or `EMAIL`), or a due date. It can also set a priority: `LOW`, `MEDIUM`, or `HIGH`.

### Target lists

Use lists to group the contacts, companies, or deals you want to target. Agents can search your lists by name, object type, or processing type, read a list and its members, and create a list. A new list is static: `MANUAL` (the default) or `SNAPSHOT`, for contacts unless the agent picks companies or deals. Agents add or remove up to 100 records at a time.

### Emails

`hubspot_create_email` logs an email engagement in HubSpot's CRM and can attach it to a contact, company, or deal. `hubspot_send_single_email` is the one that sends email: it sends one of your single-send marketing email templates to one recipient, with optional CC and BCC addresses. Set it to **Ask first** if you want to approve each send.

### Email and event tracking

Agents can list your marketing emails with their statistics, get statistics added up over a time range or a set of emails, and list individual email events such as `OPEN` and `CLICK`, including the clicked URL. `hubspot_list_events` reads behavioral and custom events, optionally for one CRM record.

If HubSpot refuses a request with 401 or 403, the action fails with a message to check your token's scopes and plan tier, then reconnect.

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
