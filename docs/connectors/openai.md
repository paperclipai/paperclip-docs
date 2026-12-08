---
paperclip_version: v2026.1202.0
seo_title: OpenAI Connector
seo_description: Give agents OpenAI model access with a Codex subscription sign-in or an API key. Runtime requirements, assignment, a test run, and fixes.
---

# OpenAI

An OpenAI connection gives agents the credential they use to run OpenAI models. It is model access, not a set of tools — there are no actions to permit. Instead of an action list, the saved connection's **Permissions** tab shows which account is connected and who may use it.

Two ways to authenticate: a subscription sign-in through the Codex CLI, or an OpenAI API key.

## Before you connect

- Either a plan that covers Codex CLI sign-in, or an OpenAI API key from the [OpenAI dashboard](https://platform.openai.com/api-keys).
- An agent that can use it. With a subscription: the **Codex** adapter, or **Paperclip Runner** with the **Codex** provider. With an API key, also an OpenCode or Pi agent whose model starts with `openai/`. A standard OpenAI connection is not compatible with a Claude harness. For a compatible Responses endpoint, see [Custom model providers](custom-model-providers.md).
- For subscription sign-in only: a sign-in environment — the Paperclip server host, a sandbox environment that supports interactive sign-in, or an agent computer from a plugin environment. See [With a subscription](#with-a-subscription).

## Choose a sign-in method

| Method | Use it when | Billing |
| --- | --- | --- |
| **Subscription** | You want agent runs to draw on a plan that includes Codex | Your OpenAI plan's terms and limits apply |
| **API key** | You want metered usage, separate billing, or no interactive sign-in | OpenAI bills the key's organization per token |

> **Warning:** These are not interchangeable. The subscription path authenticates the Codex CLI, so it covers Codex-runtime agent runs — it is not a general-purpose OpenAI API credential for other integrations. If you need arbitrary OpenAI API access, use an API key.

Confirm current plan entitlements and limits with OpenAI rather than assuming; they change independently of Paperclip.

## Connect OpenAI

1. Open **Plugins**, select **OpenAI**, then select **Connect**.
2. Choose the sign-in method.

Setup is a single screen with no separate access step. Once the account is saved, you change which people and agents may use it from the saved connection.

### With an API key

Paste the key. Paperclip stores it as a secret and it is not readable afterwards.

Paperclip checks the key with OpenAI before it saves anything. If the check fails, the key isn't saved and the setup tells you why:

| Message | What to do |
| --- | --- |
| *"The provider rejected this API key."* | Copy the key again, or create a new one |
| *"The provider account for this API key has no credit or billing set up. Add credit with the provider, then try again."* | Add credit or billing details to the OpenAI organization, then connect again |
| *"The provider is limiting requests for this account right now. Wait a minute, then try again."* | Wait a minute, paste the key again, then select **Connect** |
| *"The provider is having problems right now. Try again in a few minutes."* | The provider is having an outage. Try again later |
| *"The provider did not answer in time. Try again."* | Try again |
| *"Paperclip could not reach the provider. Check this server's network connection, then try again."* | Check that the server running Paperclip can reach the internet |
| *"The provider could not verify this account. Try again."* | Any other refusal. Try again |

### With a subscription

Sign-in runs in a **sign-in environment**, and there are three kinds. Which ones your instance offers is a configuration matter, not a per-connection choice:

| Sign-in environment | What it needs | How you sign in |
| --- | --- | --- |
| **The Paperclip server host** | The `codex` CLI and Python 3 on that host (the Docker image includes both), and an active local environment | Paperclip runs the sign-in on the host for you and shows a **Sign in to OpenAI** link and a one-time code in your browser. You don't need a terminal |
| **A sandbox environment** | A sandbox whose provider supports interactive sign-in, configured by an administrator | Sign-in happens in the environment Paperclip provides; no terminal on the server host is required |
| **An agent computer** | An environment from a [plugin](../administration/plugins.md) that gives each agent its own computer and supports Codex sign-in, plus a **Paperclip Runner** agent on it that isn't terminated or awaiting approval and whose computer is ready (with the agent not paused) or still being verified | When you sign in to save a connection, you don't choose a computer. Paperclip picks one for you, prefers a ready one, and skips any computer already hosting another sign-in. If none qualifies, you'll see *"No agent computer is available for sign-in."* See [Connect, configure, and finish](../guides/org/agents.md#connect-configure-and-finish) |

When more than one is available Paperclip shows a **Sign-in environment** selector. You might sign in on one environment and have the agent run on another; the environment you choose here is used only for signing in.

**On the Paperclip server host:**

1. Choose subscription sign-in. Paperclip shows *Preparing browser sign-in…* while it starts a private sign-in on the host.
2. Paperclip displays a one-time code. Copy it with **Copy the code**.
3. Select **Sign in to OpenAI**, enter the code on OpenAI's page, and authorize.
4. When Paperclip says *"Codex CLI is signed in. Click Connect to use this account."*, select **Connect**. The attempt stays open for 30 minutes before it expires.

If you want a different OpenAI account before connecting, select **Use a different account**. If the attempt expires or fails, select **Start sign-in again**. When an attempt can't continue, Paperclip says why, for example: *"This sign-in attempt expired. Start sign-in again."*, *"This sign-in attempt was cancelled or replaced by a newer one. Start sign-in again."*, or *"This sign-in already connected the account."* if that attempt already finished.

> **Note:** Behind the scenes Paperclip runs `codex login --device-auth` with its own `CODEX_HOME` and file-based credential storage, so it neither reads nor disturbs your personal `codex` login on that machine.

> **Note:** The 30-minute limit is documented for the server-host attempt. We have not established an equivalent figure for sandbox sign-in; complete any sandbox session promptly.

If server-host sign-in is unavailable you will see *"Server-host subscription sign-in is unavailable on this hosted instance. Choose a supported sign-in environment or use an API key."* That restriction is on signing in **on the host**, not on subscription authentication generally — a sandbox sign-in environment, where configured, still works. It applies on publicly exposed authenticated deployments unless an administrator has configured a trusted runtime host.

**In a supported sandbox:**

1. Select the sandbox in **Sign-in environment**, if a selector is shown, and choose subscription authentication.
2. Wait for Paperclip to prepare the sign-in link, then use **Sign in to OpenAI** to open it.
3. If Paperclip displays a device code, enter it on the provider's sign-in page. Complete authorization and return to Paperclip.
4. Wait for Paperclip to finish the connection. If the attempt expires or fails, start a new attempt; an open provider page alone does not establish that the credential was saved.

## Assign the credential

The **Plugins** page marks your personal default with a crown. Hover or tap it to read *Your default for OpenAI*. To choose a different account, open the **…** menu on its row and select **Set as default for OpenAI**, or open the saved connection and use the **Set as default for OpenAI** button there. Both appear only on your own personal account, not on one that goes through a router, and they aren't available to viewers. The action is disabled while the account can't be used, and the **…** menu gives a reason such as *Reconnect this account before making it your default.* On the connection's page, the current default reads **Default for OpenAI**, or **Default unavailable** if it needs attention. In the agent's **Connection** selector, choose **Responsible user’s default** to use each responsible person's account, or select a named compatible personal or company-shared account. Save the agent configuration. Each account in the selector shows its name, sign-in method, **Personal** or **Company shared**, and the account or owner name when Paperclip knows it, so two accounts with the same name are easy to tell apart. The selector only offers accounts that work with the agent's harness and model. If your default doesn’t, **Responsible user’s default** isn’t offered; if the agent already uses it, it stays in the list greyed out and marked *Incompatible with this harness and model*. If you switch an existing agent to a harness its selected connection doesn't support, Paperclip clears that selection, so pick a compatible connection before you save.

- **Set it as your default** for the provider, and agents configured to use the responsible user's connection will draw on each person's own account.
- **Select a specific compatible connection** for the agent so eligible runs use that account rather than the starter's own default.

A specific binding is not unconditional. Every run through it must satisfy all three of these, or the run is refused:

| Requirement | Why a run fails without it |
| --- | --- |
| The selected binding matches the account | A named **Personal** account uses an explicit personal binding; a **Company shared** account uses a shared binding. Neither selection bypasses human access |
| The run has a **responsible user** who is allowed to use the credential | The human sharing audience governs every binding — *"This credential is not shared with the responsible user"* |
| The connection is **installed for that agent** (or company-wide) | Otherwise *"This connection is not permitted for this agent"* |

So **a binding cannot substitute for a responsible user**: with no responsible person there is nobody for the permission check to evaluate, and the run is refused whatever binding is set.

**Personal** keeps the credential yours; **Company shared** makes one account available to eligible agents on runs whose responsible person is in its human audience. The model is chosen in the agent's configuration, not here.

### Connect from an agent's settings

You can also connect an account without leaving the agent. In the agent's **Connection** field:

- **Reconnect account** appears when your current personal default needs attention. It signs you in again and repairs that same account, so its default and its agent access stay as they were.
- **Connect an account…** opens **Connect account**, which tells you up front that the new account *"will become your default for this provider."* Your tasks use it; other people keep their own defaults.

When you connect a brand-new account this way, you also see **Allow all agents in this company to use this account for my tasks**. It starts ticked if you can manage connections. Clear it to keep the account to this agent only. Either way, the account backs only tasks you are responsible for, and a reconnect never widens access an account already has. If sign-in succeeds but the default cannot be saved, **Retry default selection** tries again without another sign-in.

### Reconnect from a task

If a task shows an authentication card, select **Fix connection** to repair the selected account without leaving the task. The account owner signs in again; the card explains when another owner must do it. After setup completes, the task resumes through normal admission. Reconnecting preserves the account's audience and agent access.

If you are the responsible person and simply haven't connected your own OpenAI account yet, the task chat shows **AI connection needed** instead of a failure, with a card titled **Connect your OpenAI account**. Select **Connect OpenAI**, connect your own account inside the card, and the task resumes automatically. Paperclip never borrows a teammate's credential to fill the gap.

## See which account is connected

Open the saved connection's **Permissions** tab and look under **Connected account**:

| Field | What it shows |
| --- | --- |
| **OpenAI account** | The label Paperclip saved for the credential, such as your email, or **Not available** |
| **ChatGPT workspace** | For a ChatGPT subscription, the workspace this connection uses, or **Not available** |
| **Sign-in method** | **ChatGPT subscription** or **API key** |
| **Access** | **Company shared**, or **Personal** with the owner's name |

One OpenAI email can belong to both a personal and a business ChatGPT workspace, so **ChatGPT workspace** tells you which one your agents will use. For a connected subscription, Paperclip asks OpenAI for the name of the workspace saved with this connection when you open the page, and shows *"Checking account details…"* meanwhile. It never guesses the workspace from your email or picks a default one. A personal workspace with no name shows **Personal workspace**. API-key connections don't show this field.

If OpenAI can't supply the name, the field reads **Not available** with a message such as *"OpenAI did not return the selected workspace name."* or *"OpenAI did not permit this connection to read the workspace name."* When the check failed for a temporary reason, select **Retry account check**. The connection keeps working either way, and the account details never block the controls below them.

If the page can't load the account at all, it shows the error and a **Retry** button instead of waiting forever on *"Loading AI account…"*.

## Check your usage limits

Before you hand an agent a long task, you can see how much of the provider's allowance is left. Open the saved account and find **Usage**, then select **Check usage**. This works for an OpenAI subscription. An API-key account shows *"Unavailable for this sign-in method."* instead of the button, because the provider has no single-key allowance to read.

Paperclip reads the limits only when you ask. Opening the account, listing connections, and starting a run never trigger a check. Each limit window shows how much is used and when it resets, and is marked **Limit reached** or **Blocked** when the provider says so. **Overage** shows whether extra paid usage is available. Anything the provider leaves out shows as **Not reported**, never as zero. After a successful check, the button becomes **Refresh**.

Checking is read-only. It does not move work to another account, stop runs at a limit, refresh the credential, or buy credit.

| Message | What it means |
| --- | --- |
| *"Sign in again to check usage."* | The stored credential has expired. Reconnect the account |
| *"Usage access denied."* | The provider refused to share usage for this credential |
| *"Too many checks. Try again later."* | The provider rate-limited the check itself. Your allowance is not affected |
| *"Reconnect to check usage."* | The account is not usable right now. Reconnect it first |

Board users can run the same check over the API with `GET /api/companies/{companyId}/ai-connections/{connectionId}/usage`.

## Try it

First read the agent's configuration and note which AI connection it is set to use. That setting, not the run output, is where the intended credential is visible. Then:

```txt
Reply with the single word: ready
```

**A successful reply proves** that some OpenAI credential was accepted, the runtime is compatible, and the checks above passed. Paperclip refuses an ineligible binding outright rather than falling back to another account, so a run that completes under an explicit binding used an authorized credential.

**It does not prove which account was billed.** Paperclip resolves provider, method, connection and responsible user internally but does not surface them per run. To confirm a specific account, check usage on OpenAI's dashboard for that account afterwards.

Watch the run itself — a connection can look healthy and still fail at run time if the agent is not on a Codex runtime.

> **Note:** Illustrative task, not a recorded test result.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| *"Select an AI connection compatible with this harness and model"* | The agent does not run on the Codex runtime | Move the agent to a Codex runtime, or use that runtime's provider |
| *"Connect an account and choose your personal default"* | The agent uses the responsible user's connection and that person has no default | Connect an account and mark it as your default |
| *"This run needs a responsible user to select an AI connection"* | The run has no responsible person, and every credential check is evaluated against that person | Give the work an eligible responsible user — assign the issue to one, or start the run as one. Binding a shared connection does **not** work around this |
| *"This credential is not shared with the responsible user"* | The connection is shared with named people and the responsible user is not among them | Add that person to the connection's audience, or have someone already in it take responsibility for the work |
| *"This connection is not permitted for this agent"* | The connection is not installed for that agent or company-wide | Install it for the agent on the connection's access settings |
| A subscription connection made during the preview stops working | Preview-era subscription credentials are not reusable and must be re-established | Reconnect the account |
| **Sign in** is unavailable | No sign-in environment is offered on this deployment | Ask an administrator whether a sandbox sign-in environment can be enabled; otherwise use an API key |
| Server-host sign-in never shows a code, or says *"The server restarted during sign-in. Start sign-in again."* | The `codex` CLI or Python 3 is missing on the Paperclip server host, or the server restarted mid-attempt | Install the missing tool on the host (the Docker image already has both), then select **Start sign-in again** |
| Status **expired** or **needs attention** | The credential rotated or the key was revoked | Reconnect the account |
| Runs fail with a quota error | OpenAI's plan or key limits, not a Paperclip limit | On a subscription, select **Check usage** on the saved account to see which window is exhausted and when it resets. Otherwise check usage with OpenAI |

Limitations: one connection is one provider account, and it grants no tool access. The subscription path is tied to the Codex CLI rather than being a general OpenAI API credential.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/openai/)

- [Anthropic](anthropic.md), [OpenRouter](openrouter.md), [Grok](xai.md) — the other model providers.
- [Custom model providers](custom-model-providers.md) — compatible gateways, local endpoints, and Bedrock.
- [Check AI account usage](ai-usage.md)
- [How connector access works](access-model.md)
- [OpenAI platform documentation](https://platform.openai.com/docs)
