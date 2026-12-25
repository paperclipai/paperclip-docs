---
paperclip_version: v2026.1221.0
seo_title: RocketReach Connector
seo_description: Search people and companies, look up their contact details, and check the account. Connect with an API key and set per-action permissions in Paperclip.
---

# RocketReach

Search people and companies, look up their contact details, and check the account.

## Before you connect

- A RocketReach account with access to the resources you want agents to use.
- For key-based setup, **RocketReach API key** from [RocketReach](https://rocketreach.co/account).

## Connect RocketReach

1. Open **Plugins**, select **RocketReach**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **RocketReach API key** and select **Connect**.

Copy your API key from [RocketReach Account Settings -> API](https://rocketreach.co/account). Paperclip stores the key in its encrypted vault and authenticates against `https://api.rocketreach.co/api/v2`.

Paperclip connects to `https://api.rocketreach.co/api/v2`.

## What agents can do

Paperclip classifies RocketReach's tools by risk level:

- **Read** — `rocket_reach_check_person_status`, `rocket_reach_get_account`, `rocket_reach_lookup_company`, `rocket_reach_lookup_person`, `rocket_reach_search_companies`, and `rocket_reach_search_people`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using RocketReach, search for the first five contacts or companies in my workspace and summarize their key fields. Do not create or update any records.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/rocket-reach/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [RocketReach documentation](https://rocketreach.co/api/docs)
