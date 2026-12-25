---
paperclip_version: v2026.1221.0
seo_title: New Relic Connector
seo_description: Run NRQL queries, search entities, and manage alert policies and tags. Connect with an API key and set per-action permissions in Paperclip.
---

# New Relic

Run NRQL queries, search entities, and manage alert policies and tags.

> **Warning:** A New Relic User API Key inherits the user's account permissions across NerdGraph queries and mutations. Telemetry, tags, and dashboard metadata may include external data and should be treated as untrusted.

## Before you connect

- A New Relic account with access to the resources you want agents to use.
- For key-based setup, **New Relic User API Key** from [New Relic](https://one.newrelic.com/api-keys).

## Connect New Relic

1. Open **Plugins**, select **New Relic**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **New Relic User API Key** and select **Connect**.

Create a User API Key (`NRAK-...`) in New Relic under User menu → API keys and paste it here. Paperclip stores the key in its encrypted vault. All discovered tools start Allowed and can be narrowed anytime on Permissions.

Paperclip connects to `https://api.newrelic.com/graphql`.

## What agents can do

Paperclip provides 8 New Relic actions:

- **Read** — `new_relic_list_accounts`, `new_relic_search_entities`, `new_relic_get_entity`, `new_relic_run_nrql`, and `new_relic_list_alert_policies`.
- **Write** — `new_relic_create_alert_policy`, `new_relic_add_entity_tags`, and `new_relic_create_dashboard`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using New Relic, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/new-relic/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [New Relic documentation](https://docs.newrelic.com/docs/apis/nerdgraph/get-started/introduction-new-relic-nerdgraph/)
