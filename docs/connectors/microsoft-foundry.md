---
paperclip_version: v2026.1221.0
seo_title: Microsoft Foundry Connector
seo_description: Connect an Azure Microsoft Foundry project for model inference, hosted agent sandboxes (BYO AKS), and discovering deployed Foundry agents.
---

# Microsoft Foundry

Connect an Azure Microsoft Foundry project for model inference, hosted agent sandboxes (BYO AKS), and discovering deployed Foundry agents.

> **Note:** Microsoft Foundry is behind an experimental instance setting (`enableAzureFoundry`), which is off by default. An instance administrator must enable it before the connector appears for setup.

> **Sandboxes need a plugin.** Paperclip no longer ships the Azure Foundry sandbox provider (`paperclip.azure-foundry-sandbox-provider`). A hosted-agent or BYO AKS sandbox environment needs an installed plugin that provides the `azure-foundry` sandbox driver. When the image's `byoc` distribution plugin takes over that driver, Paperclip moves saved sandbox leases to it at startup and marks the old built-in plugin uninstalled.

## Before you connect

- A Microsoft Foundry account with access to the resources you want agents to use.
- For key-based setup, **Client secret or API key** from your Microsoft Foundry account settings.

## Connect Microsoft Foundry

1. Open **Plugins**, select **Microsoft Foundry**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Client secret or API key** and select **Connect**.

Use your personal account or an explicitly shared company Microsoft Foundry project connection.

## How Paperclip uses this connection

Microsoft Foundry is a model provider, not an agent tool. It stores the credential Paperclip uses to run compatible models and publishes no tool actions to the **Permissions** tab. After connecting, select this account on any compatible agent.

## Choose access

Choose whether this connection is personal or shared with your company, and which agents may use it. See [How connector access works](access-model.md).

## Try it

```txt
Reply with the single word: ready
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/microsoft-foundry/)
- [How connector access works](access-model.md)
- [Check AI usage](ai-usage.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
