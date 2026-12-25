---
paperclip_version: v2026.1221.0
seo_title: Local Falcon Connector
seo_description: Local SEO grid scans, saved locations, campaigns, Falcon Guard monitoring, competitor and trend reports, and Google Business Profiles.
---

# Local Falcon

Local SEO grid scans, saved locations, campaigns, Falcon Guard monitoring, competitor and trend reports, and Google Business Profiles.

> **Warning:** Your Local Falcon API key reaches every saved location, campaign, credit balance, and connected Google Business Profile in your account. Running scans or campaigns consumes account credits, and Google Business Profile management tools write or delete live on Google. Discovered read, write, and destructive actions start Allowed; switch any action to Ask first or Off on the Permissions screen, and newly added tools are quarantined on refresh until reviewed.

## Before you connect

- A Local Falcon account with access to the resources you want agents to use.
- For key-based setup, **Local Falcon API key** from [Local Falcon](https://www.localfalcon.com/api/credentials).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Local Falcon

Local Falcon supports 2 connection methods. The setup screen opens on **Use a Local Falcon API key** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Local Falcon**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use a Local Falcon API key** — Connect to Local Falcon's official hosted MCP server with your Local Falcon API key from API Credentials (includes all 63 local SEO, campaign, Falcon Guard, and Google Business Profile tools). Connects to `https://mcp.localfalcon.com/mcp`.
- **Sign in with Local Falcon** — Use browser sign-in for the provider-hosted MCP server. Connects to `https://mcp.localfalcon.com`.

## What agents can do

Paperclip classifies Local Falcon's tools by risk level:

- **Read** — 40 actions, including `listLocalFalconScanReports`, `getLocalFalconReport`, `listAllLocalFalconLocations`, `listLocalFalconLocationGroups`, `listLocalFalconCampaignReports`, `getLocalFalconCampaignReport`, `listLocalFalconReviewsAnalysisReports`, `getLocalFalconReviewsAnalysisReport`, `listLocalFalconGuardReports`, `getLocalFalconGuardReport`, and 30 more.
- **Write** — `addLocationsToFalconGuard`, `saveLocalFalconBusinessLocationToAccount`, and `submitLocalFalconFeedback`.
- **Destructive** — 20 actions, including `getLocalFalconGoogleBusinessLocations`, `runLocalFalconScan`, `createLocalFalconCampaign`, `updateLocalFalconCampaign`, `runLocalFalconCampaign`, `pauseLocalFalconCampaign`, `resumeLocalFalconCampaign`, `reactivateLocalFalconCampaign`, `pauseFalconGuardProtection`, `resumeFalconGuardProtection`, and 10 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Local Falcon, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/local-falcon/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Local Falcon documentation](https://www.localfalcon.com/mcp)
