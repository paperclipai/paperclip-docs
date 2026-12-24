---
paperclip_version: v2026.1221.0
seo_title: TinyFish Connector
seo_description: Live web search, page fetching, deep research, datasets, webpage monitors, and browser automations. Set up access and per-action permissions in Paperclip.
---

# TinyFish

Live web search, page fetching, deep research, datasets, webpage monitors, and browser automations. Web automations, deep research, dataset population, and wallet top-ups use TinyFish credits; web automations, dataset population, wallet top-ups, cancellations, and dataset deletion are marked destructive.

> **Warning:** Web automations, deep research, dataset population, and wallet top-ups consume TinyFish account credits.

## Before you connect

- A TinyFish account with access to the resources you want agents to use.
- For key-based setup, **TinyFish API key** from [TinyFish](https://agent.tinyfish.ai).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect TinyFish

TinyFish supports 2 connection methods. The setup screen opens on **Sign in with TinyFish** by default; select **Change** to switch methods.

1. Open **Plugins**, select **TinyFish**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Sign in with TinyFish** — Use browser sign-in for TinyFish's official hosted MCP server via OAuth 2.1 with automatic Dynamic Client Registration. Connects to `https://agent.tinyfish.ai/mcp`.
- **Connect with TinyFish API key** — Connect headlessly to TinyFish's hosted MCP server using a TinyFish API key (`X-API-Key`). Connects to `https://agent.tinyfish.ai/mcp`.

## What agents can do

Paperclip classifies TinyFish's tools by risk level:

- **Read** — 19 actions, including `batch_status`, `fetch_content`, `get_dataset`, `get_dataset_rows`, `get_deep_research`, `get_monitor`, `get_run`, `get_search_usage`, `get_wallet`, `guide_next_step`, and 9 more.
- **Write** — 12 actions, including `create_browser_session`, `create_dataset`, `create_monitor`, `create_profile`, `pause_monitor`, `resume_monitor`, `run_deep_research`, `run_deep_research_async`, `run_monitor`, `save_profile_setup_session`, and 2 more.
- **Destructive** — 12 actions, including `batch_cancel`, `cancel_dataset_run`, `cancel_deep_research`, `cancel_monitor`, `cancel_profile_setup_session`, `cancel_run`, `close_browser_session`, `delete_dataset`, `populate_dataset`, `run_web_automation`, and 2 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using TinyFish, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/tinyfish/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [TinyFish documentation](https://agent.tinyfish.ai)
