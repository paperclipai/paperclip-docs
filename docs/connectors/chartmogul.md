---
paperclip_version: v2026.1221.0
seo_title: ChartMogul Connector
seo_description: SaaS revenue metrics such as MRR, ARR, churn, and LTV, plus customers, plans, and data sources. Agents create and tag customers.
---

# ChartMogul

SaaS revenue metrics such as MRR, ARR, churn, and LTV, plus customers, plans, and data sources. Agents create and tag customers.

## Before you connect

- A ChartMogul account with access to the resources you want agents to use.
- For key-based setup, **ChartMogul API key** from [ChartMogul](https://app.chartmogul.com/#/admin/api).

## Connect ChartMogul

1. Open **Plugins**, select **ChartMogul**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **ChartMogul API key** and select **Connect**.

Create an API key in [ChartMogul Settings -> API Keys](https://app.chartmogul.com/#/admin/api) (Read-Only for analytics, or Read & Write to also create customers and tags). Paperclip stores the key in its encrypted vault and authenticates via HTTP Basic against `https://api.chartmogul.com/v1`.

Paperclip connects to `https://api.chartmogul.com/v1`.

## What agents can do

Paperclip classifies ChartMogul's tools by risk level:

- **Read** — `chartmogul_get_all_metrics`, `chartmogul_get_customer`, `chartmogul_list_customers`, `chartmogul_list_data_sources`, `chartmogul_list_plans`, and `chartmogul_search_customers`.
- **Write** — `chartmogul_add_customer_tags` and `chartmogul_create_customer`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ChartMogul, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/chartmogul/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ChartMogul documentation](https://dev.chartmogul.com/reference/introduction)
