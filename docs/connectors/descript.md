---
paperclip_version: v2026.1221.0
seo_title: Descript Connector
seo_description: Video and audio editing. Agents search drives and projects, import media, prompt Underlord to edit compositions, and export or publish projects.
---

# Descript

Video and audio editing. Agents search drives and projects, import media, prompt Underlord to edit compositions, and export or publish projects. Imports, Underlord edits, and publishing can use transcription or AI minutes and create public share links.

> **Warning:** Prompting Underlord, importing media, and publishing projects can consume Descript transcription or AI minutes and create public web share links.

## Before you connect

- A Descript account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Descript

1. Open **Plugins**, select **Descript**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Descript.

Sign in to Descript in your browser and select the Drive you want Paperclip to access. Paperclip registers automatically via OAuth 2.1 DCR with PKCE S256 against https://api.descript.com/v2/mcp.

Paperclip connects to `https://api.descript.com/v2/mcp`.

## What agents can do

Paperclip classifies Descript's tools by risk level:

- **Read** — `get_project`, `list_folders`, `list_jobs`, `list_projects`, `search_drive`, and `wait_for_job`.
- **Write** — `cancel_job`, `export_timeline`, `export_transcript`, `file_upload_ui`, `import_drive_media`, `import_media`, `prompt_project_agent`, and `publish_project`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Descript, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/descript/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Descript documentation](https://www.descript.com/api)
