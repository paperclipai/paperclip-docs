---
paperclip_version: v2026.1207.0
seo_title: Adapters Overview
seo_description: Adapters connect Paperclip's control plane to the runtime that does the work. Start here to compare the options and pick one per agent you hire.
---

# Adapters Overview

An adapter connects Paperclip's control plane to the runtime that does an agent's work, such as Claude Code or Codex running on your machine. Each agent you hire uses one adapter, and this section helps you choose one, understand what Paperclip expects from it, or build a new adapter package.

---

## What An Adapter Does

Every adapter is responsible for the same core jobs:

1. Launch or call the underlying runtime.
2. Pass the agent's company, task, and wake context through.
3. Capture results, session state, and usage metadata.
4. Validate the environment before a run starts.
5. Optionally provide a custom UI transcript parser and skills sync behavior.

> **Note:** Paperclip orchestrates agents. The adapter decides how the runtime starts, how it keeps state, and how its output is interpreted.

---

## Choose An Adapter

| Use case | Start here |
|---|---|
| Claude Code on your machine | [Claude Code](./claude-code.md) |
| OpenAI Codex CLI on your machine | [Codex](./codex.md) |
| Gemini CLI on your machine | [Gemini CLI](./gemini-cli.md) |
| Google Antigravity (Gemini 4 & 3.8 Flash on Paperclip Runner) | [Google Antigravity](./antigravity.md) |
| Cursor Agent CLI on your machine | [Cursor Local](./cursor-local.md) |
| OpenCode CLI with provider/model routing | [OpenCode](./opencode.md) |
| Pi CLI with its built-in tool set | [Pi](./pi.md) |
| Hermes Agent with persistent memory and 30+ tools | [Hermes](./hermes.md) |
| Grok Build CLI on your machine | [Grok Local](./grok-local.md) |
| Kimi Code CLI on your machine | [Kimi Code](./kimi-local.md) |
| OpenClaw over a WebSocket gateway | [OpenClaw Gateway](./openclaw-gateway.md) |
| A custom shell command or script | [Process](./process.md) |
| A webhook or cloud service you control | [HTTP](./http.md) |
| A standalone npm package or local plugin | [External Adapters](./external-adapters.md) |
| Writing a new adapter package from scratch | [Creating an Adapter](./creating-an-adapter.md) |
| Building a custom run-log parser | [Adapter UI Parser Contract](./adapter-ui-parser.md) |

If you are starting from scratch, the most common path is:

1. Pick a local adapter if the agent runs on the same machine as Paperclip.
2. Pick `process` if the runtime is just a command.
3. Pick `http` if the runtime lives behind an API or webhook.
4. Use an external adapter plugin when you want independent versioning and installation.

---

## Built-In Adapters

These adapters ship with Paperclip and are always available in the host:

| Adapter | Type key | UI availability | Best for |
|---|---|---|---|
| [Claude Code](./claude-code.md) | `claude_local` | Selectable (recommended) | Claude Code runs with session persistence, skills sync, and structured transcript parsing. |
| [Codex](./codex.md) | `codex_local` | Selectable (recommended) | Codex CLI runs with session persistence and managed `CODEX_HOME`. |
| [Gemini CLI](./gemini-cli.md) | `gemini_local` | Selectable | Gemini CLI runs with resume support and local skills sync. |
| [Cursor Local](./cursor-local.md) | `cursor` | Selectable | Cursor Agent CLI runs with `--resume` session continuity and structured stream output. |
| [OpenCode](./opencode.md) | `opencode_local` | Selectable | OpenCode CLI runs with provider/model routing and `--session` resume. |
| [Pi](./pi.md) | `pi_local` | Selectable | Pi CLI runs with its built-in tool set and provider/model routing. |
| [Hermes](./hermes.md) | `hermes_local` | Selectable | Hermes Agent runs with persistent memory, 30+ tools, 80+ skills, and multi-provider routing. |
| [Grok Local](./grok-local.md) | `grok_local` | Selectable | Grok Build CLI runs with `--resume` session continuity, streaming reasoning output, and skills staged into `.claude/skills`. |
| [Paperclip Runner](./paperclip-runner.md) | `paperclip_runner` | Experimental; instance setting applies | Native run lifecycle, durable session recovery, and qualified Codex, OpenCode, Claude, Grok, Cursor, GitHub Copilot, Pi, and Kimi Code providers. |
| [Kimi Code](./kimi-local.md) | `kimi_local` | Selectable | Kimi Code CLI runs on the shared ACP engine with headless-CLI fallback, session resume, and per-run skills injection. |
| [OpenClaw Gateway](./openclaw-gateway.md) | `openclaw_gateway` | Not listed (use OpenClaw invite flow) | Remote OpenClaw instances reached over the WebSocket gateway protocol. |
| [Process](./process.md) | `process` | Not listed (API / import only) | Shell commands, scripts, and custom local runtimes. |
| [HTTP](./http.md) | `http` | Not listed (API / import only) | Webhook-style invocation into your own service. |

