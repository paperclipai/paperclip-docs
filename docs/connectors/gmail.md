---
paperclip_version: v2026.1202.0
seo_title: Gmail Connector
seo_description: Let agents search and read Gmail, and optionally draft replies or archive threads. Sending is not reachable. Setup choices, scope, a test, and fixes.
---

# Gmail

> **Warning:** **Google verification pending.** Paperclip has not yet completed Google app verification. You may see an unverified-app warning during authorization. If Google offers an **Advanced** option to continue to Paperclip, you can choose to proceed after reviewing the requested access. This option is not available for every account; Workspace administrator restrictions and other Google access requirements still apply. Contact [support@paperclip.ing](mailto:support@paperclip.ing) if you cannot connect.

> **Note:** This connector is no longer listed on the **Connectors** page for new setup; it appears there only when you have a saved connection to it, which keeps running unchanged. For a new Google account, use [Google Workspace](google-workspace.md) if your instance has [turned it on](google-workspace.md#turn-on-the-built-in-connector); otherwise connect the Google app through Composio or Arcade. An agent that needs this service can still ask you for it with a connection card on its task.

Agents can search and read your Gmail. On a draft connection they leave drafts in your drafts folder for you to review, and on an archive connection they can archive threads you are done with. Sending is not reachable through this connector.

> **Warning:** Gmail needs Google Workspace Developer Preview registration before it will authorize. Google must register the Workspace email that signs in, and — if you bring your own OAuth client — the Cloud project that owns it. Apply first: [Google Workspace Developer Preview](https://developers.google.com/workspace/preview).

[Set up the Gmail connector](gmail-setup.md) is the step-by-step procedure. This page explains what you are choosing and what the connection can reach.

## Pick a capability group

One decision matters more than the rest, and it is fixed for the life of the connection.

| Group | What agents can do | Scopes requested |
| --- | --- | --- |
| **Read only** | Search and read messages, threads, drafts, and labels | `gmail.readonly` |
| **Read & create drafts** | The above, plus create a draft for a person to review and send | `gmail.readonly`, `gmail.compose` |
| **Read & archive** | Read as above, plus archive a thread by removing only its Inbox label | `gmail.readonly`, `gmail.modify` |

When Paperclip-managed sign-in is offered, setup starts on **Read & create drafts**; switch to **Read only** under **Change** when you connect unless you have a concrete reason for drafts. **Read & archive** is opt-in: you only get it by choosing it under **Change**, and only with your own Google OAuth app. Paperclip-managed sign-in no longer offers it, because `gmail.modify` is outside the 14 permissions Paperclip's Google app covers. A saved archive connection made through Paperclip keeps working, but signing it in again through Paperclip is refused with *"Gmail can no longer be connected through Paperclip with these permissions. Connect Google Workspace, or set up Gmail with your own Google OAuth app."*

## Why sending is not reachable

This is worth stating precisely, because the credential and the enforcement are different things.

Google's `gmail.compose` scope, which the draft group requests, does permit sending at Google's end. Paperclip does not rely on the scope to prevent it. A Google Workspace connection is limited to a reviewed list of operations, and anything outside that list is switched off rather than merely unpermitted. For Gmail the reviewed write list is one operation per group: `create_draft` on a draft connection, and `unlabel_thread` on an archive connection.

The practical effect: no action setting, capability group, or approved review request produces a sent message, and a send-like operation that Google adds to the server later is off by default rather than newly available. If mail must go out, a person sends the draft from Gmail.

### How archiving stays narrow

Google's `gmail.modify` scope, which the archive group requests, allows far more than archiving — relabelling, trashing, and marking spam among them. Paperclip narrows it in two places:

- **The action itself.** On an archive connection, `unlabel_thread` accepts exactly two things: a `threadId` and `labelIds: ["INBOX"]`. Any other label, or any extra argument, is refused with *"Gmail archive accepts only threadId and labelIds: ["INBOX"]."* Paperclip checks this again just before the call goes to Google, so an approved or retried call cannot slip in a different label.
- **The connection type.** On a read or draft connection, `unlabel_thread` is outside the reviewed list, so it is switched off and agents aren't offered it. A call that still reaches Paperclip, for example on a connection whose saved action list predates this check, is refused with *"Gmail archiving requires an explicit Read & archive connection."*

Archiving does not delete anything. The thread stays in **All Mail** and you can move it back to the inbox in Gmail at any time.

## What agents can actually do

| Operation | Group |
| --- | --- |
| `search_threads`, `list_threads`, `get_thread` | All groups |
| `search_messages`, `get_message` | All groups |
| `list_drafts`, `get_draft`, `list_labels` | All groups |
| `create_draft` | **Read & create drafts** only |
| `unlabel_thread` (Inbox label only) | **Read & archive** only |

Operation names are normalized before matching, so a provider variant such as `google.gmail/get_message` resolves to the same entry. The live list for your connection is on its **Permissions** tab, which shows an action's title if Google supplies one and otherwise the name above. **Refresh actions** re-reads it. Anything Google adds that is not on the reviewed list comes back **disabled** — that block is what the reviewed list enforces, and it holds however the connection was created.

> **Note:** This is Paperclip's reviewed list, not a promise about Google's server. Google supplies the catalog and can change it; the reviewed list is what Paperclip will enable from it.

## Choose access

Gmail is a mailbox, so the identity question is unusually consequential.

- **Just me** is the usual answer. The credential is yours and agents use it only on runs where you are the responsible person.
- An **Organization identity** makes one mailbox readable by eligible agents on runs whose responsible person is in the credential's human audience. That suits a shared support inbox and not a person's mail. It needs the connection-manager permission.

Under **Which agents can use this connection**, prefer **Just agents I pick**. A mailbox is not a good default for every agent in the company.

On the **Permissions** tab, leave the reads **Allowed**. On an archive connection, `unlabel_thread` already starts on **Ask first**, so a person approves each archive; keep it that way until you trust the agent's judgement about what is finished. On a draft connection, set `create_draft` to **Ask first** — a draft lands in a real mailbox, and the connector's own guidance is that draft creation should be approved. [How connector access works](access-model.md) covers the model; [Set action permissions](action-permissions.md) is the how-to.

Google-side controls still apply on top: a Workspace administrator can restrict which third-party apps may hold Gmail scopes, and revoking the grant in your Google account stops the connection regardless of Paperclip's settings.

## Try it

Run one read whose answer you already know, as the agent you intend to use:

```txt
Search my Gmail for the most recent message from our domain registrar and tell me its subject and date.
```

Compare the subject and date against Gmail. That confirms the credential, the account, and the agent's permission in one step, and leaves nothing behind.

Then open the connection's activity and confirm the Gmail calls are recorded there. A plausible subject line is not by itself evidence the mailbox was read — the activity record is what distinguishes a retrieved message from a confident guess.

Do not verify with a draft. A draft is a write and it puts something in a real mailbox.

> **Note:** Illustrative task, not a recorded test result. Use a query you can confirm by eye.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Google refuses before the consent screen | The signing-in Workspace account, or the Cloud project on a self-managed client, is not registered for Developer Preview | Complete registration, including every additional tester email, then retry |
| Setup opens on **Connect with Paperclip** | The instance is not connected to Paperclip Cloud yet | Select **Connect with Paperclip** to connect it (you only do this once), or select **Use your own Gmail OAuth app** |
| Setup opens on *Gmail sign-in is unavailable* | The instance is connected to Paperclip Cloud, but Cloud isn't offering Gmail sign-in right now | Select **Try again** after a while, select **Use your own Gmail OAuth app**, or ask your instance administrator |
| `create_draft` is absent | The connection was made with **Read only** or **Read & archive** | Create a connection with the draft group |
| Archiving is refused with *"requires an explicit Read & archive connection"* | The connection is a read or draft connection | Create a separate **Read & archive** connection |
| Archiving is refused with *"accepts only threadId and labelIds"* | The agent tried to remove a label other than Inbox, or passed extra arguments | Expected — only Inbox removal is allowed. Other label changes are not available |
| A send or trash operation is absent | Expected — it is outside the reviewed list | Nothing to fix. There is no supported send path |
| Consent succeeds but the connection shows **Setup incomplete** | The last step was not finished | Select **Finish setup** |
| **Needs attention** with a reconnect prompt | The Google token expired or the grant was revoked | Select **Reconnect** |

Limitations: one connection reaches one mailbox. Deleting, trashing, and marking spam are not available in any group, and the only label change is removing Inbox on a **Read & archive** connection. Google's Workspace MCP servers remain in Developer Preview, so treat the surface as subject to change.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/gmail/)

- [Set up the Gmail connector](gmail-setup.md)
- [Google Workspace Search](google-workspace-search.md) — one read-only search across Gmail, Drive, Calendar, and Chat.
- [How connector access works](access-model.md)
- [Use separate accounts for people and agents](separate-accounts.md)
- [Gmail API scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) — Google's definition of what each scope permits.
