---
paperclip_version: v2026.1221.0
seo_title: Amplitude Connector
seo_description: Product analytics: events, charts, funnels, cohorts, dashboards, and experiments. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Amplitude

Product analytics: events, charts, funnels, cohorts, dashboards, and experiments.

> **Warning:** An Amplitude account with access to the target organization. The connection inherits the authorizing user's Amplitude project permissions. Event properties, chart notes, and annotations may contain external user data and should be treated as untrusted content.

## Before you connect

- A Amplitude account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Amplitude

1. Open **Plugins**, select **Amplitude**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Amplitude.

Sign in to Amplitude and select your organization to authorize Paperclip. All discovered tools start Allowed and can be narrowed anytime on Permissions.

Paperclip connects to `https://mcp.amplitude.com/mcp`.

## What agents can do

Paperclip classifies Amplitude's tools by risk level:

- **Read** — 25 actions, including `check_feedback_requests`, `get_agent_results`, `get_amp_session_replay_info`, `get_amp_taxonomy`, `get_amp_user_data`, `get_amplitude_agent_analytics_info`, `get_amplitude_charts`, `get_amplitude_context`, `get_data_warehouse_destinations`, `get_from_url`, and 15 more.
- **Write** — `create_group_types`, `manage_amp_entities`, `share_amp_entities`, `use_amplitude_chart_monitors`, and `use_amplitude_cohorts`.
- **Destructive** — 13 actions, including `manage_amp_branches`, `manage_amp_context`, `manage_amp_events`, `manage_amp_properties`, `rename_chart`, `run_amp`, `save_chart_edits`, `use_amp_ai_visibility`, `use_amp_dashboards`, `use_amp_experiments`, and 3 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Amplitude, list the available saved reports or dashboards in my account and summarize the key metrics from the top one. Do not save or modify anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/amplitude/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Amplitude documentation](https://amplitude.com/docs/amplitude-ai/amplitude-mcp)
