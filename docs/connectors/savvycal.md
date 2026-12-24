---
paperclip_version: v2026.1221.0
seo_title: SavvyCal Connector
seo_description: Scheduling links and meetings. Agents read links and events and book events. Connect with an API key and set per-action permissions in Paperclip.
---

# SavvyCal

Scheduling links and meetings. Agents read links and events and book events.

## Before you connect

- A SavvyCal account with access to the resources you want agents to use.
- For key-based setup, **Personal Access Token** from [SavvyCal](https://savvycal.com/).

## Connect SavvyCal

1. Open **Plugins**, select **SavvyCal**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Personal Access Token** and select **Connect**.

Create a Personal Access Token in [SavvyCal Settings](https://savvycal.com/). Paperclip connects over HTTPS to `https://api.savvycal.com` for scheduling links and meeting management.

Paperclip connects to `https://api.savvycal.com`.

## What agents can do

Paperclip classifies SavvyCal's tools by risk level:

- **Read** — `savvycal_get_link`, `savvycal_get_me`, `savvycal_list_events`, and `savvycal_list_links`.
- **Write** — `savvycal_create_event`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using SavvyCal, list my active event types and upcoming bookings for this week. Do not create, reschedule, or cancel anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/savvycal/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [SavvyCal documentation](https://developers.savvycal.com/)
