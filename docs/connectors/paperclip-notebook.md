---
paperclip_version: v2026.1221.0
seo_title: Paperclip Notebook Connector
seo_description: Publish, find, and share reports, files, and interactive pages with your Paperclip Cloud account. Set up access and per-action permissions in Paperclip.
---

# Paperclip Notebook

Publish, find, and share reports, files, and interactive pages with your Paperclip Cloud account.

> **Note:** Paperclip Notebook is behind an experimental instance setting (`enablePaperclipNotebook`), which is off by default. An instance administrator must enable it before the connector appears for setup.

## Before you connect

- A Paperclip Notebook account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Paperclip Notebook

1. Open **Plugins**, select **Paperclip Notebook**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Paperclip Notebook.

Connect your Paperclip Cloud account. Assigned agents can read available pages, publish and update your pages, change sharing including making pages public, manage versions, and delete or restore your pages. Manage individual actions in Permissions.

Paperclip connects to `https://notebook.paperclip.app/mcp`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Paperclip Notebook, list my five most recently updated pages and summarize their titles and sharing status. Do not publish or edit anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/paperclip-notebook/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
