---
paperclip_version: v2026.1221.0
seo_title: Mediastack Connector
seo_description: Connect Mediastack in Paperclip with an API key. News article search and news sources. Manage agent access and per-action permissions.
---

# Mediastack

News article search and news sources.

## Before you connect

- A Mediastack account with access to the resources you want agents to use.
- For key-based setup, **Mediastack API Access Key** from [Mediastack](https://mediastack.com/dashboard).

## Connect Mediastack

1. Open **Plugins**, select **Mediastack**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Mediastack API Access Key** and select **Connect**.

Copy your API Access Key from the [Mediastack Dashboard](https://mediastack.com/dashboard) and paste it below. Paperclip stores it in your encrypted vault and authenticates requests over HTTPS.

Paperclip connects to `https://api.mediastack.com/v1`.

## What agents can do

Paperclip classifies Mediastack's tools by risk level:

- **Read** — `mediastack_search_news` and `mediastack_list_sources`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Mediastack, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/mediastack/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Mediastack documentation](https://mediastack.com/documentation)
