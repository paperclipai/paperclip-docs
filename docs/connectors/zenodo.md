---
paperclip_version: v2026.1221.0
seo_title: Zenodo Connector
seo_description: Open research records, communities, and licenses. Agents search and read them. Connect with an API key and set per-action permissions in Paperclip.
---

# Zenodo

Open research records, communities, and licenses. Agents search and read them.

> **Warning:** Search queries are sent to Zenodo's public API. Do not include secrets, personal data, or confidential text in queries.

## Before you connect

- A Zenodo account with access to the resources you want agents to use.
- For key-based setup, **Zenodo personal access token** from [Zenodo](https://zenodo.org/account/settings/applications/tokens/new/).

## Connect Zenodo

Zenodo supports 2 connection methods. The setup screen opens on **Connect Zenodo** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Zenodo**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Connect Zenodo** — Connect immediately to Zenodo's public open-research REST API with no sign-in or API key required. Connects to `https://zenodo.org/api`.
- **Connect with personal access token** — Use a Zenodo personal access token (`Authorization: Bearer <token>`) for higher authenticated rate limits on read-only queries. Connects to `https://zenodo.org/api`.

## What agents can do

Paperclip provides 6 Zenodo actions:

- **Read** — `zenodo_search_records`, `zenodo_get_record`, `zenodo_search_communities`, `zenodo_get_community`, `zenodo_list_community_records`, and `zenodo_search_licenses`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Zenodo, search for recent publications on "agentic workflows" and summarize the top three results with links.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/zenodo/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Zenodo documentation](https://developers.zenodo.org/)