> **Info:** The **Harness** dropdown in the agent form doesn't list `openclaw_gateway`, `process`, or `http`. They're fully functional in the runtime — you just can't pick them manually from the UI yet. Configure them via the API or an imported company export until direct UI selection lands. An agent that's already saved with `process` or `http` still shows that harness, and editing other settings keeps it.

---

## Native Paperclip Runner

Choose **Paperclip Runner** when you want the native run lifecycle and built-in task tools. When you pick a harness such as Claude or Pi in the agent form, that choice already sets the Runner profile, so there's no separate **ACP agent** selector to fill in. Existing direct adapters keep their own paths; enabling the feature does not migrate them.

New Codex, Claude Code, OpenCode, and Pi agents get the Runner automatically on macOS and on Linux x64/ARM64 with GNU libc `2.39` or newer (OpenCode and Pi stay on the Legacy runner on Linux ARM64, and so does Claude Code in an SSH environment on macOS). New Grok Build agents get it too, on macOS ARM64 and on Linux x64 with the same GNU libc minimum. To keep `codex_local`, `claude_local`, `opencode_local`, `pi_local`, or `grok_local`, create the agent with `runner: "legacy"` through the API or `--runner legacy` in the CLI, because the agent form no longer has a **Runner** setting. For the other providers except GitHub Copilot, Google Antigravity, and OpenAI Dot, the `enableNativeRunner` default is on for self-hosted instances and off for Cloud-managed instances. **GitHub Copilot** and **Google Antigravity** are also their own choices in the agent form's **Harness** list; picking one saves a Runner agent with that ACP runtime. **ACP agents** include qualified **Cursor**, **Pi**, **GitHub Copilot**, and **Google Antigravity** runtimes; Antigravity runs on macOS (ARM64 and x64), Linux x64, and Linux ARM64 hosts after `paperclipai runtime setup antigravity`, and in Linux x64 cloud environments (see [Google Antigravity on Paperclip Runner](paperclip-runner.md#google-antigravity-on-paperclip-runner)); Copilot runs on your Copilot plan through a token you connect under **Plugins → GitHub Copilot** (see [GitHub Copilot](../../connectors/github-copilot.md)). Cursor uses a pinned runtime you prepare with `paperclipai runtime setup cursor`, an explicit model, and Agent, Plan, or Ask session mode; Pi uses `paperclipai runtime setup pi` and an explicit `provider/model` ID. Kimi Code uses a pinned runtime you prepare with `paperclipai runtime setup kimi`, a `KIMI_API_KEY` company secret, and an exact model; see [Kimi Code on Paperclip Runner](paperclip-runner.md#kimi-code-on-paperclip-runner). Grok has a separately pinned native runtime. Experimental **Cursor Cloud** runs in Cursor's hosted environment with no Paperclip computer; see [Cursor Cloud on Paperclip Runner](paperclip-runner.md#cursor-cloud-on-paperclip-runner-experimental). See [Paperclip Runner](paperclip-runner.md), [Cursor](cursor-local.md#cursor-on-paperclip-runner), and [Grok](grok-local.md#grok-build-on-paperclip-runner).

---

## External Adapters

External adapters are installed separately and loaded at startup from the adapter plugin store. They behave like built-ins once installed, but they live in their own package and can be versioned independently.

Install them from the Board UI or via `POST /api/adapters/install`.

See:

- [External Adapters](./external-adapters.md)
- [Adapter UI Parser Contract](./adapter-ui-parser.md)
- [Creating an Adapter](./creating-an-adapter.md)

---

## Common Concepts

| Concept | Why it matters |
|---|---|
| `cwd` | The adapter's working directory. Most local adapters require an absolute path. |
| `env` | Environment variables passed into the runtime. Secret refs are preferred for sensitive values. |
| Session state | Lets an adapter resume the same conversation or command state on the next heartbeat. |
| Skills | Adapter-specific logic for making Paperclip skills visible to the runtime. |
| `testEnvironment()` | The adapter's readiness check. The UI uses it before you save or run the adapter. |
| UI parser | Converts stdout into structured transcript entries for the run viewer. |

### The environment a remote command gets

When an agent runs in an SSH or sandbox environment, the commands Paperclip runs there get the run's own environment, not a copy of the Paperclip server's. If an adapter hands an SSH command, a sandbox command, or the agent launch a copy of the server's environment anyway, Paperclip removes every variable whose value matches the server's before the command runs. The server logs `Removed inherited settings from a remote command` with the adapter and the kind of command, once per adapter and kind.

Behind a proxy or a private npm registry? On a sandbox target, the steps that install and find a local CLI adapter's command (Claude Code, Codex, Cursor, Gemini, Grok, Kimi, OpenCode, and Pi) also get the server's `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, and `NO_PROXY`, and its `NPM_CONFIG_REGISTRY` when that URL has no username or password. Each name counts in uppercase or lowercase. The run's own value wins when it sets one. None of these are added when the instance runs agent commands only in the managed sandbox.

> **Tip:** If you are unsure which page to read first, start with the adapter that matches the runtime you already use, then open the external or custom adapter docs only if you need to package or extend it.

---

## Feedback Granularity

Want to watch an agent think while it works? How much live detail you get in a run's transcript comes down to which adapter you pick.

Every adapter streams its stdout to the run log, and Paperclip renders it live as the agent works — even runs on sandbox execution targets, whose logs are tailed incrementally so you see them fill in. What differs is the *structure*: the richer the event stream an adapter emits, the more the transcript can show you beyond raw output.

Here are the rough tiers, richest first:

- **ACP engine — full structured event stream.** When `claude_local`, `codex_local`, `gemini_local`, or `kimi_local` runs through the Agent Client Protocol — the default `engine: auto`, or a forced `engine: acp` — it emits a JSONL event for each meaningful moment: session identity, status (progress text plus context-window usage), assistant and thinking token deltas, tool-call title and status updates as calls progress, a result stop-reason summary, and errors. The transcript renders these as live-updating message, thinking, tool, and status blocks — and repeated tool-call status updates fold into a single tool card instead of stacking.
- **CLI wrappers (`claude_local` / `codex_local` / `gemini_local` on `engine: cli`, plus `cursor`, `opencode_local`, …) — the CLI's own stream.** These parse each CLI's streaming JSON output: assistant text, tool calls and results, and a final usage/cost summary. You get as much detail as the CLI itself prints.
- **Paperclip Runner — native lifecycle and structured activity.** The native route renders provider activity and Paperclip tools through its own transcript path. Capability and accounting support vary by provider; Cursor and native Grok do not supply authoritative per-run cost totals.
- **Generic adapters (`process`, `http`) — plain output.** You see stdout and stderr lines with no structured transcript.

If you're running sandbox workers, leave `engine` on `auto` so the adapter uses ACP when the sandbox provides Paperclip's bidirectional process session. A sandbox that only runs one-shot commands, and non-sandbox remote targets, fall back to the CLI lane. Sandbox run logs stream live either way, but the richer event stream makes the transcript and status line more useful while a remote run is in flight.

---

## Next Steps

- [Paperclip Runner](./paperclip-runner.md)
- [Claude Code](./claude-code.md)
- [Codex](./codex.md)
- [Gemini CLI](./gemini-cli.md)
- [Google Antigravity](./antigravity.md)
- [Cursor Local](./cursor-local.md)
- [OpenCode](./opencode.md)
- [Pi](./pi.md)
- [Hermes](./hermes.md)
- [Grok Local](./grok-local.md)
- [Kimi Code](./kimi-local.md)
- [OpenClaw Gateway](./openclaw-gateway.md)
- [Process](./process.md)
- [HTTP](./http.md)
- [External Adapters](./external-adapters.md)
