---
paperclip_version: v2026.1221.0
seo_title: ActiveCampaign Connector
seo_description: Email marketing and CRM: contacts, lists, tags, campaigns, automations, and deals. Agents create and update contacts, deals, and campaigns, and create lists.
---

# ActiveCampaign

Email marketing and CRM: contacts, lists, tags, campaigns, automations, and deals. Agents create and update contacts, deals, and campaigns, and create lists.

> **Warning:** The connection inherits the authorizing ActiveCampaign user's account permissions across contacts, campaigns, automations, and CRM deals. Contact records, notes, and email content contain external data and should be treated as untrusted content.

## Before you connect

- A ActiveCampaign account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect ActiveCampaign

1. Open **Plugins**, select **ActiveCampaign**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in ActiveCampaign.

Sign in with your ActiveCampaign account name (the subdomain before `.activehosted.com`) to authorize Paperclip via OAuth 2.1 Dynamic Client Registration. Reviewed tools start Allowed for company agents, newly discovered tools are held for review, and per-tool permissions can be narrowed anytime on Permissions.

Paperclip connects to `https://mcp.app-us1.com/http`.

## What agents can do

Paperclip classifies ActiveCampaign's tools by risk level:

- **Read** — 18 actions, including `get_campaign`, `get_campaign_links`, `get_campaign_report_totals`, `get_contact`, `get_contact_list_memberships`, `get_contact_tags`, `get_deal`, `list_automation_contact_runs`, `list_automations`, `list_campaigns`, and 8 more.
- **Write** — `add_tag_to_contact`, `create_deal`, `create_list`, `create_or_update_contact`, `edit_campaign`, `generate_campaign`, and `update_deal`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ActiveCampaign, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/activecampaign/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ActiveCampaign documentation](https://help.activecampaign.com/hc/en-us/articles/21478383431580-Use-the-ActiveCampaign-MCP-server)
