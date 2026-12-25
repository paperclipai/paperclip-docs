---
paperclip_version: v2026.1221.0
seo_title: Printify Connector
seo_description: Print-on-demand shops, products, orders, print providers, and blueprints. Agents create and publish products. Control every action on the Permissions tab.
---

# Printify

Print-on-demand shops, products, orders, print providers, and blueprints. Agents create and publish products.

## Before you connect

- A Printify account with access to the resources you want agents to use.
- For key-based setup, **Printify Personal Access Token** from [Printify](https://printify.com/app/account/api).

## Connect Printify

1. Open **Plugins**, select **Printify**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Paste your credential into **Printify Personal Access Token** and select **Connect**.

Open Printify, navigate to Account -> Connections -> Generate Personal Access Token, select the scopes your agents need, and copy the token. Paperclip stores the token in its encrypted vault and authenticates requests with `Authorization: Bearer <token>`.

Paperclip connects to `https://api.printify.com/v1`.

## What agents can do

Paperclip provides 9 Printify actions:

- **Read** — `printify_list_shops`, `printify_list_products`, `printify_get_product`, `printify_list_orders`, `printify_get_order`, `printify_list_print_providers`, and `printify_get_blueprint`.
- **Write** — `printify_create_product` and `printify_publish_product`.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Printify, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/printify/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Printify documentation](https://developers.printify.com/)
