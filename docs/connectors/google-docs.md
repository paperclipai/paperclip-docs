---
paperclip_version: v2026.1117.0
seo_title: Google Docs Connector
seo_description: Let agents read Google Docs documents and optionally update them. Capability groups, document scope, what editing covers, a read test, and troubleshooting.
---

# Google Docs

> **Warning:** **Google verification pending.** Paperclip has not yet completed Google app verification. You may see an unverified-app warning during authorization. If Google offers an **Advanced** option to continue to Paperclip, you can choose to proceed after reviewing the requested access. This option is not available for every account; Workspace administrator restrictions and other Google access requirements still apply. Contact [support@paperclip.ing](mailto:support@paperclip.ing) if you cannot connect.

> **Note:** This connector is no longer listed on the **Plugins** page for new setup; it appears there only when you have a saved connection to it, which keeps running unchanged. For a new Google account, use [Google Workspace](google-workspace.md) if your instance has [turned it on](google-workspace.md#turn-on-the-built-in-connector); otherwise connect the Google app through Composio or Arcade. An agent that needs this service can still ask you for it with a connection card on its task.

Agents can read the text and structure of Google Docs documents, and on an editing connection update them.

> **Warning:** Google Docs needs Google Workspace Developer Preview registration before it will authorize. Google must register the Workspace email that signs in, and the Cloud project that owns the OAuth client if you bring your own. Apply first at [Google Workspace Developer Preview](https://developers.google.com/workspace/preview).

## Before you connect

- A Google Workspace account that can already open the documents you want agents to use.
- Developer Preview registration for that account, confirmed by Google.
- On your own Paperclip server, you need your own Google OAuth client, because Paperclip-managed Google sign-in works only on Paperclip Cloud. Enable the **Drive API**, **Docs API**, and **Docs MCP API** on its Cloud project. [Set up your own Google OAuth app](google-setup.md) is the complete procedure — do it before you start here.

## Pick a capability group

| Group | What agents can do | Scopes requested |
| --- | --- | --- |
| **Read only** | Read document text and structure | `documents.readonly` |
| **Read & edit** | The above, plus update a document | `documents` |

Neither group asks for Google Drive access. On Paperclip Cloud, if a connection that uses Paperclip's own Google app stops working, select **Reconnect** to sign in again with the scopes above. A connection using your own OAuth app keeps the grant it has until you reconnect it.

The group is fixed for the life of the connection.

## Connect Google Docs

1. Start from the connection card an agent posts on its task (**Plugins** lists **Google Docs** only while you have a saved connection to it).
2. Read the access line above the main button. It says who the connection signs in as and which agents can use it. To pick a different identity, narrow the agents, or use another sign-in method, select **Change**.
3. Check the capability group. Setup starts on the group that can make changes (except after **Use your own Google Docs OAuth app** on the cards below, which starts on **Read only**); to connect read-only, select **Change** and pick it under **What should Paperclip be able to do?**. Paperclip uses its managed Google sign-in when your instance offers it. To use your own client instead, select **Use your own Google OAuth app** and supply the client ID and secret from [Set up your own Google OAuth app](google-setup.md). If setup opens on **Connect with Paperclip** or *Google Docs sign-in is unavailable*, that link reads **Use your own Google Docs OAuth app** instead.
4. Complete Google's consent screen with the registered Workspace account.

## Choose access

Document reach comes from Google: the connection can open what the authorizing account can open. There is no document picker in Paperclip.

Reviewed operations:

| Operation | Group |
| --- | --- |
| `read_doc` | Both |
| `update_doc` | **Read & edit** only |

This is a deliberately small surface: two operations, not a Docs editor. `update_doc` applies changes through the Docs API, so what it can express is whatever that API accepts — check the operation's schema on the **Permissions** tab before planning work that depends on a particular kind of edit. What is definitely absent is anything beyond these two operations: there is no separate tool here for comments, suggestions, or revision history.

> **Note:** The connector's guidance is that document updates should be approved. Leave `update_doc` on **Ask first**; an edit lands in a real document that other people may be working in.

[How connector access works](access-model.md) covers identity and agent selection.

## Try it

Identify the document by its URL, not its title, and pick something in it you already know. Substitute both:

```txt
Read this Google Doc — https://docs.google.com/document/d/YOUR_DOC_ID/edit — and
tell me the text of its first heading. Do not edit it.
```

Expect the heading you can see for yourself.

> **Warning:** Do not test with "the document titled X". The reviewed operation here is `read_doc`, which takes a document identifier — there is no document-search tool on this connector. A title-based request makes the agent guess or fail for reasons that have nothing to do with your setup. If you genuinely need title search, that is [Google Drive](google-drive.md) or [Google Workspace Search](google-workspace-search.md).

If you want to confirm editing, do it on a scratch document you created for the purpose, not a live one.

> **Note:** Illustrative task, not a recorded test result. Substitute a document URL or ID you can open and a value you already know.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Google refuses before the consent screen | Developer Preview registration is incomplete | Finish registration and retry |
| Paperclip-managed sign-in is not offered | The instance is self-hosted rather than on Paperclip Cloud, or Cloud is not advertising the Docs profile | Use your own Google OAuth app |
| A document cannot be found | It is not shared with the authorizing account | Share it in Google Drive; no reconnect needed |
| `update_doc` is missing | The connection was made with **Read only** | Make a connection with **Read & edit** |
| An edit did not produce the formatting you expected | The update goes through the Docs API, which does not cover every editor feature | Finish the formatting in Google Docs |
| **Needs attention** | The Google token expired or was revoked | Select **Reconnect** |

Limitations: one connection covers one Google account. Creating a document is not part of this connector — use [Google Drive](google-drive.md) with the create group. Comments, suggestions, and revision history are not exposed. Developer Preview applies.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/google-docs/)

- [Google Drive](google-drive.md) — find and create files.
- [How connector access works](access-model.md)
- [Verify a connector and fix a broken one](verify-and-troubleshoot.md)
- [Google Docs API MCP reference](https://developers.google.com/workspace/docs/api/reference/mcp)
