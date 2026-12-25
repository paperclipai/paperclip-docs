---
paperclip_version: v2026.1221.0
seo_title: npm Registry Connector
seo_description: Public npm packages. Agents search packages and read versions, dist-tags, and download counts. Set up access and per-action permissions in Paperclip.
---

# npm Registry

Public npm packages. Agents search packages and read versions, dist-tags, and download counts.

## Before you connect

- No npm Registry account or API key is required. This connector reads from npm Registry's public API.

## Connect npm Registry

1. Open **Plugins**, select **npm Registry**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

No API key or sign-in is required. Paperclip connects directly to the public read-only npm Registry (`https://registry.npmjs.org`) and npm Downloads API (`https://api.npmjs.org`).

Paperclip connects to `https://registry.npmjs.org`.

## What agents can do

Paperclip classifies npm Registry's tools by risk level:

- **Read** — `npm_registry_search_packages`, `npm_registry_get_package_version`, `npm_registry_get_dist_tags`, `npm_registry_get_downloads_point`, and `npm_registry_get_downloads_range`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from npm Registry and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using npm Registry, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/npm-registry/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [npm Registry documentation](https://github.com/npm/registry/blob/main/docs/REGISTRY-API.md)
