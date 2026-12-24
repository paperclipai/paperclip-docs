---
paperclip_version: v2026.1221.0
seo_title: Buttondown Connector
seo_description: Newsletters, subscribers, tags, and emails. Agents add subscribers and draft newsletter issues. Set up access and per-action permissions in Paperclip.
---

# Buttondown

Newsletters, subscribers, tags, and emails. Agents add subscribers and draft newsletter issues.

> **Warning:** Your Buttondown API key grants access to subscribers, emails, and tags for the connected newsletter. Discovered read and write actions start Allowed; switch any action to Ask first or Off on the Permissions screen, and newly added tools are quarantined until reviewed.

## Before you connect

- A Buttondown account with access to the resources you want agents to use.
- For key-based setup, **Buttondown API key** from [Buttondown](https://buttondown.com/settings/api).

## Connect Buttondown

1. Open **Plugins**, select **Buttondown**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Buttondown API key** and select **Connect**.

Copy your API key from Buttondown under Settings → API (https://buttondown.com/settings/api), then paste it here. Paperclip stores it in the vault and sends it to https://api.buttondown.com/v1.

Paperclip connects to `https://api.buttondown.com/v1`.

## What agents can do

Paperclip classifies Buttondown's tools by risk level:

- **Read** — `buttondown_list_newsletters`, `buttondown_list_subscribers`, `buttondown_get_subscriber`, `buttondown_list_emails`, `buttondown_get_email`, and `buttondown_list_tags`.
- **Write** — `buttondown_create_subscriber` and `buttondown_create_draft_email`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Buttondown, list my recent campaigns or subscriber lists and summarize their status. Do not send or modify any messages.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/buttondown/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Buttondown documentation](https://docs.buttondown.com/api-introduction)
