---
paperclip_version: v2026.1221.0
seo_title: Cal.com Connector
seo_description: Event types, availability schedules, and bookings. Agents can create, reschedule, and cancel bookings. Set up access and per-action permissions in Paperclip.
---

# Cal.com

Event types, availability schedules, and bookings. Agents can create, reschedule, and cancel bookings.

> **Warning:** A Cal.com account (Free or paid). Write tools can create, reschedule, and cancel bookings and event types.

## Before you connect

- A Cal.com account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Cal.com

1. Open **Plugins**, select **Cal.com**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Cal.com.

Sign in to Cal.com and approve access. Agents can inspect availability, manage event types, and create or reschedule bookings in your authorized Cal.com account.

Paperclip connects to `https://mcp.cal.com/mcp`.

## What agents can do

Paperclip classifies Cal.com's tools by risk level:

- **Read** — 54 actions, including `describe_api_operation`, `find_api_operation`, `get_app_link`, `get_attribute_options`, `get_availability`, `get_booking`, `get_booking_attendee`, `get_booking_attendees`, `get_booking_routing_trace`, `get_bookings`, and 44 more.
- **Write** — 36 actions, including `add_booking_attendee`, `add_contact`, `add_contact_tag`, `assign_attribute_to_user`, `book_online`, `calculate_routing_form_slots`, `call_api_operation`, `call_business_to_book`, `confirm_booking`, `confirm_booking_seats`, and 26 more.
- **Destructive** — `cancel_booking`, `delete_event_type`, `delete_org_membership`, `delete_schedule`, `delete_team_membership`, `edit_routing_form_fields`, `edit_routing_form_routes`, `remove_contact`, and `unassign_attribute_from_user`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Cal.com, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/cal-com/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Cal.com documentation](https://cal.com/docs/developing/guides/mcp)
