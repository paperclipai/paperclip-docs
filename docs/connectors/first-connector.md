---
paperclip_version: v2026.1207.0
seo_title: Connect Your First Connector
seo_description: Connect one read-only service to Paperclip and give an agent a task that uses it, without granting write access to anything.
---

# Connect your first connector

By the end of this you will have one connector set up, one agent allowed to use it, every write action switched off, and one finished task where the agent actually called the service. Most of the elapsed time is the provider's sign-in screen and the agent's own run.

The worked example is **Hugging Face**, chosen because it offers a simple setup: a free account, a browser sign-in with no OAuth app to register, and no administrator approval. Its sign-in asks for write access as well as reads, which is exactly why step 4 has you switch the writes off before an agent touches it.

> **Note:** Substituting a different connector is fine, but do not expect these exact steps to transfer. This shape — an app tool with a browser sign-in — is the simplest one in the catalog. Others need an OAuth app you register yourself, an administrator, or Google Developer Preview access; messaging channels and model providers work differently again and have no action list to configure at all. [How connector access works](access-model.md) sorts the shapes out, and each provider page lists its own prerequisites.

## Before you start

- Paperclip running, with a company you can administer. See [Installation](../guides/getting-started/installation.md).
- At least one hired agent. See [Hire your first agent](../guides/getting-started/your-first-agent.md).
- **Only if you follow the Hugging Face example:** a free [Hugging Face](https://huggingface.co) account, signed in in the same browser. If you choose a different first connector, follow that connector's prerequisites instead; you do not need a Hugging Face account.

## 1. Open the catalog

In the left sidebar, select **Plugins**.

The page opens on **All**, with shelves of apps grouped by category. Use **Search plugins** to find **Hugging Face**, select its tile to open its page, then select **Connect**. Later on, **Installed** shows only the apps you have saved accounts for. See [Where connectors live in Paperclip](../connectors.md#where-connectors-live-in-paperclip) for a tour of the page.

![The Plugins page on the All tab, with the Search plugins field and the Most used shelf of app tiles such as GitHub, Linear, Notion, and PostHog, each with a + button](../user-guides/screenshots/light/apps/catalog.png)

## 2. Check who it is for

Setup is a single screen. Paperclip fills in sensible defaults for who the connection belongs to and which agents may use it, and states them in one line above the main button — for example, *"Connects for everyone in your organization, available to all agents."* You can change any of it now or later on the connector's **Permissions** tab.

For a first connector, narrow it. Select **Change**:

- Under **Which humans can use this credential?**, choose **Just me**. This makes it your personal credential: agents use it only on runs where you are the responsible person. It is the right default for a first connector, because nothing you do here affects anyone else in the company. [Use separate accounts for people and agents](separate-accounts.md) explains when to pick something broader.
- Under **Which agents can use this connection?**, choose **Just agents I pick** and select the one agent you plan to test with.

The line above the button updates to match, for example *"Connects as you, available to 1 selected agent."*

## 3. Sign in

Select **Continue to Hugging Face**. Paperclip registers itself with Hugging Face's authorization server and opens the provider's consent screen in its own tab or window. Approve it there.

Changed your mind before approving? Select **Cancel** at the top of the screen. If Paperclip had already started the connection, it removes it, so nothing half-made is left on the **Plugins** page.

You do not create an OAuth app, and you do not paste a token. If the provider ever refuses that automatic registration, Paperclip stops and asks you for a client instead of silently failing — that path is in [Connect a custom MCP server](custom-mcp-servers.md).

## 4. Turn off everything that is not a read

Open the connection's page: in **Plugins**, open **Hugging Face**, then select **Settings** on your account's row. The page has two tabs, **Permissions** and **Review**. Stay on **Permissions**. You will see the action list Hugging Face published, each row classified **read**, **write**, or **destructive**, and each one set to **Allowed**, **Ask first**, or **Off**.

Active actions start as **Allowed**, including writes. Before the first agent task, set every non-read action to **Off**. The quickest way is the **Set all** menu in the header of the **Write** group: choose **Set all: Off** and every write changes at once. Hugging Face's sign-in includes repository and job access, so expect some writes to switch off. Check the list rather than assume, because it comes from the provider and can change when they change it.

Leave the reads **Allowed**. You now have a connector that can only look things up.

## 5. Give an agent one task

Create a task and assign it to the agent you selected. Something narrow and verifiable:

```txt
Using the Hugging Face connector, find the three most-downloaded
text-classification models published in the last month. For each one,
report the model id, the download count, and the license.
Do not create, modify, or delete anything.
```

When the run finishes, the agent's answer should contain model ids you can check by hand on huggingface.co. That is the point of a read-only first task: you can tell whether the connector worked without trusting the agent's summary of its own behaviour.

## 6. Confirm it was the connector doing the work

The connector's **Permissions** tab shows the action list and which entries are enabled.

If the run produced nothing, or the connector row shows **Needs attention**, go to [Verify a connector and fix a broken one](verify-and-troubleshoot.md).

## What you have now

One connection, scoped to you, usable by one agent, restricted to reads. That is a deliberately small blast radius, and it is the shape to keep while you are learning what an agent does with a new tool.

## Next

- [How connector access works](access-model.md) — what the choices in steps 2 and 4 actually control, and how other connector shapes differ.
- [Set action permissions](action-permissions.md) — turning on a write, with **Ask first** as the middle setting.
- [Connectors](../connectors.md) — the rest of the catalog.

## Sources

- [Connection setup](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/features/connections/ConnectionSetupFlow.tsx) — one-screen access choices and setup behavior.
- [Remote MCP setup](https://github.com/paperclipai/paperclip/blob/a6306ba606eb87c89b9ef0344e9fe8e0025580f9/ui/src/features/connections/remote-mcp/RemoteMcpConnectionSetup.tsx) — provider-specific connection controls.
