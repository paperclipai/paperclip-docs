---
paperclip_version: v2026.1221.0
seo_title: Set Up Your Own Google OAuth App
seo_description: One reusable procedure for connecting any Google Workspace connector with your own OAuth client — preview access, APIs, callback URI, and fixes.
---

# Set up your own Google OAuth app

> **Warning:** **Google verification pending.** Paperclip has not yet completed Google app verification. You may see an unverified-app warning during authorization. If Google offers an **Advanced** option to continue to Paperclip, you can choose to proceed after reviewing the requested access. This option is not available for every account; Workspace administrator restrictions and other Google access requirements still apply. Contact [support@paperclip.ing](mailto:support@paperclip.ing) if you cannot connect.

> **Note:** The built-in [Google Workspace](google-workspace.md) connector is [off by default](google-workspace.md#turn-on-the-built-in-connector). Turn it on before you follow this page for a new Google account; while it's off, Google apps are offered through Composio and Arcade instead. New Google accounts connect through that single connector. The nine single-service Google connectors are no longer listed for new setup; each still appears on the **Plugins** page when you have a saved connection to it, and those connections keep running unchanged. An agent that needs one of those services can still ask you for it with a connection card on its task.

Connecting Google with **your own** OAuth client follows the shared steps below, and this page is that procedure. It covers the [Google Workspace](google-workspace.md) connector, which is what you set up for a new Google account, and the nine single-service connectors (Gmail, Calendar, Chat, Docs, Drive, People, Sheets, Slides, and Workspace Search) that existing connections use.

Read it once and reuse it. Choose the APIs and scopes for the services you plan to connect. Google Chat also needs a configured Chat app.

> **Note:** You need this page only if you are bringing your own OAuth client. On Paperclip Cloud, if Paperclip-managed sign-in is offered on the connector and you are happy to use it, that path needs no Cloud console work — skip to [Check you can use the managed path first](#check-you-can-use-the-managed-path-first). On your own Paperclip server, signing in to Google from a built-in connector needs this page.

## Check you can use the managed path first

Two paths exist, and it is worth knowing which you are on before spending time in the Google Cloud console.

| Path | What it needs from you | When it is offered |
| --- | --- | --- |
| Paperclip-managed sign-in | Nothing in the Cloud console. Paperclip owns the OAuth client | Only on Paperclip Cloud, only when Cloud advertises that connector's profile, and only when the connector's permissions are within the 14 that Paperclip's Google app covers. A self-hosted instance never offers it for Google, enrolled or not |
| **Use your own Google OAuth app** | Everything on this page | Where the connector is available, which for new Google Workspace setup means [the toggle is on](google-workspace.md#turn-on-the-built-in-connector); provider approval and instance restrictions still apply |

On a self-hosted instance, Google setup goes straight to your own OAuth app and never asks you to enroll with Paperclip Cloud first. The step where you enter your client shows *"Connecting Google through Paperclip works only on Paperclip Cloud. On your own Paperclip server, connect Google with your own Google OAuth client."* and, where the connector has a setup guide, a **How to set up a Google OAuth client** link. If a Paperclip-managed sign-in for Google is started on a self-hosted instance anyway, Paperclip refuses it with the same message and the code `google_sign_in_cloud_only`.

Paperclip-managed Google connections a self-hosted instance already saved keep working until Paperclip Cloud stops renewing their access. After that, Paperclip marks the connection for reconnection, and its error tells you to connect again with your own Google OAuth client.

Either way, **Google's Developer Preview registration in step 1 applies.** On the managed path Google still has to have registered the Workspace account that signs in; only the Cloud project differs.

Paperclip-managed sign-in only covers the 14 Google permissions listed on the [Google Workspace](google-workspace.md#choose-services-and-access) page. Anything that needs more, namely Gmail's **Read & archive** group, [Google Chat](google-chat.md), [Google People](google-people.md), and [Google Workspace Search](google-workspace-search.md), is no longer offered through Paperclip for new setup. Saved connections of those kinds keep working, but they can't be signed in again through Paperclip: a reconnect is refused with a message naming the connector, such as *"Google Chat can no longer be connected through Paperclip with these permissions. Connect Google Workspace, or set up Google Chat with your own Google OAuth app."* On a self-hosted instance the reconnect gets the Paperclip Cloud-only message above instead. Connections made with your own OAuth app are not affected.

The two paths also differ when you remove a connection. Removing a Paperclip-managed connection also asks Paperclip Cloud to end Paperclip's access at Google, when nothing else in Paperclip still relies on it, and the confirmation says whether that worked. Removing a connection made with your own OAuth app only removes it in Paperclip. [Google Workspace → Remove a connection](google-workspace.md#remove-a-connection) lists the messages.

## 1. Get Developer Preview access

Google's Workspace MCP servers are in Developer Preview. Google registers two things separately: the **Workspace email** that will sign in, and the **Google Cloud project** that owns the OAuth client. Registration covers only what you name.

1. Apply at [Google Workspace Developer Preview](https://developers.google.com/workspace/preview), naming the Workspace email that will authorize Paperclip and the Cloud project that will own the client.
2. Wait for the Google Group notification, then Google's project-registration email. Google's guidance is usually a couple of days.
3. Add every additional tester email and every additional Cloud project through Google's member request forms **before** connecting them.

> **Warning:** An unregistered account or project fails at Google's authorization screen, not when you start setup in Paperclip. If consent is refused, check registration, OAuth app verification or testing status, and your Workspace administrator's access policy.

This registration is per Workspace account and per Cloud project, not per connector. Do it once and every Google connector benefits.

## 2. Enable the right APIs

In the [Google Cloud console](https://console.cloud.google.com/apis/library), on the project you registered, enable the APIs for the connector you are setting up. Each connector needs its own MCP API plus the underlying service API, and three of them also need the Drive API.

| Connector | Enable these APIs |
| --- | --- |
| **Google Workspace** | The APIs for each service you plan to select: Gmail API and Gmail MCP API for Gmail; Drive API, Drive MCP API, Docs API, Docs MCP API, Sheets API, Sheets MCP API, Slides API, and Slides MCP API for Drive; Calendar API and Calendar MCP API for Calendar |
| **Gmail** | Gmail API, Gmail MCP API |
| **Google Calendar** | Calendar API, Calendar MCP API |
| **Google Chat** | Chat API, Chat MCP API — plus a configured Chat app, see [step 4](#4-google-chat-only-configure-a-chat-app) |
| **Google Docs** | Drive API, Docs API, Docs MCP API |
| **Google Drive** | Drive API, Drive MCP API |
| **Google People** | People API, People MCP API |
| **Google Sheets** | Drive API, Sheets API, Sheets MCP API |
| **Google Slides** | Drive API, Slides API, Slides MCP API |
| **Google Workspace Search** | Gmail API, Drive API, Calendar API, Chat API, Workspace MCP API |

Setting up several connectors on one project is normal — enable the union of what they need.

> **Note:** Google Sheets is the exception in this catalog. Its own-client path works the same way, but it also offers a robot-account setup that needs no Cloud project at all. See [Google Sheets](google-sheets.md) before following this page for it.

## 3. Create the OAuth client and register Paperclip's callback

First configure **Google Auth Platform → Branding** with the app identity and support contact. Under **Audience**, choose the appropriate internal or external audience; for an external app in testing, add each authorized tester. Under **Data Access**, add the scopes listed for the connector and capability group you intend to use (for Google Workspace, the scopes for the services and access you plan to pick, listed on [its page](google-workspace.md#choose-services-and-access)), then save. Do not add write scopes for a read-only connection. These settings do not replace Developer Preview registration or Google's verification requirements.

Then open the [Google Cloud console credentials screen](https://console.cloud.google.com/auth/clients):

1. Create an **OAuth client** of type **Web application**.
2. Add Paperclip's callback as an **Authorized redirect URI**. Paperclip displays the exact URI during setup — copy it from there rather than typing it. It is the `/api/tools/oauth/callback` route on your instance's own origin.
3. Save, then keep the **client ID** and **client secret** to hand.

> **Warning:** The redirect URI must match exactly, including scheme, host, port and trailing path. A mismatch produces Google's `redirect_uri_mismatch` error at the consent screen.

Google's own walkthrough is [Configure MCP servers](https://developers.google.com/workspace/guides/configure-mcp-servers).

## 4. Google Chat only: configure a Chat app

Google Chat needs one thing the other connectors do not — the Chat API must have a configured Chat app on the project, not merely be enabled.

In the Cloud console, open the **Chat API** → **Configuration** and complete the app's identity: its app name, avatar URL and description. Under **Functionality**, turn **Enable interactive features** off; under **Logs**, enable error logging and save, as described in Google's MCP setup guide. Google will not authorize the connector against a Chat API with no configured app.

## 5. Connect in Paperclip

1. Open **Plugins**, select **Google Workspace**, then select **Connect** (for a single-service connector, start from the connection card an agent posts on its task).
2. Read the access line above the main button. It says who the connection signs in as and which agents can use it.
3. On **Google Workspace**, skip this step: you choose services and access in a picker after you start the connection. **Reconnect** keeps those choices; to change them, add a new connection. On a single-service connector, check the **capability group**. Most of them offer a read group and a write group, and setup starts on the write (or draft) group. To connect read-only instead, select **Change** and pick the read group under **What should Paperclip be able to do?**. **The group is fixed for the life of the connection**: to change it you make a new connection, because **Reconnect** re-runs sign-in for the same group.
4. If setup offers **Use your own Google OAuth app**, select it, then supply the client ID and secret from step 3. If setup opens on **Connect with Paperclip** or a *… sign-in is unavailable* card instead, the link names the connector, such as **Use your own Google Calendar OAuth app**.
5. Complete Google's consent screen **signed in as the registered Workspace account**. On Google Workspace, the service picker opens first; choose services and access, then select **Continue**.

On your own Paperclip server, step 4 can hand the Google Cloud work to an agent; see [Let an agent set up the client](#let-an-agent-set-up-the-client).

Then open the **Permissions** tab and set the actions. Reads **Allowed**; writes and destructive actions **Ask first** or **Off** until you have watched the agent work.

### Let an agent set up the client

On your own Paperclip server, the step where you enter your Google client leads with an agent prompt, and the client form sits under **Advanced**.

1. For Google Workspace, pick your services under **Choose Google services** first. The prompt lists only the APIs and scopes for the services you select.
2. Select **Set it up with your agent** to copy the prompt, then paste it into an agent such as Claude Code, Codex, or ChatGPT. The prompt asks the agent to check your Google Cloud project, enable the APIs, configure the consent screen and scopes, and create a Web application client with Paperclip's callback URL as its redirect URI.
3. Get the client back into Paperclip. When live progress is on, the prompt includes a short-lived link for this setup, so don't share it. The agent reports its steps on the setup screen and sends the client to Paperclip itself, and the screen then reads *"Your agent configured the Google OAuth client. Click Continue to sign in."* Otherwise the agent gives you the **Client ID** and **Client secret**, and you paste them under **Advanced**.
4. Select **Continue to sign in**.

If live progress can't start, a **Live progress isn’t available** warning appears. The prompt still works; your agent just won't show its steps on the screen. **Advanced** opens by itself when its fields already hold a client that didn't come from your agent, or when there's an error.

You can also skip the agent and open **Advanced** to enter the client from [step 3](#3-create-the-oauth-client-and-register-paperclips-callback) yourself.

## Verify with a read

Use a resource you can open yourself, identified by URL or ID, and a value you already know — then check the answer matches. Identify the resource explicitly rather than asking the agent to find it "by title": the reviewed read operations take an identifier, so a title-based request tests search rather than the connection.

Each connector page has a worked example for its own resource type.

## If it fails

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Google refuses before the consent screen | Registration, app verification/testing status, or Workspace policy prevents access | Confirm registration, test-user eligibility, and administrator approval. Do not bypass a blocked authorization screen |
| `redirect_uri_mismatch` | The redirect URI on the OAuth client does not match the one Paperclip shows | Copy the URI from Paperclip's setup screen exactly |
| Consent completes but the connection shows **Setup incomplete** | The final step was not finished | Select **Finish setup** |
| An API-not-enabled error at first use | One of the APIs in step 2 is missing on the project — often the MCP API rather than the service API | Enable it and retry; no reconnect needed |
| Paperclip-managed sign-in is not offered | The instance is self-hosted rather than on Paperclip Cloud, Cloud is not advertising that profile, or the connector needs permissions outside the 14 Paperclip's Google app covers | Use your own OAuth client |
| A tool you expected is missing or disabled | It is outside the reviewed operation list for the capability group you connected | Check the connector page's action list; a preview tool outside the list is blocked and no switch enables it |
| Google Chat authorization fails though the API is enabled | No Chat app is configured on the project | Complete [step 4](#4-google-chat-only-configure-a-chat-app) |

More in [Verify a connector and fix a broken one](verify-and-troubleshoot.md).

## Related guides

- [Google Workspace](google-workspace.md) — one connection for Gmail, Drive, and Calendar, with access chosen per service.
- [Gmail](gmail.md) and [Set up the Gmail connector](gmail-setup.md) — Gmail has its own page because its capability groups and sending restriction need more explanation.
- [Google Calendar](google-calendar.md), [Google Chat](google-chat.md), [Google Docs](google-docs.md), [Google Drive](google-drive.md), [Google People](google-people.md), [Google Sheets](google-sheets.md), [Google Slides](google-slides.md), [Google Workspace Search](google-workspace-search.md)
- [How connector access works](access-model.md)
- [Configure MCP servers](https://developers.google.com/workspace/guides/configure-mcp-servers) — Google's own guide.
