---
paperclip_version: v2026.1221.0
seo_title: SEC EDGAR Connector
seo_description: US public company filings. Agents look up companies, read filings and XBRL financial facts, and search filings.
---

# SEC EDGAR

US public company filings. Agents look up companies, read filings and XBRL financial facts, and search filings.

## Before you connect

- No SEC EDGAR account or API key is required. This connector reads from SEC EDGAR's public API.
- Account or instance details when prompted: **Contact email (optional)** (optional).

## Connect SEC EDGAR

1. Open **Plugins**, select **SEC EDGAR**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

SEC EDGAR APIs are public and require no API key. Optionally provide a contact email for the SEC-required User-Agent header under Advanced settings.

Paperclip connects to `https://data.sec.gov`.

## What agents can do

Paperclip classifies SEC EDGAR's tools by risk level:

- **Read** — `sec_edgar_lookup_ticker`, `sec_edgar_get_company_submissions`, `sec_edgar_get_company_concept`, `sec_edgar_get_xbrl_frame`, and `sec_edgar_search_filings`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from SEC EDGAR and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using SEC EDGAR, fetch the latest public summary data for a ticker or symbol and report the key figures without making any changes.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/sec-edgar/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [SEC EDGAR documentation](https://www.sec.gov/search-filings/edgar-application-programming-interfaces)
