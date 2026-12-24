---
paperclip_version: v2026.1221.0
seo_title: Dropbox Files Connector
seo_description: Connect Dropbox with an app access token so agents can browse, search, organize, and share your files and folders, with each action set by you.
---

# Dropbox

Agents can work with Dropbox: browse, search, organize, and share files and folders.

## Before you connect

- A Dropbox account and an access token from a Scoped Access app in the [Dropbox App Console](https://www.dropbox.com/developers/apps). The setup screen asks for a token with `account_info.read`, `files.metadata.read`, `files.metadata.write`, `files.content.read`, `files.content.write`, and `sharing.write`.

## Connect Dropbox

1. Open **Plugins** and select **Dropbox**.
2. Paste the token into the **Your Dropbox key** field. **Where do I find this?** opens the Dropbox App Console.
3. Select **Connect**.

An access token is the only method. Paperclip sends agents' requests to `https://api.dropboxapi.com/2`.

## What agents can do

Paperclip offers eight Dropbox actions:

- **Read** — `dropbox_get_current_account`, `dropbox_get_space_usage`, `dropbox_list_folder`, `dropbox_search_files`, and `dropbox_get_metadata`.
- **Write** — `dropbox_create_folder`, `dropbox_move_file`, and `dropbox_create_shared_link`.

`dropbox_move_file` also renames, and `dropbox_create_shared_link` creates a link to a file or folder. Consider setting both to **Ask first**.

## Choose access

Set what agents may do with each action on **Permissions**. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Dropbox, list the files in my /Reports folder and tell me which one changed most recently. Do not move, rename, or share anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/dropbox/)
- [Box](box.md) — enterprise file storage.
- [Google Drive](google-drive.md) — Google's file storage.
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Dropbox HTTP API documentation](https://www.dropbox.com/developers/documentation/http/documentation)
