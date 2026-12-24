---
paperclip_version: v2026.1221.0
seo_title: Numverify Connector
seo_description: Phone number validation with carrier and line type, plus supported countries. Connect with an API key and set per-action permissions in Paperclip.
---

# Numverify

Phone number validation with carrier and line type, plus supported countries.

## Before you connect

- A Numverify account with access to the resources you want agents to use.
- For key-based setup, **Numverify API Access Key** from [Numverify](https://numverify.com/dashboard).

## Connect Numverify

1. Open **Plugins**, select **Numverify**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Numverify API Access Key** and select **Connect**.

Open your Numverify Dashboard (https://numverify.com/dashboard), copy your API Access Key, and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://apilayer.net/api`.

## What agents can do

Paperclip classifies Numverify's tools by risk level:

- **Read** — `numverify_validate_phone` and `numverify_list_countries`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Numverify, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/apilayer-numverify/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Numverify documentation](https://numverify.com/documentation)
