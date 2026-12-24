---
paperclip_version: v2026.1221.0
seo_title: Short.io Connector
seo_description: Branded short links and domains. Agents create, update, and archive links. Connect with an API key and set per-action permissions in Paperclip.
---

# Short.io

Branded short links and domains. Agents create, update, and archive links.

## Before you connect

- A Short.io account with access to the resources you want agents to use.
- For key-based setup, **Short.io Secret API key** from [Short.io](https://app.short.io/settings/integrations/api-key).

## Connect Short.io

1. Open **Plugins**, select **Short.io**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Short.io Secret API key** and select **Connect**.

Create a Secret API key in Short.io Integrations & API -> Create API Key. Paperclip invokes only reviewed domain/link read, create, update, and archive endpoints; permanent deletion is excluded in v1.

Paperclip connects to `https://api.short.io`.

## What agents can do

Paperclip classifies Short.io's tools by risk level:

- **Read** — `short_io_list_domains`, `short_io_list_links`, `short_io_expand_link`, and `short_io_get_link_by_original_url`.
- **Write** — `short_io_create_link`, `short_io_update_link`, and `short_io_archive_link`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Short.io, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/short-io/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Short.io documentation](https://developers.short.io/reference/introduction)
