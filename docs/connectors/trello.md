---
paperclip_version: v2026.1221.0
seo_title: Trello Boards Connector
seo_description: Connect Trello with a Power-Up API key and token so agents can read boards, lists, and cards, and create, move, and comment on cards for you.
---

# Trello

Agents can work with Trello: read boards, lists, and cards, and create, update, move, and comment on cards.

## Before you connect

- A Trello account and a Power-Up in the [Power-Up Admin Portal](https://trello.com/power-ups/admin). You need two values from it: the Power-Up's 32-character API key and a member API token.

## Connect Trello

1. Open **Plugins** and select **Trello**.
2. Paste the API key into the **Trello Power-Up API key** field.
3. Paste the token into the **Your Trello key** field. **Where do I find this?** opens the Power-Up Admin Portal.
4. Select **Connect**.

An API key and token is the only method. Paperclip sends agents' requests to `https://api.trello.com/1`.

## What agents can do

Paperclip offers ten Trello actions:

- **Read** — `trello_get_me`, `trello_list_boards`, `trello_get_board`, `trello_list_lists`, `trello_list_cards`, and `trello_get_card`.
- **Write** — `trello_create_card`, `trello_update_card`, `trello_move_card`, and `trello_add_comment`.

## Choose access

Set what agents may do with each action on **Permissions**. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Trello, list the cards in the "Doing" list on my Marketing board. Do not create, move, or change any cards.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/trello/)
- [Asana](asana.md) and [Todoist](todoist.md) — other task tools.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Trello REST API documentation](https://developer.atlassian.com/cloud/trello/rest/)
