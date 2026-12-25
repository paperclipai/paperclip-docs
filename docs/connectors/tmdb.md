---
paperclip_version: v2026.1221.0
seo_title: TMDB Connector
seo_description: Movies, TV shows, and people, plus trending titles. Connect with an API key and set per-action permissions in Paperclip.
---

# TMDB

Movies, TV shows, and people, plus trending titles.

## Before you connect

- A TMDB account with access to the resources you want agents to use.
- For key-based setup, **TMDB Read Access Token** from [TMDB](https://www.themoviedb.org/settings/api).

## Connect TMDB

1. Open **Plugins**, select **TMDB**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **TMDB Read Access Token** and select **Connect**.

Copy your API Read Access Token (v4 auth Bearer token) from TMDB Settings -> API. Paperclip stores the token in its encrypted vault and sends it as a Bearer token to https://api.themoviedb.org/3.

Paperclip connects to `https://api.themoviedb.org/3`.

## What agents can do

Paperclip classifies TMDB's tools by risk level:

- **Read** — `tmdb_search_movies`, `tmdb_search_tv`, `tmdb_search_people`, `tmdb_get_movie`, `tmdb_get_tv_show`, `tmdb_get_person`, and `tmdb_get_trending`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using TMDB, list the available databases, tables, or indexes in my account and summarize their structure. Do not modify any data.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/tmdb/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [TMDB documentation](https://developer.themoviedb.org/docs/getting-started)
