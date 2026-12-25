---
paperclip_version: v2026.1221.0
seo_title: Greptile Connector
seo_description: AI code review. Agents find repositories, start Greptile reviews of a diff, two pushed commits, or an open pull request, and read the results and findings.
---

# Greptile

AI code review. Agents find repositories, start Greptile reviews of a diff, two pushed commits, or an open pull request, and read the results and findings. Connecting over MCP, by signing in or with an organization API key, also reaches review comments, custom rules, and knowledge bases.

> **Warning:** The Greptile API is in beta. Greptile can change routes and fields before general availability. Greptile API keys created in the dashboard have the ADMIN role for their organization, and reviews are attributed to the admin who created the key.

## Before you connect

- A Greptile account with access to the resources you want agents to use.
- For key-based setup, **Greptile API key** from [Greptile](https://app.greptile.com/settings/api-keys).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Greptile

Greptile supports 3 connection methods. The setup screen opens on **Use the Greptile API** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Greptile**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use the Greptile API** — Run Greptile code reviews on diffs, pushed commits, or open merge requests and read their findings through Greptile's REST API v1 with an organization API key. Connects to `https://api.greptile.com/v1`.
- **Sign in with Greptile** — Use browser sign-in so agents act with your own Greptile account and role across every organization you belong to. Connects to `https://api.greptile.com/mcp`.
- **Use an organization API key** — Use a Greptile organization API key for a shared connection that is bound to one organization. Connects to `https://api.greptile.com/mcp`.

## What agents can do

Paperclip classifies Greptile's tools by risk level:

- **Read** — 30 actions, including `get_analytics_overview`, `get_code_review`, `get_custom_rule`, `get_knowledge_base_document`, `get_me`, `get_merge_request`, `get_repository`, `get_review_settings`, `greptile_get_code_review`, `greptile_get_repository`, and 20 more.
- **Write** — `create_custom_rule`, `create_invitation`, and `greptile_create_code_review`.
- **Destructive** — `create_code_review`, `delete_custom_rule`, `delete_invitation`, `update_custom_rule`, and `update_review_settings`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Write and destructive actions start on **Ask first** for new Greptile connections while read actions are immediately usable. Adjust any action to **Allowed**, **Ask first**, or **Off** on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Greptile, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/greptile/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Greptile documentation](https://www.greptile.com/docs/api-reference/run-a-review)
