---
paperclip_version: v2026.1221.0
seo_title: Open PageRank Connector
seo_description: Domain rank scores, for one domain or many. Connect with an API key and set per-action permissions in Paperclip.
---

# Open PageRank

Domain rank scores, for one domain or many.

## Before you connect

- A Open PageRank account with access to the resources you want agents to use.
- For key-based setup, **Open PageRank API Key** from [Open PageRank](https://keywordseverywhere.com/account/openpagerank).

## Connect Open PageRank

1. Open **Plugins**, select **Open PageRank**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Open PageRank API Key** and select **Connect**.

Open your Keywords Everywhere Open PageRank account page (https://keywordseverywhere.com/account/openpagerank), ensure your server IP is allowlisted if required, copy your v1 API key, and paste it here. Paperclip stores the key in its encrypted vault and sends it via `Authorization: Bearer`.

Paperclip connects to `https://openpagerank.keywordseverywhere.com/v1`.

## What agents can do

Paperclip classifies Open PageRank's tools by risk level:

- **Read** — `opr_get_domain_rank` and `opr_bulk_domain_ranks`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Open PageRank, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/open-pagerank/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Open PageRank documentation](https://openpagerank.keywordseverywhere.com/)
