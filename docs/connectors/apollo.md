---
paperclip_version: v2026.1221.0
seo_title: Apollo Sales Prospecting Connector
seo_description: Connect Apollo with an API key or browser sign-in so agents can search and enrich contacts and companies, with each action's access set by you.
---

# Apollo

Agents can work with Apollo: search B2B contacts and companies, enrich companies, and create contacts and accounts.

## Before you connect

- An Apollo account.
- For the API key method, an Apollo API key. The setup screen points you to **Settings → Integrations → API Keys** in Apollo.

## Connect Apollo

Apollo has two methods. The setup screen starts on the API key method.

1. Open **Plugins** and select **Apollo**.
2. Paste the key into the **Your Apollo key** field. **Where do I find this?** opens Apollo's API settings.
3. Select **Connect**.

Paperclip connects to `https://mcp.apollo.io/mcp` and sends the key in the `x-api-key` header.

To sign in in the browser instead, select **Change**, choose **Sign in with Apollo** under **How do you want to connect?**, and select **Continue to sign in**. Then approve access in Apollo.

## What agents can do

Paperclip sorts Apollo's tools by a reviewed list:

- **Read** — `apollo_mixed_companies_search`, `apollo_mixed_people_api_search`, `apollo_organizations_enrich`, and `apollo_users_api_profile`.
- **Write** — `apollo_contacts_create` and `apollo_accounts_create`, plus any tool not on the list.

When Apollo marks a tool as riskier than the list does, the riskier level wins.

## Choose access

Set what agents may do with each action on **Permissions**. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Apollo, find five companies in the logistics industry and show me their size and website. Do not create or change any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/apollo/)
- [Attio](attio.md) and [HubSpot](hubspot.md) — CRM records.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Apollo API documentation](https://docs.apollo.io/)
