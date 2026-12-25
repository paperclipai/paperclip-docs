---
paperclip_version: v2026.1221.0
seo_title: WhoisXML API Connector
seo_description: WHOIS records, DNS records, domain availability, and credit balance. Connect with an API key and set per-action permissions in Paperclip.
---

# WhoisXML API

WHOIS records, DNS records, domain availability, and credit balance.

## Before you connect

- A WhoisXML API account with access to the resources you want agents to use.
- For key-based setup, **API key** from [WhoisXML API](https://user.whoisxmlapi.com/products).

## Connect WhoisXML API

1. Open **Plugins**, select **WhoisXML API**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API key** and select **Connect**.

Copy your API key from the [WhoisXML API Dashboard](https://user.whoisxmlapi.com/products). Paperclip connects over HTTPS for read-only WHOIS, DNS, domain availability, and credit balance lookups.

Paperclip connects to `https://www.whoisxmlapi.com`.

## What agents can do

Paperclip classifies WhoisXML API's tools by risk level:

- **Read** — `whoisxml_check_availability`, `whoisxml_get_balance`, `whoisxml_lookup_dns`, and `whoisxml_lookup_whois`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using WhoisXML API, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/whoisxml/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [WhoisXML API documentation](https://whois.whoisxmlapi.com/documentation/making-requests)
