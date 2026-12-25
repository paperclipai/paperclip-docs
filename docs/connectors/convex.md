---
paperclip_version: v2026.1221.0
seo_title: Convex Connector
seo_description: Tables, schemas, functions, and environment variables of a Convex deployment. Agents run queries, mutations, and actions.
---

# Convex

Tables, schemas, functions, and environment variables of a Convex deployment. Agents run queries, mutations, and actions.

> **Warning:** A Convex Deploy Key grants administrative access to run queries, mutations, actions, and manage environment variables on the targeted deployment.

## Before you connect

- A Convex account with access to the resources you want agents to use.
- For key-based setup, **Convex Deploy Key** from [Convex](https://dashboard.convex.dev/).
- Account or instance details when prompted: **Convex deployment name**.

## Connect Convex

1. Open **Plugins**, select **Convex**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Fill in **Convex deployment name** and paste your credential into **Convex Deploy Key**, then select **Connect**.

Enter your Convex deployment name (the subdomain from `https://<deployment>.convex.cloud`) and paste a Deploy Key from Convex Dashboard → Settings → URL & Deploy Key. Paperclip stores the Deploy Key in its encrypted vault. All discovered tools start Allowed and can be narrowed anytime on Permissions.

Paperclip connects to `https://{deployment}.convex.cloud`.

## Choose access

Set which agents may use this connection and adjust individual action permissions (**Allowed**, **Ask first**, or **Off**) on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Convex, inspect my connected workspace and summarize the top five items it can see. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/convex/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Convex documentation](https://docs.convex.dev/http-api/)
