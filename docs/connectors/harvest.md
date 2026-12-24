---
paperclip_version: v2026.1221.0
seo_title: Harvest Connector
seo_description: Time tracking. Agents read clients, projects, tasks, and time entries, create time entries, and stop timers. Manage agent access and permissions in Paperclip.
---

# Harvest

Time tracking. Agents read clients, projects, tasks, and time entries, create time entries, and stop timers.

## Before you connect

- A Harvest account with access to the resources you want agents to use.
- For key-based setup, **Personal Access Token** from [Harvest](https://id.getharvest.com/developers).
- Account or instance details when prompted: **Account ID**.

## Connect Harvest

1. Open **Plugins**, select **Harvest**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Account ID** and paste your credential into **Personal Access Token**, then select **Connect**.

Create a Personal Access Token at [Harvest Developers](https://id.getharvest.com/developers) and copy both the token and your numeric Account ID. Paperclip stores the token in its encrypted vault and sends `Authorization: Bearer <token>` with `Harvest-Account-Id: <accountId>` on every API request.

Paperclip connects to `https://api.harvestapp.com/v2`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Harvest, inspect my connected workspace and summarize the top five items it can see. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/harvest/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Harvest documentation](https://help.getharvest.com/api-v2/)
