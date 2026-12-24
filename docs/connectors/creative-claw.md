---
paperclip_version: v2026.1221.0
seo_title: Creative Claw Connector
seo_description: AI media. Agents generate and edit images, video, and audio, and manage characters, themes, films, and library assets.
---

# Creative Claw

AI media. Agents generate and edit images, video, and audio, and manage characters, themes, films, and library assets. Generation spends Creative Claw credits; buying credits and deleting assets, characters, or themes are marked destructive.

> **Warning:** Generating images, video, and speech spends Creative Claw account credits, and purchase_credits or delete actions affect billing and saved library assets.

## Before you connect

- A Creative Claw account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Creative Claw

1. Open **Plugins**, select **Creative Claw**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Creative Claw.

Sign in to Creative Claw in your browser (via Clerk OAuth 2.1 with PKCE S256 and DCR). Only the profile and email scopes are requested because Creative Claw's Clerk OAuth rejects openid for dynamically registered MCP clients.

Paperclip connects to `https://app.creativeclaw.co/mcp`.

## What agents can do

Paperclip classifies Creative Claw's tools by risk level:

- **Read** — 16 actions, including `check_job`, `find_workflows`, `get_credits_balance`, `get_credits_link`, `get_film_project`, `get_model_params`, `get_theme`, `get_workflow`, `list_characters`, `list_film_projects`, and 6 more.
- **Write** — 37 actions, including `add_subtitles`, `assemble_film`, `clone_voice`, `compare_models`, `confirm_upload`, `create_character`, `create_film_project`, `create_template`, `crop_image`, `extract_frames`, and 27 more.
- **Destructive** — `delete_asset`, `delete_character`, `delete_theme`, and `purchase_credits`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Creative Claw, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/creative-claw/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Creative Claw documentation](https://creativeclaw.co/developers/)
