---
paperclip_version: v2026.1221.0
seo_title: ZeroBounce Connector
seo_description: Validate and score email addresses, guess a domain's email format, check inbox activity, and see credits and API usage.
---

# ZeroBounce

Validate and score email addresses, guess a domain's email format, check inbox activity, and see credits and API usage.

## Before you connect

- A ZeroBounce account with access to the resources you want agents to use.
- For key-based setup, **ZeroBounce API key** from [ZeroBounce](https://www.zerobounce.net/members/API/).

## Connect ZeroBounce

1. Open **Plugins**, select **ZeroBounce**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **ZeroBounce API key** and select **Connect**.

Copy your ZeroBounce API key from ZeroBounce Dashboard -> API. Paperclip invokes only read-only credit, usage, validation, format, activity, and AI scoring endpoints.

Paperclip connects to `https://api.zerobounce.net/v2`.

## What agents can do

Paperclip classifies ZeroBounce's tools by risk level:

- **Read** — `zerobounce_get_credits`, `zerobounce_get_api_usage`, `zerobounce_validate_email`, `zerobounce_guess_email_format`, `zerobounce_get_email_activity`, and `zerobounce_score_email`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ZeroBounce, list the most recent active monitors, alerts, or issues in my account and summarize their status. Do not modify or mute anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/zerobounce/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ZeroBounce documentation](https://www.zerobounce.net/docs/email-validation-api-quickstart/)
