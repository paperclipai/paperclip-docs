---
paperclip_version: v2026.1221.0
seo_title: You.com Inference Router Connector
seo_description: Run models available to your You.com account through the Inference Router. Connect with an API key in Paperclip.
---

# You.com Inference Router

Run models available to your You.com account through the Inference Router.

## Before you connect

- A You.com Inference Router account with access to the resources you want agents to use.
- For key-based setup, **API key** from your You.com Inference Router account settings.

## Connect You.com Inference Router

1. Open **Plugins**, select **You.com Inference Router**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **API key** and select **Connect**.

Use your personal account or an explicitly shared company account.

## How Paperclip uses this connection

You.com Inference Router is a model provider, not an agent tool. It stores the credential Paperclip uses to run compatible models and publishes no tool actions to the **Permissions** tab. After connecting, select this account on any compatible agent.

## Choose access

Choose whether this connection is personal or shared with your company, and which agents may use it. See [How connector access works](access-model.md).

## Try it

```txt
Reply with the single word: ready
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/youcom-inference/)
- [How connector access works](access-model.md)
- [Check AI usage](ai-usage.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
