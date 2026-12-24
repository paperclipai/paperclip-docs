---
paperclip_version: v2026.1221.0
seo_title: Browserbase Connector
seo_description: Projects, usage, and headless browser sessions. Agents launch and release remote browser sessions. Set up access and per-action permissions in Paperclip.
---

# Browserbase

Projects, usage, and headless browser sessions. Agents launch and release remote browser sessions.

## Before you connect

- A Browserbase account with access to the resources you want agents to use.
- For key-based setup, **Browserbase API Key** from [Browserbase](https://www.browserbase.com/settings).

## Connect Browserbase

1. Open **Plugins**, select **Browserbase**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Browserbase API Key** and select **Connect**.

Open your Browserbase Dashboard, navigate to Settings -> API Keys, and copy your API key (`bb_live_...`). Paperclip stores the key in its encrypted vault and authenticates requests with the `X-BB-API-Key` header.

Paperclip connects to `https://api.browserbase.com/v1`.

## What agents can do

Paperclip provides 9 Browserbase actions:

- **Read** — `browserbase_list_projects`, `browserbase_get_project`, `browserbase_get_project_usage`, `browserbase_list_sessions`, `browserbase_get_session`, `browserbase_get_session_logs`, and `browserbase_get_session_debug`.
- **Write** — `browserbase_create_session` and `browserbase_update_session`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Browserbase, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/browserbase/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Browserbase documentation](https://docs.browserbase.com/reference/api/overview)
