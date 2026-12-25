---
paperclip_version: v2026.1221.0
seo_title: Shodan Connector
seo_description: Internet host intelligence. Agents look up hosts, resolve DNS and reverse DNS, list crawled ports and protocols, and check API credits.
---

# Shodan

Internet host intelligence. Agents look up hosts, resolve DNS and reverse DNS, list crawled ports and protocols, and check API credits.

## Before you connect

- A Shodan account with access to the resources you want agents to use.
- For key-based setup, **Shodan API Key** from [Shodan](https://account.shodan.io/).

## Connect Shodan

1. Open **Plugins**, select **Shodan**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Shodan API Key** and select **Connect**.

Open your Shodan Account Overview (https://account.shodan.io/), copy your API Key, and paste it here. Paperclip stores the key in its encrypted vault.

Paperclip connects to `https://api.shodan.io`.

## What agents can do

Paperclip classifies Shodan's tools by risk level:

- **Read** — `shodan_get_api_info`, `shodan_dns_resolve`, `shodan_dns_reverse`, `shodan_list_ports`, `shodan_list_protocols`, and `shodan_get_host`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Shodan, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/shodan/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Shodan documentation](https://developer.shodan.io/api)
