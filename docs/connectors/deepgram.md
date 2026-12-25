---
paperclip_version: v2026.1221.0
seo_title: Deepgram Connector
seo_description: Transcribe audio from a URL, analyse text for summaries, sentiment, topics, and intents, and inspect projects, models, usage, and balances.
---

# Deepgram

Transcribe audio from a URL, analyse text for summaries, sentiment, topics, and intents, and inspect projects, models, usage, and balances.

## Before you connect

- A Deepgram account with access to the resources you want agents to use.
- For key-based setup, **Deepgram API key** from [Deepgram](https://console.deepgram.com/).

## Connect Deepgram

1. Open **Plugins**, select **Deepgram**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Deepgram API key** and select **Connect**.

Paste your Deepgram API key below. Paperclip validates the key against `https://api.deepgram.com/v1/projects` using `Authorization: Token <key>`.

Paperclip connects to `https://api.deepgram.com/v1`.

## What agents can do

Paperclip provides 8 Deepgram actions:

- **Read** — `deepgram_list_projects`, `deepgram_list_models`, `deepgram_get_project_balances`, `deepgram_get_project_usage`, `deepgram_list_requests`, and `deepgram_analyze_text`.
- **Write** — `deepgram_transcribe_url` and `deepgram_update_project`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Deepgram, list or search for recent items in my workspace and report their titles and status. Do not create, publish, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/deepgram/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Deepgram documentation](https://developers.deepgram.com/reference/deepgram-api-overview)
