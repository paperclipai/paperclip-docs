---
paperclip_version: v2026.1221.0
seo_title: Choosing an Agent Adapter
seo_description: Compare the adapters that run your agents — Claude Code, Codex, OpenCode, HTTP webhook and more — and pick the right bridge for each role you hire.
---

# Agent Adapters

When you create an agent in Paperclip, one of the first things you configure is its adapter. The adapter is the bridge between Paperclip and the AI system that actually runs your agent — it tells Paperclip how to launch the agent, how to pass it work, and how to receive results back.

Think of it like a power adapter for different countries. The electricity (Paperclip's task system and org chart) is the same everywhere, but the plug you need depends on the socket (the AI runtime you're connecting to). Claude Code needs one configuration, OpenAI Codex needs another, and a custom cloud-based agent needs a third.

Without an adapter, an agent is just a record in a database. With one, it's a working member of your team.

---

## Adapter comparison

| Adapter | Best for | Requires |
|---|---|---|
| `claude_local` | Most users — runs Claude on your Mac | Claude Code installed, Anthropic API key |
| `codex_local` | OpenAI users — runs Codex on your Mac | Codex CLI installed, OpenAI API key |
| `gemini_local` | Gemini users — runs Gemini CLI on your Mac | Gemini CLI installed, Google credentials |
| `opencode_local` | Multi-provider flexibility, switchable models | OpenCode CLI installed, relevant API keys |
| `cursor` | Cursor Agent CLI with resumable local runs | Cursor Agent CLI installed and authenticated |
| `paperclip_runner` | Native sessions and Paperclip task tools | Runner enabled, prepared execution environment, compatible provider credential |
| `pi_local` | Pi users wanting Pi's built-in tool set | Pi CLI installed, relevant API keys |
| `grok_local` | xAI users — runs the Grok Build CLI | Grok CLI installed, xAI API key or SuperGrok login |
| `hermes_local` | Persistent memory, 30+ tools, 80+ skills | Hermes Agent installed, Python 3.10+ |

For most people getting started, **`claude_local`** is the right choice. It runs directly on your Mac using the same Claude that powers Anthropic's Claude.ai, and it only needs Claude Code plus an API key wired through environment variables.

![Step 2 of the new agent dialog, "Choose an adapter", with a tile for each available adapter, from Claude Code and Codex to Google Antigravity](../../user-guides/screenshots/light/agents/adapter-type-dropdown.png)

After you pick an adapter in the new agent dialog, **Claude Code**, **Codex**, **Grok Build**, and **Google Antigravity** continue with **Next** to a step where you connect the provider. For the other adapters, **Configure agent** saves the agent and opens its **Harness / Runtime** page. The agent stays paused there under a **Finish agent setup** banner: review its harness settings, then click **Finish setup** to activate it, or to send it for approval if your company requires board approval for new agents.

