---
paperclip_version: v2026.1221.0
seo_title: urlscan.io Connector
seo_description: Web page scans. Agents search past scans, read results, and submit URLs for scanning. Connect with an API key and set per-action permissions in Paperclip.
---

# urlscan.io

Web page scans. Agents search past scans, read results, and submit URLs for scanning.

> **Warning:** Submitted URLs are fetched by urlscan.io's remote scanners and public scans are visible to all users. Pre-dispatch validation blocks non-HTTP(S), credentialed, localhost/local/internal hostnames, and private/reserved IP-literal URLs.

## Before you connect

- A urlscan.io account with access to the resources you want agents to use.
- For key-based setup, **urlscan.io API key** from [urlscan.io](https://urlscan.io/user/profile/).

## Connect urlscan.io

1. Open **Plugins**, select **urlscan.io**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **urlscan.io API key** and select **Connect**.

Enter your urlscan.io API key. Paperclip verifies access with GET /api/v1/search/?q=domain:example.com&size=1 and defaults all 3 tools (2 read, 1 write) to Allowed; narrow write permissions anytime on Permissions.

Paperclip connects to `https://urlscan.io/api/v1`.

## What agents can do

Paperclip classifies urlscan.io's tools by risk level:

- **Read** — `urlscan_search` and `urlscan_get_result`.
- **Write** — `urlscan_submit_scan`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using urlscan.io, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/urlscan/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [urlscan.io documentation](https://urlscan.io/docs/api/)
