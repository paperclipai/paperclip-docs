---
paperclip_version: v2026.1221.0
seo_title: E2B Connector
seo_description: Cloud sandboxes and templates. Agents launch sandboxes, set their timeout, and terminate them. Set up access and per-action permissions in Paperclip.
---

# E2B

Cloud sandboxes and templates. Agents launch sandboxes, set their timeout, and terminate them.

## Before you connect

- A E2B account with access to the resources you want agents to use.
- For key-based setup, **E2B API key** from [E2B](https://e2b.dev/dashboard?tab=keys).

## Connect E2B

1. Open **Plugins**, select **E2B**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **E2B API key** and select **Connect**.

In the [E2B Dashboard](https://e2b.dev/dashboard?tab=keys), open **API Keys**, create a key for Paperclip, and paste it below.

Paperclip connects to `https://api.e2b.dev`.

## What agents can do

Paperclip provides 6 E2B actions:

- **Read** — `e2b_list_sandboxes`, `e2b_get_sandbox`, and `e2b_list_templates`.
- **Write** — `e2b_create_sandbox` and `e2b_set_sandbox_timeout`.
- **Destructive** — `e2b_kill_sandbox`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using E2B, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/e2b/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [E2B documentation](https://e2b.dev/docs)