> **Note:** On Paperclip Cloud, the deployment can limit which harnesses you see when you add, import, or configure an agent, so your list may be shorter than the one on this page (see [`PAPERCLIP_AVAILABLE_HARNESSES`](../../reference/deploy/environment-variables.md#cloud-managed-instances)). Grok agents connect with an xAI subscription or API key during setup.

> **Tip:** Grok Build can also run on the experimental **Paperclip Runner** adapter (`paperclip_runner`) — choose **Grok Build** as the provider. It needs Grok Build installed at a fixed path in the execution environment. See [Grok Build on Paperclip Runner](../../reference/adapters/grok-local.md#grok-build-on-paperclip-runner).

### Choose Paperclip Runner explicitly

For the native lifecycle, choose **Paperclip Runner** and then select the provider: **Codex**, **OpenCode 1.18.34**, **Claude Managed**, **AWS AgentCore**, **ACP agents**, **Cursor Cloud (experimental)**, or **Grok Build**. Under **ACP agents**, you can pick Grok Build, Claude, Cursor, GitHub Copilot, Pi, Kimi Code, or Google Antigravity. **GitHub Copilot** and **Google Antigravity** are also their own choices in the agent form's **Harness** list, so you can pick one directly without choosing **Paperclip Runner** first; either way the agent runs on the Runner, and neither needs the Runner experimental switch. To run agents on your Copilot plan, see [GitHub Copilot](../../connectors/github-copilot.md). For Antigravity, see [Google Antigravity on Paperclip Runner](../../reference/adapters/paperclip-runner.md#google-antigravity-on-paperclip-runner). Existing direct-adapter agents keep their current runtime until you change the adapter.

You don't have to do anything for Codex, Claude Code, OpenCode, or Pi: a new agent on one of those harnesses runs on Paperclip Runner automatically when it runs on macOS or on Linux x64/ARM64 with GNU libc `2.39` or newer (OpenCode and Pi stay on the Legacy runner on Linux ARM64, and so does a Claude Code agent whose environment is a Mac reached over SSH). A new Grok Build agent does the same on macOS with Apple silicon and on Linux x64 with GNU libc `2.39` or newer, but it runs only while `enableNativeRunner` is on. The agent form no longer has a **Runner** setting, so to keep the classic `codex_local`, `claude_local`, `opencode_local`, `pi_local`, or `grok_local` adapter, create or hire the agent through the API or CLI with the `legacy` runner. See [New Codex and Claude agents use the Runner](../../reference/adapters/paperclip-runner.md#new-codex-and-claude-agents-use-the-runner).

Already have a Claude Code, Codex, or Grok Build agent on the Legacy runner? If its environment qualifies, its **Harness / Runtime** page shows an **Upgrade to Paperclip Runner** notice. Click **Upgrade runner** to switch while keeping its model, account, and compatible settings. See [Upgrade an existing Claude or Codex agent](../../reference/adapters/paperclip-runner.md#upgrade-an-existing-claude-or-codex-agent).

The Runner is experimental: for providers other than Codex, OpenCode, ACP Claude, ACP Pi, GitHub Copilot, and Google Antigravity, `enableNativeRunner` defaults to on for self-hosted instances and off for Cloud-managed instances. Cursor needs a prepared pinned runtime (`paperclipai runtime setup cursor`), an explicit model, and an Agent, Plan, or Ask session mode. Its token totals and per-run dollar cost are unavailable. Kimi Code likewise needs its pinned runtime (`paperclipai runtime setup kimi`), a `KIMI_API_KEY` company secret, and an exact model; pick the **Kimi Code (Runner)** tile when you add the agent. Cursor Cloud needs no Paperclip computer because Cursor hosts it; see [Cursor Cloud on Paperclip Runner](../../reference/adapters/paperclip-runner.md#cursor-cloud-on-paperclip-runner-experimental). See [Paperclip Runner](../../reference/adapters/paperclip-runner.md), [native Cursor setup](../../reference/adapters/cursor-local.md#cursor-on-paperclip-runner), and [Kimi Code on Paperclip Runner](../../reference/adapters/paperclip-runner.md#kimi-code-on-paperclip-runner).

### Agents run in full auto by default

Agents do their work while nobody is watching, so there's no one around to answer "may I run this command?" prompts. That's why the coding adapters start in full-auto mode: Claude Code, Codex, OpenCode, and Gemini CLI agents use their tools — including tools from connected services such as MCP servers — without stopping to ask for approval.

You can dial this back per agent in the adapter's configuration. Each adapter reference page explains its own switch:

- Claude Code — `dangerouslySkipPermissions` (see [Claude Code permissions](../../reference/adapters/claude-code.md#permissions))
- Codex — `dangerouslyBypassApprovalsAndSandbox` (see [Codex permissions](../../reference/adapters/codex.md#permissions))
- OpenCode — `dangerouslySkipPermissions` (see [OpenCode](../../reference/adapters/opencode.md))

> **Tip:** Full auto is about approval prompts, not about what an agent is allowed to do in your company. Company permissions, budgets, and approval requirements still apply.

---

## Claude Code (`claude_local`)

The `claude_local` adapter runs your agent using Claude Code — Anthropic's command-line AI tool — directly on your Mac. When Paperclip triggers a heartbeat, it launches Claude Code with the agent's context and task, waits for the run to complete, and reads back what Claude did.

**What it means in practice:** Your agent thinks like Claude, can read and write files on your computer, browse the web, and run terminal commands — all within the workspace of the task it's working on. It's capable of doing real coding work, writing documents, doing research, and more.

> **Note:** On macOS and supported Linux machines, new Claude Code agents run on [Paperclip Runner](../../reference/adapters/paperclip-runner.md#new-codex-and-claude-agents-use-the-runner) by default, as **ACP agents → Claude**. To use `claude_local` instead, create the agent through the API or CLI with the `legacy` runner.

### Prerequisites

- Claude Code installed on your Mac ([claude.ai/code](https://claude.ai/code))
- An Anthropic API key ([console.anthropic.com](https://console.anthropic.com))

### Configuration fields

**Working directory (deprecated)**
You won't see this field when you create a new agent. It only appears when you edit an older local agent that already has a working directory saved, and it's there as a legacy fallback. New agents get their folder from the task's project workspace instead, so set up a [project workspace](../projects-workflow/workspaces.md) rather than pointing each agent at a folder. If an older agent still shows the field, you can leave it as it is or clear it once the agent's work lives in a project.

**Model**
Which Claude model to use. If you leave it blank, Paperclip uses `claude-opus-5-5`. Some common choices:
- `claude-opus-5-6`, `claude-opus-5-5`, or `claude-opus-5` — at a higher cost. Good for your CEO or complex strategic agents.
- `claude-sonnet-5-6`, `claude-sonnet-5-5`, or `claude-sonnet-5` — fast, capable, lower cost. Good for worker agents doing routine tasks. Sonnet 5.5 needs Claude Code `2.1.284` or newer.
- Claude Opus 5.6 and Claude Sonnet 5.6 need Claude Code `2.1.354` or newer.
- `claude-fable-5-2` — Claude Fable 5.2, at the top of the picker. It needs Claude Code `2.1.321` or newer.

When in doubt, start with Sonnet for workers and Opus for the CEO. The **effort** options next to the model change with the model you pick — Opus 4.7, 4.8, 5, 5.5, and 5.6, Sonnet 5, 5.5, and 5.6, Haiku 5.5, and Fable 5, 5.1, and 5.2 add `xhigh` and `max`. See [Claude Code — Reasoning Effort](../../reference/adapters/claude-code.md#reasoning-effort).

**Environment variables**
The agent form includes an **Environment variables** section. Add `ANTHROPIC_API_KEY` there, either as a plain value or as a secret reference. If you're not sure what key name to use, `ANTHROPIC_API_KEY` is the standard one.

**Timeout (`timeoutSec`)**
How long a single heartbeat run is allowed to take before Paperclip cuts it off. On an existing agent, it's the `timeoutSec` key in `adapterConfig`, which you edit on the agent's **Advanced** page (see [Edit an agent as YAML](./agent-configuration-yaml.md)). It starts at `0`, which means no timeout. If you set one, leave plenty of headroom — complex coding tasks can run for 10 minutes or more, and a limit that's too low cuts agents off mid-task.

![Ada's Harness / Runtime page with Claude Code as the harness, Claude Sonnet 5.5 as the model, Thinking effort on Auto, Permission mode, Environment override, the Test your agent card, and GITHUB_TOKEN bound to a secret under Environment variables](../../user-guides/screenshots/light/agents/claude-local-config-filled.png)

### Common errors

**"Claude Code not found"** — Claude Code isn't installed, or isn't on the system PATH. Install it from [claude.ai/code](https://claude.ai/code) and then click **Run test** in the **Test your agent** card (at the bottom of the agent's **Harness / Runtime** page) to verify Paperclip can find it.

**"API key invalid"** — Check that the environment variable name matches exactly what you've configured, and that the key itself starts with `sk-ant-`. Anthropic keys are case-sensitive.

**"Timeout"** — The heartbeat ran longer than your timeout setting. Increase the timeout value, or break the task into smaller pieces so each heartbeat can finish faster.

---

## Codex (`codex_local`)

The `codex_local` adapter runs your agent using OpenAI's Codex CLI on your Mac. It works the same way as `claude_local` but uses OpenAI models instead of Anthropic.

> **Note:** On macOS and supported Linux machines, new Codex agents run on [Paperclip Runner](../../reference/adapters/paperclip-runner.md#new-codex-and-claude-agents-use-the-runner) by default. To use `codex_local` instead, create the agent through the API or CLI with the `legacy` runner.

### Prerequisites

- OpenAI Codex CLI installed on your Mac
- An OpenAI API key ([platform.openai.com](https://platform.openai.com))

### Configuration fields

The fields are the same as `claude_local` — mainly model selection and environment variables — but pointing to OpenAI instead of Anthropic. As with Claude Code, **Working directory (deprecated)** only appears when you edit an older agent that already has one saved.

**Model** examples for Codex:
- `gpt-6.1-sol` — the default and the normal starting point, with reasoning effort up to `ultra`
- `gpt-6.3-astra` — at the top of the picker. With ChatGPT sign-in it needs Codex CLI `0.177.3` or newer
- `gpt-6.2-sol` or `gpt-6.2-astra` — the GPT-6.2 models. With ChatGPT sign-in they need Codex CLI `0.169.1` or newer
- `gpt-5.6-sol` — the previous default, still available if you'd rather stay on it
- `gpt-6-astra`, `gpt-6-sol`, or `gpt-6-luna` — the GPT-6 family, with extra reasoning-effort levels
- `o4-mini` — fast and cost-effective for routine tasks

See [Codex — Models](../../reference/adapters/codex.md#models) for the full list.

![The Harness card on Kai's Harness / Runtime page with Codex as the harness, its authentication note, the gpt-6.1-sol model, and Thinking effort on Auto](../../user-guides/screenshots/light/agents/codex-local-config.png)

---

## OpenCode (`opencode_local`)

The `opencode_local` adapter runs your agent using OpenCode — a flexible, open-source AI terminal tool that supports multiple providers. It lets you configure exactly which model and provider to use via the `adapterConfig.model` field in `provider/model` format.

**When to use this:** If you want to switch between providers easily, or use a model not available through `claude_local` or `codex_local` directly.

> **Note:** On macOS and supported Linux x64 machines, new OpenCode agents run on [Paperclip Runner](../../reference/adapters/paperclip-runner.md#what-carries-over-for-opencode) by default, with `provider: "opencode"`. To use `opencode_local` instead, create the agent through the API or CLI with the `legacy` runner.

The configuration is similar to the other local adapters, with an additional **Model** field in `provider/model` format (e.g., `anthropic/claude-opus-4-6` or `openai/gpt-5.3-codex`).

---

## Other adapters you may see

Three built-in adapter types aren't listed in the agent form's **Harness** dropdown, so you can't pick them directly from the UI today. They're fully functional in the runtime — you just configure them via the API or an imported company export until the UI picker lands.

- `openclaw_gateway` — remote OpenClaw instances reached over the WebSocket gateway protocol. Today, the normal path is the external-agent invite flow in the add-agent dialog. See [OpenClaw Gateway](../../reference/adapters/openclaw-gateway.md).
- `http` — webhook-style invocation into your own service. Aimed at developers building custom agent integrations. See [HTTP](../../reference/adapters/http.md).
- `process` — runs an arbitrary local command or script. See [Process](../../reference/adapters/process.md).

External adapter plugins can also be installed — they appear in the dropdown once loaded.

---

## HTTP Webhook (`http`)

> **Info:** The `http` adapter is currently not selectable from the agent-config dropdown. Configure it via the API or an imported company export for now.

The `http` adapter connects to a web server or cloud function that you control. When a heartbeat fires, Paperclip sends an HTTP request to your endpoint with the agent's context and tasks. Your endpoint processes the work and sends results back.

**When to use this:** When your agent lives in the cloud, runs on a different machine, or is built on a platform that accepts webhook calls.

### Configuration fields

**Webhook URL** (`url`)
The full URL Paperclip will call when a heartbeat fires. This must be publicly accessible or reachable from your Paperclip instance. It's the one HTTP-specific field shown in the **Configuration** card on the agent's **Harness / Runtime** page.

**Headers** (`headers`)
Extra request headers — typically a secret token, so your server can verify the call came from Paperclip and not someone else. Set this in the adapter config through the API or a company export; the form doesn't show it.

**Timeout** (`timeoutMs`)
How long Paperclip waits for a response, in milliseconds, before treating the heartbeat as failed. Also set through the API or a company export.

> **Note:** The HTTP adapter is aimed at developers building custom agent integrations. If you're using a standard AI provider locally, `claude_local` or `codex_local` is the simpler choice.

---

## Shell Process (`process`)

> **Info:** The `process` adapter is currently not selectable from the agent-config dropdown. Configure it via the API or an imported company export for now.

The `process` adapter runs a command on the same machine as Paperclip. When a heartbeat fires, Paperclip executes the command you specify, passing the agent's context as stdin or environment variables.

**When to use this:** For custom scripts, local automation, or agents built on tools that don't have their own dedicated adapter.

### Configuration fields

**Command**
The executable command and any arguments. The command must be accessible from the machine running Paperclip.

**Working directory**
Where to run the command.

**Environment variables**
Additional environment variables to set for the process (e.g., API keys, paths).

---

## Getting API keys

If you haven't set up an API key yet, here's how:

<!-- tabs: Anthropic (Claude), OpenAI -->

<!-- tab: Anthropic (Claude) -->

1. Go to [console.anthropic.com](https://console.anthropic.com) and sign in or create an account
2. In the left sidebar, click **API Keys**
3. Click **Create Key**
4. Give it a name you'll recognise (e.g. "Paperclip")
5. Copy the key immediately — it starts with `sk-ant-` and is only shown once

Store it somewhere safe (a password manager works well). You'll use the environment variable name `ANTHROPIC_API_KEY` when configuring the adapter.

> **Warning:** Copy the key immediately after creating it. Anthropic shows it only once. If you lose it, you'll need to create a new one and update your adapter configuration.

<!-- tab: OpenAI -->

1. Go to [platform.openai.com](https://platform.openai.com) and sign in or create an account
2. Click your profile icon in the top right, then click **API keys**
3. Click **Create new secret key**
4. Give it a name (e.g. "Paperclip") and click **Create secret key**
5. Copy the key immediately — it starts with `sk-` and is only shown once

Store it somewhere safe. You'll use the environment variable name `OPENAI_API_KEY` when configuring the adapter.

> **Warning:** Copy the key immediately after creating it. OpenAI shows it only once. If you lose it, you'll need to create a new one and update your adapter configuration.

<!-- /tabs -->

---

## You're set

You now understand what adapters are and how to configure the most common ones. The next guide covers execution workspaces — the isolated code environments that agents work within when doing file-based tasks.

[Execution Workspaces →](../projects-workflow/workspaces.md)
