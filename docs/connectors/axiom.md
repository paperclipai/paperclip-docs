---
paperclip_version: v2026.1221.0
seo_title: Axiom Connector
seo_description: Logs, datasets, monitors, and dashboards. Agents query data and create dashboards and monitors. Set up access and per-action permissions in Paperclip.
---

# Axiom

Logs, datasets, monitors, and dashboards. Agents query data and create dashboards and monitors.

> **Warning:** All read and write actions start Allowed; adjust any tool to Ask first or Blocked on the Permissions screen.

## Before you connect

- A Axiom account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Axiom

1. Open **Plugins**, select **Axiom**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Axiom.

Sign in to Axiom in your browser to authorize Paperclip against `https://mcp.axiom.co/mcp`.

Paperclip connects to `https://mcp.axiom.co/mcp`.

## What agents can do

Paperclip classifies Axiom's tools by risk level:

- **Read** — 29 actions, including `checkMonitors`, `dimensionalAnalysis`, `getAnnotations`, `getDashboard`, `getDatasetFields`, `getMetricTagValues`, `getMetricsSpec`, `getMonitor`, `getMonitorHistory`, `getSavedQueries`, and 19 more.
- **Write** — `createDashboard`, `createDataset`, `createMonitor`, `createNotifier`, `queryDataset`, `queryMetrics`, and `sendFeedback`.
- **Destructive** — 12 actions, including `deleteDashboard`, `deleteDatasetFields`, `deleteMonitor`, `deleteNotifier`, `manageAnnotations`, `manageCorrelations`, `manageLabels`, `replaceDashboard`, `setLabels`, `updateDashboardChart`, and 2 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Axiom, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/axiom/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Axiom documentation](https://axiom.co/docs/ai-engineering/mcp)
