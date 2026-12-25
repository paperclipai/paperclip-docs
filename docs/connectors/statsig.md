---
paperclip_version: v2026.1221.0
seo_title: Statsig Connector
seo_description: Feature gates, experiments, dynamic configs, and segments. Agents create and update feature gates. Set up access and per-action permissions in Paperclip.
---

# Statsig

Feature gates, experiments, dynamic configs, and segments. Agents create and update feature gates.

> **Warning:** A Statsig project with a Console API key. Write tools can create or toggle feature gates in the authorized Statsig project.

## Before you connect

- A Statsig account with access to the resources you want agents to use.
- For key-based setup, **Statsig Console API key** from [Statsig](https://console.statsig.com/).

## Connect Statsig

1. Open **Plugins**, select **Statsig**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Statsig Console API key** and select **Connect**.

In Statsig Console, open Project Settings -> Keys & Environments and generate a Console API key (Read-only or Read & Write). Paperclip stores the key in its encrypted vault and authenticates via the STATSIG-API-KEY header.

Paperclip connects to `https://statsigapi.net/console/v1`.

## What agents can do

Paperclip classifies Statsig's tools by risk level:

- **Read** — `statsig_list_gates`, `statsig_get_gate`, `statsig_list_experiments`, `statsig_get_experiment`, `statsig_list_dynamic_configs`, and `statsig_list_segments`.
- **Write** — `statsig_create_gate` and `statsig_update_gate`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Statsig, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/statsig/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Statsig documentation](https://docs.statsig.com/console-api/introduction)
