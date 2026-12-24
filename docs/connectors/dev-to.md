---
paperclip_version: v2026.1221.0
seo_title: DEV.to Connector
seo_description: Articles, tags, user profiles, comments, and podcast episodes. Agents read them. Connect with an API key and set per-action permissions in Paperclip.
---

# DEV.to

Articles, tags, user profiles, comments, and podcast episodes. Agents read them.

> **Warning:** Queries are sent to DEV.to's public API. Do not include secrets, personal data, or confidential text in queries.

## Before you connect

- A DEV.to account with access to the resources you want agents to use.
- For key-based setup, **DEV.to API key** from [DEV.to](https://dev.to/settings/extensions).

## Connect DEV.to

DEV.to supports 2 connection methods. The setup screen opens on **Connect DEV.to** by default; select **Change** to switch methods.

1. Open **Plugins**, select **DEV.to**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect DEV.to** — Connect immediately to DEV.to's public Forem REST API with no sign-in or API key required. Connects to `https://dev.to/api`.
- **Connect with API key** — Use a DEV.to Forem API key (`api-key: <key>`) for authenticated read-only access. Connects to `https://dev.to/api`.

## What agents can do

Paperclip provides 6 DEV.to actions:

- **Read** — `dev_to_list_articles`, `dev_to_get_article`, `dev_to_list_tags`, `dev_to_get_user`, `dev_to_list_article_comments`, and `dev_to_list_podcast_episodes`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using DEV.to, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/dev-to/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [DEV.to documentation](https://developers.forem.com/api/v1)
