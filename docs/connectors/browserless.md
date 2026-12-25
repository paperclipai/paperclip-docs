---
paperclip_version: v2026.1221.0
seo_title: Browserless Connector
seo_description: Headless Chromium. Agents render JavaScript-heavy pages, scrape elements, and capture screenshots and PDFs. Manage agent access and permissions in Paperclip.
---

# Browserless

Headless Chromium. Agents render JavaScript-heavy pages, scrape elements, and capture screenshots and PDFs.

> **Warning:** Each render consumes units from your Browserless plan quota. Pre-dispatch validation blocks non-HTTP(S), credentialed, localhost/local/internal hostnames, and private/reserved IP-literal URLs.

## Before you connect

- A Browserless account with access to the resources you want agents to use.
- For key-based setup, **Browserless API token** from [Browserless](https://www.browserless.io/account/home).

## Connect Browserless

1. Open **Plugins**, select **Browserless**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Browserless API token** and select **Connect**.

Enter your Browserless API token. Paperclip verifies access with a lightweight inline HTML render and defaults all 4 read-only tools to Allowed.

Paperclip connects to `https://production-sfo.browserless.io`.

## What agents can do

Paperclip classifies Browserless's tools by risk level:

- **Read** — `browserless_get_content`, `browserless_scrape`, `browserless_screenshot`, and `browserless_generate_pdf`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Browserless, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/browserless/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Browserless documentation](https://docs.browserless.io/rest-apis/intro)
