---
paperclip_version: v2026.1221.0
seo_title: vidIQ Connector
seo_description: YouTube, TikTok, and Instagram research: trends, outlier videos, keywords, transcripts, similar channels, and your connected channel's analytics.
---

# vidIQ

YouTube, TikTok, and Instagram research: trends, outlier videos, keywords, transcripts, similar channels, and your connected channel's analytics. Tool calls use your vidIQ AI credits.

> **Warning:** Tool calls consume credits from your vidIQ AI credit pool.

## Before you connect

- A vidIQ account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect vidIQ

1. Open **Plugins**, select **vidIQ**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in vidIQ.

Sign in with your vidIQ account to authorize access to creator research, keyword demand, video transcripts, and connected channel analytics. Local instances register automatically via OAuth DCR, and public HTTPS instances use Client ID Metadata Documents (CIMD).

Paperclip connects to `https://mcp.vidiq.com/mcp`.

## What agents can do

Paperclip classifies vidIQ's tools by risk level:

- **Read** — 11 actions, including `vidiq_channel_analytics`, `vidiq_channel_search`, `vidiq_comment_insights`, `vidiq_keyword_research`, `vidiq_outliers`, `vidiq_similar_channels`, `vidiq_similar_videos`, `vidiq_trending_videos`, `vidiq_video_stats`, `vidiq_video_transcript`, and 1 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using vidIQ, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/vidiq/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [vidIQ documentation](https://vidiq.com)
