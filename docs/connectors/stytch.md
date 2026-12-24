---
paperclip_version: v2026.1221.0
seo_title: Stytch Connector
seo_description: B2B organizations and members. Agents search them and create organizations and members. Connect with an API key and set per-action permissions in Paperclip.
---

# Stytch

B2B organizations and members. Agents search them and create organizations and members.

## Before you connect

- A Stytch account with access to the resources you want agents to use.
- For key-based setup, **Project Secret** from [Stytch](https://stytch.com/dashboard/api-keys).
- Account or instance details when prompted: **Project ID**.

## Connect Stytch

1. Open **Plugins**, select **Stytch**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Project ID** and paste your credential into **Project Secret**, then select **Connect**.

Inspect and provision Stytch B2B organizations and members using your Stytch Project ID and vaulted Secret.

Paperclip connects to `https://api.stytch.com`.

## What agents can do

Paperclip classifies Stytch's tools by risk level:

- **Read** — `stytch_search_organizations`, `stytch_get_organization`, `stytch_search_members`, and `stytch_get_member`.
- **Write** — `stytch_create_organization` and `stytch_create_member`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Stytch, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/stytch/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Stytch documentation](https://stytch.com/docs/b2b/api/overview)
