---
paperclip_version: v2026.1221.0
seo_title: Plausible Connector
seo_description: Website traffic: aggregates, realtime visitors, timeseries, and breakdowns. Read-only. Connect with an API key and set per-action permissions in Paperclip.
---

# Plausible

Website traffic: aggregates, realtime visitors, timeseries, and breakdowns. Read-only.

## Before you connect

- A Plausible account with access to the resources you want agents to use.
- For key-based setup, **Plausible Stats API Key** from [Plausible](https://plausible.io/settings/api-keys).
- Account or instance details when prompted: **Plausible site domain**.

## Connect Plausible

1. Open **Plugins**, select **Plausible**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Plausible site domain** and paste your credential into **Plausible Stats API Key**, then select **Connect**.

Create a Stats API key in [Plausible Settings → API Keys](https://plausible.io/settings/api-keys) and enter the exact site domain you want agents to query. Paperclip stores the key in your encrypted vault.

Paperclip connects to `https://plausible.io/api/v1/stats`.

## What agents can do

Paperclip classifies Plausible's tools by risk level:

- **Read** — `plausible_get_realtime_visitors`, `plausible_get_aggregate`, `plausible_get_timeseries`, and `plausible_get_breakdown`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Plausible, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/plausible/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Plausible documentation](https://plausible.io/docs/stats-api)
