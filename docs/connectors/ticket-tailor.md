---
paperclip_version: v2026.1221.0
seo_title: Ticket Tailor Connector
seo_description: Events, ticket types, orders, issued tickets, and check-ins. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Ticket Tailor

Events, ticket types, orders, issued tickets, and check-ins.

## Before you connect

- A Ticket Tailor account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Ticket Tailor

1. Open **Plugins**, select **Ticket Tailor**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Ticket Tailor.

Connect Ticket Tailor in your browser via OAuth 2.0. Ticket Tailor's hosted authorization prompt asks for a Ticket Tailor API key, which you can generate in your [Ticket Tailor API settings](https://app.tickettailor.com/api).

Paperclip connects to `https://mcp.tickettailor.ai/mcp`.

## What agents can do

Paperclip classifies Ticket Tailor's tools by risk level:

- **Read** — 21 actions, including `check_ins_get`, `checkout_form_elements_get`, `checkout_forms_get`, `discounts_get`, `event_occurrences_get`, `event_series_get`, `events_get`, `holds_get`, `issued_memberships_get`, `issued_tickets_get`, and 11 more.
- **Write** — 13 actions, including `bundle_create`, `check_in_create`, `discount_create`, `event_management`, `event_series_duplicate`, `hold_create`, `issued_membership_create`, `issued_membership_redemption_create`, `issued_ticket_create`, `membership_type_create`, and 3 more.
- **Destructive** — 31 actions, including `bundle_delete`, `bundle_update`, `checkout_form_element_update`, `discount_delete`, `discount_update`, `event_occurrence_delete`, `event_occurrence_update`, `event_series_delete`, `event_series_status_change`, `event_series_update`, and 21 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Ticket Tailor, list my active projects or open items and summarize the five most recently updated ones. Do not create or change anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/ticket-tailor/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Ticket Tailor documentation](https://developers.tickettailor.com/docs/mcp/authentication/)
