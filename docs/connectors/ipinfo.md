---
paperclip_version: v2026.1221.0
seo_title: IPinfo Connector
seo_description: IP geolocation, hostnames, and ASN details, for one address or a batch. Connect with an API key and set per-action permissions in Paperclip.
---

# IPinfo

IP geolocation, hostnames, and ASN details, for one address or a batch.

## Before you connect

- A IPinfo account with access to the resources you want agents to use.
- For key-based setup, **Your IPinfo API token** from [IPinfo](https://ipinfo.io/account/token).

## Connect IPinfo

1. Open **Plugins**, select **IPinfo**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Your IPinfo API token** and select **Connect**.

Copy your API token from the IPinfo dashboard under Token. Paperclip stores the token in the encrypted vault and attaches it via Authorization: Bearer.

Paperclip connects to `https://ipinfo.io`.

## What agents can do

Paperclip classifies IPinfo's tools by risk level:

- **Read** — `ipinfo_get_account`, `ipinfo_lookup_ip`, `ipinfo_get_current_ip`, and `ipinfo_batch_lookup`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using IPinfo, run a single read-only lookup for example.com and summarize the returned metadata.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/ipinfo/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [IPinfo documentation](https://ipinfo.io/developers)
