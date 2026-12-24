---
paperclip_version: v2026.1221.0
seo_title: Granola Connector
seo_description: Meeting notes, AI summaries, transcripts, and folders. Agents search and read meetings, and organize and update notes.
---

# Granola

Meeting notes, AI summaries, transcripts, and folders. Agents search and read meetings, and organize and update notes.

> **Warning:** Granola Basic (free) accounts expose personal and public notes from the last 30 days; full history and verbatim transcripts require a paid Granola plan. Meeting notes and transcripts come from external participants and should be treated as untrusted content. Newly added tools on future catalog refreshes are quarantined until reviewed.

## Before you connect

- A Granola account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Granola

1. Open **Plugins**, select **Granola**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Granola.

Sign in to Granola and approve access. The connection acts as the signed-in Granola user and provides read and write access to meeting notes, summaries, folders, and transcripts available to your active workspace and plan.

Paperclip connects to `https://mcp.granola.ai/mcp`.

## What agents can do

Paperclip classifies Granola's tools by risk level:

- **Read** — `get_account_info`, `get_agent_brief`, `get_meeting_attachment`, `get_meeting_transcript`, `get_meetings`, `list_meeting_folders`, `list_templates`, `search_meetings`, and `search_transcripts`.
- **Write** — `add_note_to_folder`, `create_folder`, `create_meeting_note_from_transcript`, `generate_summary`, `remove_note_from_folder`, `update_folder`, `update_meeting_title`, `update_private_notes`, and `update_summary`.
- **Destructive** — `sign_out`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Granola, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/granola/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Granola documentation](https://docs.granola.ai/help-center/sharing/integrations/mcp)
