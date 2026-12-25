---
paperclip_version: v2026.1221.0
seo_title: Mux Connector
seo_description: Video assets, live streams, direct uploads, and playback analytics. Agents create assets and live streams. Manage agent access and permissions in Paperclip.
---

# Mux

Video assets, live streams, direct uploads, and playback analytics. Agents create assets and live streams.

## Before you connect

- A Mux account with access to the resources you want agents to use.
- For key-based setup, **Mux Access Token Secret** from [Mux](https://dashboard.mux.com/settings/access-tokens).
- Account or instance details when prompted: **Access Token ID**.

## Connect Mux

1. Open **Plugins**, select **Mux**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Access Token ID** and paste your credential into **Mux Access Token Secret**, then select **Connect**.

Create an Access Token in [Mux Settings -> Access Tokens](https://dashboard.mux.com/settings/access-tokens) with Mux Video and Mux Data permissions, then copy both the Access Token ID and Secret Key. Paperclip stores the secret in its encrypted vault and authenticates requests with HTTP Basic auth.

Paperclip connects to `https://api.mux.com`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Mux, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/mux/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Mux documentation](https://www.mux.com/docs/api-reference)
