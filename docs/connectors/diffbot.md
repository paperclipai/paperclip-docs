---
paperclip_version: v2026.1221.0
seo_title: Diffbot Connector
seo_description: Knowledge Graph search, organization and person enrichment, and structured extraction from web pages. Set up access and per-action permissions in Paperclip.
---

# Diffbot

Knowledge Graph search, organization and person enrichment, and structured extraction from web pages.

## Before you connect

- A Diffbot account with access to the resources you want agents to use.
- For key-based setup, **Diffbot API token** from [Diffbot](https://app.diffbot.com/dev).

## Connect Diffbot

1. Open **Plugins**, select **Diffbot**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Diffbot API token** and select **Connect**.

Find your API token in the Diffbot Dashboard under Account / API Token (https://app.diffbot.com/dev). Paperclip stores it in its encrypted vault.

Paperclip connects to `https://kg.diffbot.com/kg/v3`.

## What agents can do

Paperclip classifies Diffbot's tools by risk level:

- **Read** — `diffbot_get_account`, `diffbot_search_knowledge_graph`, `diffbot_enhance_entity`, `diffbot_analyze_url`, and `diffbot_extract_article`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Diffbot, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/diffbot/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Diffbot documentation](https://docs.diffbot.com/reference/introduction)
