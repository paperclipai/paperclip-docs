---
paperclip_version: v2026.1221.0
seo_title: ngrok Connector
seo_description: Reserved domains, endpoints, tunnels, and tunnel sessions. Agents manage IP policies. Connect with an API key and set per-action permissions in Paperclip.
---

# ngrok

Reserved domains, endpoints, tunnels, and tunnel sessions. Agents manage IP policies.

## Before you connect

- A ngrok account with access to the resources you want agents to use.
- For key-based setup, **ngrok API key** from [ngrok](https://dashboard.ngrok.com/api).

## Connect ngrok

1. Open **Plugins**, select **ngrok**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **ngrok API key** and select **Connect**.

Create an API key in the ngrok Dashboard (`https://dashboard.ngrok.com/api`) and paste it here. Paperclip sends `ngrok-version: 2` automatically and stores the key in the encrypted vault.

Paperclip connects to `https://api.ngrok.com`.

## What agents can do

Paperclip provides 11 ngrok actions:

- **Read** — `ngrok_list_reserved_domains`, `ngrok_get_reserved_domain`, `ngrok_list_endpoints`, `ngrok_get_endpoint`, `ngrok_list_tunnels`, `ngrok_list_tunnel_sessions`, and `ngrok_list_ip_policies`.
- **Write** — `ngrok_create_ip_policy`, `ngrok_update_ip_policy`, `ngrok_create_ip_policy_rule`, and `ngrok_update_reserved_domain`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using ngrok, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/ngrok/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [ngrok documentation](https://ngrok.com/docs/api/)
