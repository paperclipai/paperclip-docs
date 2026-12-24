---
paperclip_version: v2026.1221.0
seo_title: Suno Connector
seo_description: Music generation. Agents search and download from your Suno library and generate songs, covers, extensions, stems, lyrics, and remasters.
---

# Suno

Music generation. Agents search and download from your Suno library and generate songs, covers, extensions, stems, lyrics, and remasters. Generation uses credits from your Suno plan.

> **Warning:** A Suno account (Free or paid) is required. Audio generation, covers, stems, and remastering consume credits from your Suno plan.

## Before you connect

- A Suno account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Suno

1. Open **Plugins**, select **Suno**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Suno.

Sign in to Suno and approve access. Paperclip registers its own OAuth client automatically, so you do not need to create an API key. Generated tracks are saved to your Suno library and draw from your Suno plan credits.

Paperclip connects to `https://api.suno.com/mcp`.

## What agents can do

Paperclip classifies Suno's tools by risk level:

- **Read** — `account-usage`, `get_credits`, `get_profile`, `get_track`, `library-list`, `library-search`, `list_playlists`, `list_tracks`, and `search_library`.
- **Write** — `generate_music`, `suno_concat`, `suno_cover`, `suno_describe`, `suno_extend`, `suno_generate`, `suno_generate_from_description`, `suno_lyrics`, `suno_remaster`, and `suno_stems`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Suno, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/suno/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Suno documentation](https://suno.com)
