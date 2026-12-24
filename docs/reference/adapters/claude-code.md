---
paperclip_version: v2026.1214.0
seo_title: Claude Code Adapter
seo_description: Run Anthropic's Claude Code CLI on the Paperclip host, with session persistence, skills injection, and configuration managed from your agent.
---

# Claude Code

The Claude Code adapter, `claude_local`, runs Anthropic's Claude Code CLI on the same machine as Paperclip, so a Paperclip agent can work as a local coding agent. Use it when you already use Claude Code on that machine and want the agent to pick up the same Claude session on each heartbeat, and to read and write files in its working directory.

> **Heads-up:** New Claude Code agents now run on [Paperclip Runner](paperclip-runner.md#new-codex-and-claude-agents-use-the-runner) by default when the execution environment is macOS or Linux x64/ARM64 with GNU libc `2.39` or newer (a Mac reached over SSH stays on the Legacy runner unless you ask for the Runner through the API or CLI). Those agents are saved as `paperclip_runner` with `provider: "acpx"` and `acpxAgent: "claude"`, and a blank model resolves to `claude-opus-5-5`. To keep the classic adapter described on this page, create or hire the agent with `runner: "legacy"` through the API, or `--runner legacy` in the CLI. The agent form no longer has a **Runner** setting. Existing agents keep the runner they already have.

---

## When To Use

- You already use Claude Code on the host machine.
- You want a local agent that can read and write files in a working directory.
- You want Paperclip to resume the same Claude session across heartbeats.
- You want the adapter to sync Paperclip skills into Claude's skill path automatically.

## When Not To Use

- The agent runs on another machine or behind a webhook. Use [HTTP](./http.md) instead.
- You only need a one-shot script or command. Use [Process](./process.md).
- Claude Code is not installed or is not available on `PATH`.

---

## Common Fields

| Field | Required | Notes |
|---|---:|---|
| `cwd` | no | Deprecated. A legacy fallback working directory, used only when a run has no project workspace. The create flow no longer shows it, and an existing agent that still has a value shows it as **Working directory (deprecated)**. Set the repository on the [project](../../guides/projects-workflow/projects.md) instead. |
| `engine` | no | How Claude Code is run: `auto` (the default — runs ACP), `acp` (always the Agent Client Protocol), or `cli` (always the classic Claude CLI). See [ACP Engine](#acp-engine). |
| `model` | no | Claude model id. Common choices include `claude-opus-5-6`, `claude-sonnet-5-6`, `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-sonnet-5-5[1m]` (Sonnet 5.5 with a 1M context window), `claude-opus-4-8`, `claude-sonnet-5`, `claude-fable-5-2`, and `claude-fable-5-1`. |
| `promptTemplate` | no | Prompt template used for the run. |
| `env` | no | Environment variables passed to Claude Code. Secret refs are supported. |
| `command` | no | Defaults to `claude`. Override only if you need a different executable path. |
| `extraArgs` | no | Extra CLI arguments appended to the Claude invocation. |
| `effort` | no | Reasoning effort passed with `--effort`. The choices depend on the model — see [Reasoning Effort](#reasoning-effort). In a sandbox environment whose Claude CLI is too old to advertise `--effort`, Paperclip drops the flag and warns you to upgrade the environment's Claude Code to restore reasoning-effort control. |
| `chrome` | no | Passes `--chrome` when enabled. |
| `maxTurnsPerRun` | no | Caps the number of agentic turns in one heartbeat. Defaults to `300`. [Paperclip Runner](paperclip-runner.md#what-carries-over-for-claude) ignores it and shows a warning. |
| `dangerouslySkipPermissions` | no | Defaults to `true` because Paperclip runs Claude in headless `--print` mode. When on, local and remote runs alike get `--dangerously-skip-permissions`, covering built-in and connected tools. See [Permissions](#permissions). |
| `timeoutSec` | no | Run timeout in seconds. On local and SSH targets, `0` means no adapter wall-clock timeout. On a sandbox target, `0` or an unset value uses the 14,400-second sandbox default; use a positive value to override it or a negative value to opt out of the adapter timeout. |
| `graceSec` | no | Grace period before a forced stop. |
| `workspaceStrategy` | no | Execution workspace strategy, such as `git_worktree`. |
| `workspaceRuntime` | no | Reserved workspace runtime metadata. |

> **Note:** Claude Code is a headless adapter. The environment test is more important here than in a normal CLI session because Paperclip needs to know the command, path, auth mode, and model all work together.

### OpenRouter requests

When `ANTHROPIC_BASE_URL`, from the agent's environment or the server's, points at OpenRouter, Paperclip keeps your `ANTHROPIC_CUSTOM_HEADERS` and adds its own app attribution headers (`HTTP-Referer`, `X-Title`, `X-OpenRouter-Title`, and `X-OpenRouter-Categories`). Your authentication and routing headers stay as they are, but attribution headers with those names are replaced.

---

## Permissions

Paperclip runs Claude Code without anyone watching, so there's no one to click "approve" on a permission prompt. With `dangerouslySkipPermissions` on (the default), Claude runs in full-auto mode: it can use its built-in tools and any tools from connected services — such as MCP servers — without stopping to ask.

This works the same whether the agent runs on the Paperclip host or on a remote target. Remote runs used to get a hand-picked list of allowed tools instead of full bypass; that list missed connected tools and anything Claude added in later releases, so remote runs now get the same full bypass as local ones.

A couple of things to know:

- **Sandboxes running as root.** Claude refuses full bypass when it runs as the root user, unless it knows it's inside a sandbox. When the agent runs in a Paperclip-managed sandbox, Paperclip sets `IS_SANDBOX=1` so Claude accepts the bypass there.
- **Other root processes.** Outside a managed sandbox, run Claude as a non-root user. Paperclip doesn't quietly fall back to a narrower permission mode — if Claude refuses to launch, the run fails so you can fix the setup.

> **Tip:** Want Claude to stop and refuse anything it would normally ask about? Set `dangerouslySkipPermissions` to `false`. Keep in mind that in a headless run, a tool that needs approval simply won't run.

### Prompts blocked by a hook

On the CLI engine (`engine: "cli"`), if a `UserPromptSubmit` hook in your Claude setup blocks the prompt Paperclip sends, the run fails with the error code `claude_prompt_blocked_by_hook` and the message "Claude prompt was blocked by a UserPromptSubmit hook:" followed by the hook's reason, or "blocked by hook" when it gave none. The run keeps no summary.

---

## Reasoning Effort

The `effort` choices in the agent form follow the model you pick:

| Model | Effort levels |
|---|---|
| `claude-opus-5-6`, `claude-opus-5-5`, `claude-opus-5`, `claude-opus-4-8`, `claude-opus-4-7`, `claude-sonnet-5-6`, `claude-sonnet-5-5`, `claude-sonnet-5-5[1m]`, `claude-sonnet-5`, `claude-haiku-5-5`, `claude-fable-5-2`, `claude-fable-5-1`, `claude-fable-5` | `low`, `medium`, `high`, `xhigh`, `max` |
| `claude-opus-4-6`, `claude-sonnet-4-6` | `low`, `medium`, `high`, `max` |
| `claude-haiku-4-5` and other `claude-haiku-*` models | No effort control |
| Other models | `low`, `medium`, `high` |

The same levels apply to the Bedrock versions of these models. If you switch to a model that doesn't support the effort you had selected, the form clears the effort so it falls back to Auto.

---

## ACP Engine

Claude Code can run through one of two engines — ACP or the classic Claude CLI — selected by the `engine` field:

- **`auto` (default) — ACP.** Paperclip runs Claude through the Agent Client Protocol (ACP). If the host doesn't meet the ACP prerequisites, the run fails with a setup error explaining why — Paperclip never switches engines on its own.
- **`acp` — always ACP.** Force the Agent Client Protocol path.
- **`cli` — always the Claude CLI.** Force the classic CLI wrapper and skip ACP entirely.

ACP gives you a richer, structured live transcript: session identity, status with context-window usage, assistant and thinking token deltas, and tool-call updates that fold into a single card as they progress. That extra detail is most useful when you're watching a sandbox run stream in.

When the engine resolves to ACP (`auto` or `acp`), these extra fields apply:

| Field | Default | Notes |
|---|---|---|
| `agentCommand` | package-local `claude-agent-acp` | Optional override for the Claude ACP server command. |
| `mode` | `persistent` | `persistent` keeps ACP session state between runs; `oneshot` starts fresh each run. |
| `nonInteractivePermissions` | `deny` | What to do if the ACP agent asks for input outside an interactive session — `deny` the request or `fail` the run. |
| `stateDir` | Paperclip-managed | Optional ACP session-state directory. Defaults to Paperclip's company- and agent-scoped storage. |
| `warmHandleIdleMs` | `0` | How long to keep the ACP process warm between runs, in milliseconds. `0` closes it after each run while still retaining persistent session state. |
| `stalledToolTimeoutSec` | `1800` | Ends the turn as failed with `acpx_tool_stalled` when a pending tool call gets no ACP update for this many seconds. `0` turns the watchdog off. |

> **Heads-up:** Remove any variable whose name starts with `ACPX_AUTH_` from the Paperclip server's own environment. ACP would use it to sign in every agent with the host's credentials, so while one is set, each ACP run fails before it starts with `Remove <names> from the Paperclip server environment; ACPX would use it to authenticate agents.` This applies to every agent on the ACP engine, including Codex and Gemini.

### Tool calls that stop responding

On ACP, a tool call that goes quiet can't hold a run open forever:

- **Stalled tool calls end the turn.** If a pending tool call gets no updates for 30 minutes, Paperclip ends the turn as failed with `acpx_tool_stalled`. The default always stays at least 15 minutes longer than any `MCP_TOOL_TIMEOUT` or `BASH_MAX_TIMEOUT_MS` you set in `env`, so Claude's own limits fire first. Set `stalledToolTimeoutSec` to change the bound, or `0` to turn it off. The run result also notes whether the stalled call had asked for permission.
- **MCP tool calls get a deadline.** When a run attaches runtime MCP servers, Paperclip sets `MCP_TOOL_TIMEOUT` to 15 minutes (`900000` ms) for Claude, so one hung MCP tool can't stall the turn. A value you set yourself in `env` wins.

> **Heads-up:** ACP is where the old standalone `acpx_local` adapter's capabilities now live. That adapter has been retired — pick `claude_local` (or `codex_local` / `gemini_local`) and leave `engine` on `auto` to get ACP by default.

### ACP in sandbox environments

You can keep `engine` on `auto` when this agent runs in a Paperclip sandbox environment. If that sandbox provides Paperclip's bidirectional process session, Paperclip keeps the ACP engine and its structured live transcript; you do not add a separate bridge setting to the adapter config.

An environment that only runs one-shot commands cannot host an ACP session, so an `auto` run there fails with a setup error rather than switching to the Claude CLI. Set `engine: "cli"` when you want the CLI lane — for example on such environments.

In the default `approve-all` ACP permission mode, a sandbox session starts Claude in `bypassPermissions`, so tool calls don't wait on a permission round trip that Paperclip would approve anyway. That round trip was where tool calls could stall until `acpx_tool_stalled` ended the turn. Agents set to `approve-reads` or `deny-all`, and runs on a managed AI connection, keep Claude's normal permission flow.

### Sandbox memory limits

A sandbox has a fixed memory limit, and a heavy tool command such as a type check or a dependency install can use most of it. When memory runs out, the kernel kills a process, and you don't want that to be Claude Code itself.

So when Claude Code runs in a sandbox environment, or over SSH on a managed AI connection that doesn't use the host's own sign-in, Paperclip installs a small `tool-shell-prefix.sh` script and points `CLAUDE_CODE_SHELL_PREFIX` at it. The script raises each tool command's `oom_score_adj` to `1000`, which makes the command the kernel's first choice. If you set `CLAUDE_CODE_SHELL_PREFIX` in the adapter's `env` yourself, Paperclip keeps your value and doesn't install the script. The script comes with Paperclip's managed Claude config, so you don't get it if a `CLAUDE_CONFIG_DIR` in the adapter's `env` keeps Paperclip from materializing that config.

---

## Model Discovery

When you pick a model in the agent config form, Claude Code fills the model dropdown from a live query to Anthropic's API instead of a hard-coded list — so a Claude model that shipped after your last Paperclip update still shows up without waiting for a new release.

Here's how the list is built:

- **With an API key.** If `ANTHROPIC_API_KEY` is set, the adapter calls the Anthropic models endpoint (`/v1/models`) — at `ANTHROPIC_BASE_URL` if you've set one, otherwise `https://api.anthropic.com` — and offers everything it returns. The live results are merged with Paperclip's built-in list and de-duplicated, so you always see at least the known-good models, plus anything new from your account.
- **On Bedrock.** If the adapter detects AWS Bedrock (for example `CLAUDE_CODE_USE_BEDROCK=1`), it offers the region-qualified Bedrock model IDs instead, such as `us.anthropic.claude-opus-5-5`, `us.anthropic.claude-sonnet-5-5`, `us.anthropic.claude-sonnet-5`, and `us.anthropic.claude-fable-5-1`. Claude Fable 5.2, Opus 5.6, and Sonnet 5.6 are the exceptions: Paperclip lists them on Bedrock only under their global IDs, `global.anthropic.claude-fable-5-2`, `global.anthropic.claude-opus-5-6`, and `global.anthropic.claude-sonnet-5-6`.
- **No key, or the lookup fails.** If there's no API key, or the request times out or comes back empty, you simply get Paperclip's built-in fallback list. Discovery never blocks you from saving an adapter.

Whichever way the list is built, the dropdown shows it in the same order the Claude app uses, so you find the model you expect where you expect it. The newest release of each family comes first, from most to least capable — Fable, Mythos, Opus, Sonnet, then Haiku — followed by older releases grouped by family with the newest versions first. A model alias sorts ahead of its dated snapshots, and any id that doesn't look like a Claude model keeps its place at the end of the list.

Discovered models are cached for about a minute (keyed to the API key and base URL in use), so reopening the form is instant. When you want the freshest list — say you've just been granted access to a new model — use the model field's **refresh** control to force a new lookup that bypasses the cache.

> **Tip:** The `model` field still accepts any model id you type in. Discovery is there to save you from remembering exact identifiers, not to restrict you to the listed choices.

> **Heads-up:** Some newer models need a minimum Claude Code version on the CLI lane:
>
> - Claude Opus 5.6 (`claude-opus-5-6`, or `global.anthropic.claude-opus-5-6` on Bedrock) and Claude Sonnet 5.6 (`claude-sonnet-5-6`, or `global.anthropic.claude-sonnet-5-6` on Bedrock) need Claude Code `2.1.354` or newer.
> - Claude Opus 5.5 (`claude-opus-5-5`, or `us.anthropic.claude-opus-5-5` on Bedrock) needs Claude Code `2.1.280` or newer.
> - Claude Sonnet 5.5 (`claude-sonnet-5-5` or `claude-sonnet-5-5[1m]`, or `us.anthropic.claude-sonnet-5-5` on Bedrock) needs Claude Code `2.1.284` or newer.
> - Claude Haiku 5.5 (`claude-haiku-5-5`, or `us.anthropic.claude-haiku-5-5` on Bedrock) needs Claude Code `2.1.293` or newer.
> - Claude Fable 5.2 (`claude-fable-5-2`, or `global.anthropic.claude-fable-5-2` on Bedrock) needs Claude Code `2.1.321` or newer.
> - Claude Fable 5.1 (`claude-fable-5-1`, or `us.anthropic.claude-fable-5-1` on Bedrock) needs Claude Code `2.1.251` or newer.
>
> On Bedrock, the region prefix doesn't change the minimum: an ID that starts with `eu.`, `apac.`, `jp.`, or `au.` instead of `us.` or `global.` needs the same version.
>
> If the installed CLI is older, the environment test and the run both fail fast with `claude_cli_version_incompatible` instead of launching against an unsupported binary — upgrade Claude Code on the target host to use the model.
>
> In a sandbox environment there's usually nothing for you to upgrade. When the sandbox's default `claude` command is too old for the selected model, Paperclip installs the exact minimum version into a private folder in the workspace (`.paperclip-runtime/claude-cli/<version>`), verifies it, and uses it for both the environment test and normal runs, reusing it next time. The image's own CLI, your model, your account, and your engine stay as they are. If the install or the version check fails, you still get `claude_cli_version_incompatible`. Local and SSH targets and custom `command` values stay yours to upgrade.
>
> The ACP engine checks the same minimums. On a local run, ACP launches the Claude Code that ships bundled with Paperclip's ACP bridge, and that copy can be older than the model you picked. When it is, the run stops before it starts, with the code `claude_cli_version_incompatible` and a message like this in the run log:
>
> ```
> [paperclip] <model> requires Claude Code <minimum> or newer; the ACP lane runs the bundled Claude Code <bundled version>. Set CLAUDE_CODE_EXECUTABLE in the agent env to a newer Claude Code, or set engine=cli, before retrying.
> ```
>
> To fix it, do one of these and retry:
>
> - Add `CLAUDE_CODE_EXECUTABLE` to the agent's `env`, pointing at a newer Claude Code you've installed.
> - Set `engine` to `cli` so the run uses the Claude CLI on the host instead.
>
> Until you do, the task page shows the bundled version and the minimum the model needs, with no **Retry** button, and a retry request is refused with `409` and the code `claude_cli_version_incompatible`. A comment on the blocked task doesn't wake the agent either. Paperclip checks the agent's settings again each time, so once they no longer point the run at the bundled copy for that model, you can retry.
>
> Paperclip skips this check when the bundled copy isn't the one that runs: on a remote target, when you set a custom `agentCommand`, or when `CLAUDE_CODE_EXECUTABLE` is already in the agent's `env`.

---

## Session Persistence

Claude Code stores the Claude Code session id and resumes it on the next heartbeat when the working directory still matches.

If the adapter cannot resume the previous session, it falls back to a fresh one automatically.

If a run fails because the session's context window is full, Paperclip drops the saved session, so the next heartbeat starts a fresh one instead of resuming the full session again. When a resumed session is already full before the agent has called any tool in the run, the adapter retries straight away with a fresh session, and the run log says it is retrying with a fresh session.

The session codec also preserves the important location hints from Claude's own session state, including:

- `cwd`
- `workspaceId`
- `repoUrl`
- `repoRef`

> **Tip:** If you move the working directory between heartbeats, expect Claude Code to start a new session instead of trying to reuse the old one.

### Resuming a session's workspace

When Paperclip resumes a `claude_local` session, the saved `cwd` is the **host workspace cwd** — the path on the machine where Paperclip runs — not whatever cwd a remote sandbox happened to report. That keeps resume paths stable when the agent executes against a remote sandbox.

Before the heartbeat trusts a saved cwd, `isUnsafeSessionWorkspaceCwd` checks it against a small set of system roots (`/`, `/tmp`, `/var`, `/var/tmp`, `/var/run`, `/usr`, `/etc`, `/proc`, `/sys`, `/dev`, `/run`, `/private`, `/private/tmp`). If the saved cwd resolves to one of those, Paperclip rejects it and falls back to the agent home workspace instead of letting the agent loose on a system directory.

Workspace restore also gets stricter about what it copies. During `captureDirectorySnapshot`, anything that is not a directory, symlink, or regular file — sockets, FIFOs, character or block devices, and other non-file entries — is skipped, so restoring a workspace can no longer trip over a stray device node.

Finally, plugins that declare the `environment.drivers.register` capability now receive only a small allowlist of model-provider API keys from the adapter environment, rather than the full env. Driver plugins still get what they need to talk to providers like Anthropic, but unrelated secrets stay with the host.

---

## Skills Injection

Claude Code makes Paperclip skills available by creating a temporary directory of symlinks and passing it to Claude with `--add-dir`.

For manual local CLI use outside Paperclip, run:

```sh
pnpm paperclipai agent local-cli claudecoder --company-id <company-id>
```

That command installs the skills into `~/.claude/skills`, creates an agent API key, and prints the shell exports you need to run Claude as that agent.

---

## Environment Test

The UI's `Test Environment` button validates Claude Code before the adapter is saved or run. The test checks:

- Claude Code is installed and executable.
- The working directory is absolute and usable.
- Auth is configured through `ANTHROPIC_API_KEY`, Bedrock settings, or Claude subscription login.
- The hello probe can run `claude --print - --output-format stream-json --verbose` with the prompt `Respond with hello.`

If the test fails, fix the command, path, or auth signal before trying again. On Paperclip Cloud, onboarding doesn't show shell commands you couldn't run: it keeps the check results and asks you to try connecting again.

---

## Example

```json
{
  "adapterType": "claude_local",
  "adapterConfig": {
    "model": "claude-sonnet-4-6",
    "promptTemplate": "You are the engineering lead. Work carefully and report progress.",
    "env": {
      "ANTHROPIC_API_KEY": {
        "type": "secret_ref",
        "secretId": "secret-id",
        "version": "latest"
      }
    },
    "timeoutSec": 300,
    "graceSec": 15,
    "maxTurnsPerRun": 300,
    "dangerouslySkipPermissions": true
  }
}
```

---

## Next Steps

- [Creating an Adapter](./creating-an-adapter.md)
- [Adapter UI Parser Contract](./adapter-ui-parser.md)
- [External Adapters](./external-adapters.md)
