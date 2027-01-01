---
paperclip_version: v2026.1221.0
seo_title: Paperclip Runner Setup and Providers
seo_description: Configure Paperclip Runner for native agent sessions. Choose a supported provider, set permissions and model access, and understand runtime limits.
---

# Paperclip Runner

Use `paperclip_runner` when you want Paperclip's native run lifecycle, durable session recovery, and built-in task tools. You select the provider separately from the adapter, then configure model access and the execution environment.

Paperclip Runner is no longer experimental, and there's no switch to turn it on. New Codex, Claude, OpenCode, Pi, and Grok Build agents use the Runner by default on supported machines (see [New Codex and Claude agents use the Runner](#new-codex-and-claude-agents-use-the-runner)). A few providers still have their own experimental switch, such as OpenAI Dot and Muse (see [Experimental external providers](#experimental-external-providers)). `enableNativeRunner` remains as a compatibility key, and stored or managed values are ignored.

## Before you start

- An active agent and a task in standard, planning, or ask work mode. Runner agents only work on a task: a wakeup with no task, such as `POST /api/agents/{agentId}/wakeup` without an `issueId`, is skipped and answers `202` with `reason: "task_required"` and *"Paperclip Runner requires a task to run. Assign or open a task for this agent instead of starting a standalone heartbeat."*
- A prepared execution environment and compatible model credential.
- The pinned runtime required by the selected provider.

For source development, the Runner requires a Rust toolchain or `PAPERCLIP_RUNNER_BINARY`; the development launcher builds the daemon when needed. If you set `PAPERCLIP_RUNNER_BINARY`, use an absolute path: a relative one stops a new local run before it starts, with `PAPERCLIP_RUNNER_BINARY must be an absolute path`. Published distributions and execution images provide their own runtime assets.

## New Codex and Claude agents use the Runner

When you create a Codex, Claude Code, OpenCode, or Pi agent, Paperclip picks the runner for you. On a supported machine the agent is saved as `paperclip_runner`:

| You create | Saved on the Runner as | Otherwise stays on |
| --- | --- | --- |
| Codex | `provider: "codex"` | [`codex_local`](codex.md) |
| Claude Code | `provider: "acpx"`, `acpxAgent: "claude"` | [`claude_local`](claude-code.md) |
| OpenCode | `provider: "opencode"` | [`opencode_local`](opencode.md) |
| Pi | `provider: "acpx"`, `acpxAgent: "pi"` | [`pi_local`](pi.md) |

 This applies to new agents created through onboarding, **New agent**, hires, built-in agents, plugins, imports, and the API or CLI. New Grok Build agents also resolve to the Runner on Apple Silicon macOS and on Linux x64 with GNU libc 2.39 or newer. Other harnesses keep their current defaults.

Paperclip Runner is chosen automatically when the agent's execution environment is one of these:

- macOS on Apple Silicon or Intel.
- Linux x64 or ARM64 with GNU libc `2.39` or newer. OpenCode and Pi are the exception: on Linux ARM64 they keep the Legacy runner.

Windows, 32-bit ARM, Alpine and other musl-based Linux, and Linux with an older or unknown libc keep the Legacy runner. Paperclip checks the machine the agent will actually run on, not the machine running the Paperclip server. For a sandbox environment, use an immutable image digest and run the environment's connection probe, so Paperclip can confirm the operating system, architecture, and libc.

On Paperclip Cloud, a sandbox environment that Paperclip manages and that still uses the image Paperclip Cloud picks for it is trusted as is. Those agents default to Paperclip Runner without a saved platform check, and they keep starting after Paperclip Cloud updates the image, with no separate **Run test** in between. If the image really can't run the Runner, the run's startup reports it. Once you capture a [custom sandbox image](../../guides/projects-workflow/custom-sandbox-images.md) for the environment, the usual checks apply again. A stale check on a custom image still stops the run with `sandbox_snapshot_qualification_required` until you click **Run test** on the agent's **Harness / Runtime** page.

A few extra rules apply to Claude:

- **Paperclip has to know the platform.** If it can't tell which operating system and architecture the agent will run on, a new Claude agent keeps the Legacy runner.
- **A Mac reached over SSH defaults to Legacy.** You can still ask for the Runner on that host with `runner: "paperclip"` through the API or CLI, as long as it has the matching Runner assets installed.
- **Linux SSH hosts can use a preinstalled provider pack.** Install the pack from the same Paperclip release at `/opt/paperclip-runner/provider-pack` or `$HOME/.local/share/paperclip-runner/provider-pack`. The Runner looks there, verifies the pack, and picks the Linux x64 or ARM64 build that matches the host.

OpenCode works differently on a Mac reached over SSH: a new OpenCode agent gets the Runner there automatically, and the Runner files come from your Paperclip server rather than from an install on the Mac. When a run starts, Paperclip checks the host's operating system and architecture over SSH. On an Apple Silicon Mac, it sends the Mac build of the Runner and OpenCode from the Paperclip server to the host and verifies the files before launching them. Here's what that depends on:

- **The Docker image Paperclip publishes includes it** at `/opt/paperclip-runner/remote-runtimes`. If you build your own image or run the server some other way, point `PAPERCLIP_RUNNER_REMOTE_RUNTIMES_PATH` at a directory that holds the verified `darwin-arm64` runtime. It has to be an absolute path. If the runtime is missing or doesn't verify, the run stops with `runner_remote_artifact_unavailable: install the Core image with its verified darwin-arm64 OpenCode runtime`.
- **Only Apple Silicon is covered.** On an Intel Mac, the run stops with `runner_remote_artifact_unavailable: automatic macOS OpenCode SSH runtime requires Apple Silicon`. To keep OpenCode on an Intel Mac, choose the `legacy` runner through the API or CLI.
- **Your own Runner files take precedence.** If the server sets `PAPERCLIP_RUNNER_REMOTE_BINARY_PATH`, or sets `PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH` to anything other than `/opt/paperclip-runner/provider-pack`, Paperclip skips this Mac build and uses what you configured.
- **If Paperclip can't read the host's platform,** the run stops with `runner_remote_artifact_platform_mismatch: could not identify the SSH host platform`.

Some environment plugins run Paperclip Runner themselves. On one of those [plugin environments](../../experimental/environments.md), a Codex, Claude Code, OpenCode, Pi, or Grok Build agent gets Paperclip Runner with no platform check, and the Legacy runner isn't available.

Those environments need an isolated Runner home, and an AI connection chosen for the agent unless it uses Paperclip Cloud's starter-trial inference. ACP Cursor, Kimi Code, and Pi agents in an isolated Runner home are another exception: they can use a credential from the agent's or the environment's environment variables instead, such as `CURSOR_API_KEY`, `KIMI_API_KEY`, or a single provider key like `OPENROUTER_API_KEY` for Pi, as long as no other AI credential variable is set. See [Environments](../../experimental/environments.md#caveats).

### Pick a runner yourself

The agent form, onboarding, and built-in agent setup no longer have a **Runner** control. A new agent gets the automatic choice. Saving an existing agent keeps its runner unless you change its **Harness**: switching to Codex, Claude Code, OpenCode, or Pi picks the runner automatically again. **Advanced** only appears there when other settings are left to show.

To choose a runner yourself, use the API or CLI:

| Value | What happens |
| --- | --- |
| `auto` | Paperclip picks the runner for this environment. |
| `paperclip` | Always use the Runner. Saving fails if the environment doesn't qualify. |
| `legacy` | Keep classic `codex_local`, `claude_local`, `opencode_local`, or `pi_local` execution and all its settings. |

From the API, send `runner` alongside `adapterType: "codex_local"`, `"claude_local"`, `"opencode_local"`, or `"pi_local"` when you create or hire an agent. To change an existing agent, send `runner` to `PATCH /api/agents/{agentId}`. In the CLI, `paperclipai agent create` and `paperclipai agent hire` take `--runner <runner>`.

Some `codex_local` settings have no Runner equivalent, such as a custom `command`, `extraArgs`, `search: true`, `fastMode`, filesystem or network scopes, or `maxTurns`. If you set one and the Runner gets picked, saving fails with `agent_runner_config_incompatible`. The message names the fields and asks you to remove them before retrying; to keep them, choose the `legacy` runner through the API or CLI. Paperclip never switches runners on its own: if authentication, the model, a dependency, or the runtime fails, the error tells you what to fix and the agent keeps the runner it has.

Turning web search off does carry over. When a Codex agent is saved with `search: false`, the Runner keeps that setting and launches Codex with hosted web search disabled, including on resumed sessions. The Runner's account and model check before a run always has web search off.

Existing agents, and hires that are already waiting for review, keep their saved runner when you upgrade Paperclip or edit them. Company exports record the runner that was resolved, so an import recreates the same choice.

### Upgrade an existing Claude or Codex agent

Already have a Claude Code, Codex, or Grok Build agent on the Legacy runner? When Paperclip Runner is the default for that agent's environment, its **Harness / Runtime** page shows an **Upgrade to Paperclip Runner** notice. Click **Upgrade runner** to move it over in one step. Grok Build upgrades need a macOS ARM64 computer, or a Linux x64 computer with GNU libc `2.39` or newer, and new Grok runs on the Runner still need the `enableNativeRunner` setting; see [what carries over for Grok](grok-local.md#grok-build-on-paperclip-runner).

You can also upgrade an agent whose computer hasn't been verified for the Runner yet, such as a Daytona snapshot or a sandbox pinned to an image digest. The notice tells you *"The upgrade will verify your computer first. This can take a few minutes."* When you click **Upgrade runner**, Paperclip checks the agent's saved computer, then converts the agent if the check passes. If the computer doesn't support the Runner, you see *"This environment does not support Paperclip Runner. Your agent still uses Legacy runner."* and nothing changes.

You don't need instance-admin access for this. Anyone who can update the agent, such as a company owner, can run the check and the upgrade.

- **What stays the same.** The agent keeps its harness, model, account, instructions, and every setting the Runner can honor. Settings are translated exactly as they are for a new agent (see [What carries over for Claude](#what-carries-over-for-claude)).
- **Unsaved edits come along.** If you've changed anything on the page, the notice says *"Your unsaved changes will be included."* and the upgrade saves those edits too.
- **Save a computer change first.** If you've picked a different computer but haven't saved it, the notice says *"Save your computer change before upgrading the runner."* and the button stays disabled until you save.
- **Old Claude tuning options are dropped.** Settings the Runner doesn't use, like a turn limit, don't block the upgrade. Paperclip removes them and shows a warning for each one (see [What carries over for Claude](#what-carries-over-for-claude)).
- **Fresh sessions, same history.** The agent's next runs start new sessions on the Runner. Its past runs stay available.
- **While it works** the button reads **Upgrading…**, and when it's done you see *"Upgraded to Paperclip Runner."*
- **If a setting can't carry over**, the error appears in the notice and the agent stays on the Legacy runner. Fix or remove the setting the error names, then click **Upgrade runner** again.

The notice only appears for Claude Code, Codex, and Grok Build agents on the Legacy runner whose environment defaults to the Runner, or whose active sandbox computer Paperclip can verify on the spot. You won't see it for agents already on the Runner, for other harnesses, for environments that keep the Legacy runner, or when Paperclip can't check runner availability. Opening the page or saving unrelated changes never upgrades an agent. From the API, the same switch is a normal agent update that sends `runner: "paperclip"`.

### What carries over for Claude

A Claude agent that lands on the Runner keeps your connection, instructions, skills, timeouts, and session behavior. A few settings are translated on the way:

- **Model.** If you leave the model blank, the agent uses `claude-opus-5-5`. A model you pick, or one set through `ANTHROPIC_MODEL`, wins. If the agent routes through Bedrock or Vertex (`CLAUDE_CODE_USE_BEDROCK`, `CLAUDE_CODE_USE_VERTEX`, or `ANTHROPIC_BEDROCK_BASE_URL`), choose the model yourself, because those providers use their own model IDs. If Claude Code says it can't run the model you picked, the task shows **Model unavailable** and names that model, and automatic retries stop. Choose a supported model for the agent, then retry the task.
- **Effort.** The thinking effort you chose is saved as `modelReasoningEffort`. The Runner waits for Claude to confirm that effort before it sends the first prompt, and again when it resumes a session. If Claude ignores the setting, or the model isn't available, the run stops with an error instead of carrying on without it.
- **Permissions.** The Runner uses `acpxPermissionMode`, which defaults to `approve-all`. An older `permissionMode` of `approve-all`, `approve-reads`, or `deny-all` is carried over; any other value fails.
- **Managed GitHub access.** With a [managed GitHub connection](../../connectors/github.md), Claude's shell `git` and `gh` commands sign in with the run's GitHub identity, just like its GitHub connector tools. Earlier versions could drop that access on the way to the shell, so those commands printed `Paperclip: GitHub capability_missing; continuing without managed credentials.` even though the connector tools worked.

A few older Claude tuning options have no Runner equivalent, so the Runner ignores them instead of failing: `maxTurnsPerRun`, `chrome`, `warmHandleIdleMs`, and `acpWarmHandleIdleMs`. If one is set, Paperclip drops it when the agent is saved or upgraded and shows a warning such as *"Max turns per run (maxTurnsPerRun) is not supported by Paperclip Runner and is ignored. The agent can still run."* The agent keeps running, but without a turn cap, Chrome integration, or the old idle-time tuning.

These `claude_local` settings still only work on the Legacy runner: a custom `command`, `agentCommand`, `stateDir`, `extraArgs`, filesystem or network scopes, a `mode` other than `persistent`, a `nonInteractivePermissions` other than `deny`, and `dangerouslySkipPermissions: false`. Setting one while the Runner is picked fails with `agent_runner_config_incompatible`.

### What carries over for OpenCode

An OpenCode agent that lands on the Runner keeps its model, connection, instructions, and environment. The rest is translated like this:

- **Model.** Use a full `provider/model` ID. You can save a setup draft before you pick one, but testing the environment and finishing the hire both need a complete model.
- **Permissions.** The Runner uses `opencodePermissionMode`, which defaults to `allow`. If you set `dangerouslySkipPermissions: false` so OpenCode would follow your own local permission rules, the Runner can't honor that, because each session runs in its own isolated home.
- **Legacy-only settings.** A custom `command` other than `opencode`, `extraArgs` or `args`, a `variant`, and the effort fields `modelReasoningEffort`, `reasoningEffort`, and `effort` only work on the Legacy runner.

Setting a Legacy-only value while the Runner is picked fails with `agent_runner_config_incompatible`, naming the fields so you can remove them, or keep them by choosing the `legacy` runner through the API or CLI. Going the other way, an `opencodePermissionMode` other than `allow` can't move back to the Legacy runner.

### What carries over for Pi

A Pi agent that lands on the Runner keeps its model, connection, instructions, and environment, with these translations:

- **Model.** Enter an explicit `provider/model` ID. A setup draft can stay without a model (Paperclip doesn't fill in a Claude default for Pi), but testing or hiring without one fails with *"Pi requires an explicit provider/model. Select a model before testing or hiring."*
- **Thinking.** Your `thinking` level is saved as `piThinkingLevel`. The Runner accepts `off`, `low` (the default), `high`, and `max`, so the Legacy levels `minimal`, `medium`, and `xhigh` need changing first.
- **Permissions.** The Runner uses `acpxPermissionMode`, which defaults to `approve-all`.
- **Legacy-only settings.** A custom `command` other than `pi`, `extraArgs` or `args`, the effort fields `modelReasoningEffort`, `reasoningEffort`, and `effort`, and a `stdoutLogMode` other than `compact` only work on the Legacy runner.

These fail with `agent_runner_config_incompatible` when the Runner is picked. Switching a Pi agent back to the Legacy runner has its own check: `max` thinking, an `acpxPermissionMode` other than `approve-all`, a `lifecycleMode` other than `per_turn`, and `acpxSessionMode` can't come along, and the error starts with *"Legacy Pi cannot honor these settings"*.

Pi also needs its pinned runtime installed on the execution host before it can run; see [Pi on Paperclip Runner](#pi-on-paperclip-runner).

## Choose a provider

| Provider | Runtime and setup |
| --- | --- |
| **Codex** (`codex`) | Native Codex app-server route, pinned to Codex `0.177.4`. Configure an OpenAI connection or another compatible Responses route. |
| **OpenCode** (`opencode`) | Native OpenCode server route, pinned to `1.18.34`. Use a model in `provider/model` form. |
| **ACP agents → Claude** (`acpx`, `claude`) | Qualified Claude ACP runtime — Claude Agent SDK `0.3.354`, which runs Claude Code `2.1.354`. Configure a Claude-compatible AI connection. |
| **Grok Build** (`acpx`, `grok`) | Qualified Grok Build runtime. See [Grok setup](grok-local.md#grok-build-on-paperclip-runner). |
| **ACP agents → Cursor** (`acpx`, `cursor`) | Pinned Cursor runtime with an explicit model and Agent, Plan, or Ask mode. See [Cursor setup](cursor-local.md#cursor-on-paperclip-runner). |
| **GitHub Copilot** (`acpx`, `copilot`) | Qualified Copilot runtime, pinned to Copilot CLI `1.0.88` and installed with Paperclip's packages on macOS and Linux x64. Connect a Copilot token through **Plugins → GitHub Copilot** and pick an explicit model. See [GitHub Copilot](../../connectors/github-copilot.md). |
| **Google Antigravity** (`acpx`, `antigravity`) | Qualified Google Antigravity CLI, pinned to `1.5.19`. Install it on the host with `paperclipai runtime setup antigravity`, connect a Google account or a Gemini API key, and pick an exact model. See [Google Antigravity on Paperclip Runner](#google-antigravity-on-paperclip-runner). |
| **ACP agents → Kimi Code** (`acpx`, `kimi`) | Qualified Kimi Code runtime, pinned to `@moonshot-ai/kimi-code` `2.3.3`, on macOS ARM64 and Linux x64. Install it with `paperclipai runtime setup kimi`, bind a company secret as `KIMI_API_KEY`, and type an exact model ID. See [Kimi Code on Paperclip Runner](#kimi-code-on-paperclip-runner). |
| **ACP agents → Pi** (`acpx`, `pi`) | Qualified Pi 1.7.0 runtime. Enter an explicit `provider/model` ID; Pi uses the company credentials bound to the agent's environment, such as `OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `GEMINI_API_KEY`. See [Pi on Paperclip Runner](#pi-on-paperclip-runner). |
| **Cursor Cloud (experimental)** (`cursor_cloud`) | Cursor hosts the model and commands in its own cloud environment, so there's no Paperclip computer to choose. Needs an exact model, a `CURSOR_API_KEY`, and a GitHub repository or named Cursor cloud environment. See [Cursor Cloud on Paperclip Runner](#cursor-cloud-on-paperclip-runner-experimental). |
| **Claude Managed** (`claude_managed`) | A company-qualified managed-agent profile, retention acknowledgement, and session spend ceiling. |
| **AWS AgentCore** (`aws_agentcore`) | A company-qualified remote-agent profile, retention acknowledgement, and estimated session spend ceiling. |
| **AWS AgentCore**, *Deployed runtime* (`aws_agentcore`, `agentCoreMode: "runtime"`) | Experimental. A runtime you've already deployed on AWS Bedrock AgentCore, hired through the **AWS AgentCore** tile in new-agent setup. It runs on AWS, not on a Paperclip computer. Needs the **AWS Bedrock & AgentCore** experimental setting and a saved AWS connection; saving one while the setting is off fails with `paperclip_runner_aws_agentcore_disabled`. See [AWS Bedrock & AgentCore](../../connectors/aws-bedrock.md#hire-a-deployed-agentcore-runtime). |

**GitHub Copilot** and **Google Antigravity** are their own choices in the agent form's **Harness** list. **Paperclip Runner** is listed there too, under **Advanced**. Picking one saves `adapterType: "paperclip_runner"` with `provider: "acpx"`, `acpxAgent` set to `copilot` or `antigravity`, and `lifecycleMode: "per_turn"`, and clears the model so you choose a new one. The Runner's own **Harness** and **ACP agent** lists are hidden while either is selected. Both appear only when the Copilot or Antigravity profile is qualified (both are at this release) and the **Paperclip Runner** adapter isn't disabled on your instance. On Paperclip Cloud, they also have to be among the harnesses your deployment offers.

Copilot needs a specific model from your account's model list. If the model is empty, `auto`, or `default`, saving fails with *"Select an available Copilot model before saving."* **Grok Build** is also its own choice in the **Harness** list. It saves the `acpx` provider with `acpxAgent: "grok"`, the same as picking **Grok Build** from the **ACP agent** list, and the **ACP agent** list is hidden while it's selected. Selecting an arbitrary executable does not create a qualified profile. Historical ACP Codex settings normalize to the native Codex provider when saved.

Managed providers need operator-prepared profiles; they are not configured by pasting a general model API key into the provider selector. See [Managed and remote agent profiles](../api/agents.md#managed-and-remote-agent-profiles).

## Configure an agent

1. Edit the agent and set **Harness** to **Paperclip Runner**. It's listed under **Advanced**. When you switch an existing agent this way, the form converts its settings to the matching Runner profile: ACP Claude, Pi, or Grok for a Claude, Pi, or Grok agent, OpenCode for an OpenCode agent, Cursor Cloud for a Cursor Cloud agent, and Codex for any other.
2. For a Codex, OpenCode, Claude, Pi, Grok, or Cursor Cloud profile, and for agents whose harness is Google Antigravity or GitHub Copilot, the form hides the Runner's own **Harness** and **ACP agent** lists, because the harness choice already sets the profile. Those lists still appear for some other Runner providers, such as Cursor or Kimi Code on ACP.
3. Select a model. When you edit a saved agent, choose a compatible **Connection** for Codex, OpenCode, Claude, Grok, Pi, GitHub Copilot, or Google Antigravity; Cursor, Cursor Cloud, and Kimi Code use their secret-backed credential environment instead.
4. Choose the execution environment and review permissions. Cursor Cloud skips this step: Cursor hosts the execution environment, and the form doesn't show an environment picker.
5. Save and use **Test Environment** before assigning work.

A minimal Codex configuration uses:

```json
{
  "adapterType": "paperclip_runner",
  "adapterConfig": {
    "provider": "codex",
    "model": "gpt-6.1-sol",
    "codexPermissionMode": "never"
  }
}
```

The credential binding is configured separately. [Custom model providers](../../connectors/custom-model-providers.md) explains which routes work with each harness.

**Look up Boundless or OpenRouter models.** To see which routed models you can pick, call `GET /api/companies/{companyId}/adapters/paperclip_runner/models?provider=boundless` or `?provider=openrouter`. You get that provider's catalog as a list of `{ id, label }` entries. Add `&refresh=1` (or `true` or `yes`) to skip Paperclip's cached copy and fetch the catalog again. A Boundless entry also carries `access` when Boundless's catalog gives that model a non-empty `access` value. A `provider` that isn't one of these two and isn't a Runner provider returns `422` with *"Unknown Paperclip Runner provider"*.

## Permissions

| Provider | Configuration | Supported behavior |
| --- | --- | --- |
| Codex | `codexPermissionMode` | Only `never`, shown as **Automatic (isolated)**, is admitted. Paperclip keeps its independent workspace, network, and environment restrictions. |
| OpenCode | `opencodePermissionMode` | `allow` (default), `ask`, or `deny`. |
| ACP | `acpxPermissionMode` | `approve-all` (default), `approve-paperclip`, `approve-reads`, or `deny-all`. |
| Managed providers | Provider-owned policy | Non-interactive execution under the qualified profile and Paperclip policy. |
| Cursor Cloud | Provider-owned policy | Cursor manages commands and files in its cloud environment, so there's no permission mode to pick. Paperclip tools keep your company permissions. |

Company permissions, governed approvals, and budgets still apply. Grok cannot automatically approve Paperclip tool calls under the narrower ACP modes; those requests wait for approval. Cursor session mode is a separate setting from ACP permission policy.

### Generate images

Native Codex agents can make images without asking you for a second OpenAI key. How they do it depends on how the agent signs in.

**With a ChatGPT sign-in,** the agent uses Codex's built-in image tool. Codex saves the results under `CODEX_HOME/generated_images`. In an isolated home that folder is the only part of the Codex home the agent can read, and it copies the images it needs into the workspace.

**With an OpenAI API key,** the built-in tool isn't available, so Paperclip gives the agent a `generate_image` tool that makes the image with that same key. The image request runs on Paperclip's server, so the tool never hands the key to the agent's shell. The agent gets the tool only when all of these are true:

- It's a native Codex run, and the agent's selected connection is an OpenAI API-key connection.
- There's no AI router selection or managed AI routing on the run.
- The task runs in Auto (`standard`) mode and has a workspace. Ask and Plan runs don't get the tool, and neither do completion reviews or tasks run through a plugin environment driver.
- If the run is on a remote target, Paperclip can run commands there to install the file.

Each call makes one PNG with `gpt-image-2`. The prompt can be up to 8,000 characters. `size` is `1024x1024` (the default), `1536x1024`, `1024x1536`, or `auto`, and `quality` is `low`, `medium`, `high`, or `auto` (the default). An image over 20 MiB is refused, and the request times out after 180 seconds. The file lands in the workspace root as a new file named from the optional `name` plus a short random suffix, such as `cake-logo-1a2b3c4d.png`, and the agent moves or copies it from there. It can use `register_deliverable` when you should receive the image.

Images are billed to your OpenAI account through that key, and each one counts against the agent's budget. Before spending anything, Paperclip rechecks that the agent may still change the task and that no budget has stopped it. Each image is recorded as a cost event with an estimated price from OpenAI's published token rates. If OpenAI rejects the request with an HTTP error, no charge is recorded. If a reply is lost and OpenAI may have billed anyway, the event is recorded as unpriced.

### Propose a pull request

An agent working under [low-trust review](../../administration/trust-and-low-trust-review.md) can still offer you a code change, through the `propose_pull_request` tool. The agent calls it with a `title`, a `body`, and a `branchSlug`. Paperclip reads the diff from the agent's workspace, checks it, and does the GitHub work itself with a GitHub credential it resolves for the run. Standard runs can use the tool too.

The agent gets the tool only when the task runs in Auto (`standard`) mode and has a workspace. Ask and Plan runs don't get it, and neither do Muse, Grok Bot, or OpenAI Dot agents, or completion reviews. On a remote target, Paperclip has to be able to read the diff there.

When the proposal goes through, Paperclip:

- picks a GitHub repository configured on the task's project, or on another project the agent names with `projectId`. If that project has several GitHub repositories and none is primary, the agent has to name one with `repository`.
- targets `baseBranch`, or else the repository's configured branch, or `main`.
- pushes the change to a new `low-trust/` branch named after `branchSlug`, and opens a draft pull request labelled `low-trust-proposed`.
- registers the draft on the task as a pull request work product, so the agent can cite it when it finishes.

Before anything reaches GitHub, Paperclip refuses a diff that is empty, touches a `.git` folder or `.github/workflows/`, changes a binary file, a symlink, or a submodule, changes more than 50 files or more than 5,000 lines, is larger than 256 KiB, or looks like it contains a secret such as an API key or private key. The agent sees *Pull request proposal rejected by safety gate* with the reason.

For a low-trust run, the boundary has to list the target project in `projectIds`. If the boundary sets `allowedToolClasses`, the list has to include `git.pr.propose`; the built-in list does. The run also needs a managed GitHub connection or PAT grant it's authorized to use. If it has neither, the call is refused with *"Low-trust pull request proposals require a run-authorized managed GitHub connection or PAT grant."* A standard run can also fall back to a company GitHub secret or the server's own token. See [Connect an agent to GitHub](../../how-to/connect-agent-to-github.md#6-review-workflow) for how a proposed draft affects finishing the task.

## Code Mode (experimental)

When an agent has to look through many tasks, records, or app items, calling one tool at a time fills its context fast. Code Mode lets a Runner agent do that work in one short script instead.

Turn on **Code Mode** under **Settings → Experimental**. It's off by default. While it's on, Paperclip Runner agents get a `run_paperclip_script` tool. Muse agents don't. The agent writes the body of an async JavaScript function. Inside it, `await paperclip.<toolName>(input)` or `await paperclip.call(toolName, input)` calls the agent's other Paperclip and app tools, and `paperclip.tools()` lists the ones it can call. The agent gets back what the script returns plus its console output, not each tool's raw response, so the script can boil many results down to a short summary.

A script stays within these limits:

- It runs for 30 seconds unless the agent sets `timeoutMs`, which can be 100 to 60,000 milliseconds.
- It can make up to 50 tool calls.
- It can't call `paperclip_finish`, `paperclip_block`, or `run_paperclip_script` itself.
- When the task isn't in Auto (`standard`) mode, or the agent passes `readOnly: true`, it can call read-only tools only. These include the read actions of Paperclip's built-in Slack tools assigned to the run, and Railway's hosted log read (`get-logs`) unless Railway marks that tool as a write.

When the run has the `call_api` tool, a script can also read one complete JSON response with `paperclip.getApiJson({ operationId, pathParams, query })`, which returns `data` and `pagination`. For the company task list, the tool's description tells the agent that `sortField` takes `updated`, `created`, or `id`. If a GET is refused with `400` and a JSON `error` message, the script's error includes that message, for example *API GET failed (400): sortField must be 'updated', 'created', or 'id' when provided*, so the agent can fix its query.

If a script calls a tool that isn't available to the run, the script gets an error that points it at `paperclip.tools()`, such as *paperclip_runner_tool_not_advertised: Tool "<name>" is unavailable. Run `return paperclip.tools()` to find a current tool name.*

Turning **Code Mode** off removes `run_paperclip_script` from agent runs that start afterwards, and the agent's attempt to run a script there is refused with *"Code Mode is not enabled on this instance. Enable Code Mode in Experimental settings to use run_paperclip_script."*

## Sessions and task modes

The Runner records native session identity and recovers through the provider's supported session-load path. Recovery rechecks the saved provider, environment, credential, and task authority; a durable run is not a guarantee that every interrupted provider operation can resume.

In a plugin environment, the plugin chooses the working directory, not Paperclip. The Runner records the directory the plugin prepared with the session, and recovery fails rather than resuming the session somewhere else.

A Runner agent with the **Warm session** or **Automatic** Runner lifecycle can also stay warm in a plugin environment, as long as the plugin supports it and the agent has a selected AI account. The next run then picks up the same provider process instead of starting a new one. If the environment itself sets a Runner lifecycle, that setting wins over the agent's. OpenAI DOT, Grok Bot, Muse, Cursor Cloud, and Google Antigravity agents are the exception: they always run turn by turn, even in an environment set to warm, and a sandbox environment's `reuseLease` is ignored for their runs, so the sandbox isn't kept for the next run.

For Claude, the Runner loads three task tools up front — `set_task_title`, `paperclip_finish`, and `paperclip_block` — so Claude doesn't have to search for them before it can name or finish a simple task. Its other Paperclip tools load on demand, with the same access checks.

Every Claude launch gets `CLAUDE_CODE_DISABLE_CRON=1`, and in the default isolated provider home, `CronCreate`, `CronDelete`, `CronList`, and `ScheduleWakeup` are on Claude's deny list. If your custom instructions tell Claude to schedule its own follow-ups with those tools, move that to Paperclip [routines](../../guides/projects-workflow/routines.md) instead.

When a Claude turn completes normally while a shell command Claude started in the background is still running, no other kind of background task is, Paperclip can track Claude's background tasks, and Claude hasn't yet reported with `paperclip_finish` or `paperclip_block`, the run doesn't finish yet. It waits for Claude to start its next turn when the command is done, and carries on in that turn. The wait lasts at most 10 minutes, less if the run's own time limit comes sooner, and a comment you post on the task ends it early.

A Runner agent reports how its task ended with `paperclip_finish` or `paperclip_block`, and Paperclip sets the task status from that report. While the run holds the task, the agent's own status change through `PATCH /api/issues/{id}` is refused with `409 native_run_status_reported_by_finish`. If your custom instructions or skills tell Runner agents to PATCH their own status, switch them to the finish tools.

When a Runner agent reports the task blocked and names another agent as the unblock owner, Paperclip can hand the task to that agent and wake it. The reporting agent has to be the current assignee, the task can't be a chat conversation or tied to an external chat channel, and the named agent has to be one the run may assign the task to. When the agent reports, Paperclip checks the task and the named agent, and if either rules the handoff out, the report is refused with the reason so the agent can name someone else. Whether the reporting agent is still the assignee is checked when the run finishes. If any condition fails at that point, the block goes to the board instead. See [What agents are allowed to name](../../guides/day-to-day/blocked-inbox.md#what-agents-are-allowed-to-name).

Runner agents can also manage their own task workspace. `get_workspace` shows the current folder, any pending selection, and what the agent can prepare. `list_workspaces` lists the existing folders it may use, and `list_project_repositories` lists its repository choices. `select_workspace` and `prepare_repository` only request a change: Paperclip validates and prepares it, and a different workspace applies at the task's next normal start rather than interrupting the current run. Grok Bot and Muse agents don't get `get_workspace`, `list_workspaces`, `select_workspace`, or `prepare_repository`.

When an assigned tool returns more than about 500 KB, the Runner saves the full result and hands the agent a reference instead. The agent reads it in pages with `read_tool_result`, passing `artifactId` and then each `responseText.nextOffsetBytes` until it's `null`, so the original action never has to run twice.

To hand a whole API response to a local helper, an agent can call `save_api_response` with a GET operation it found through `search_api`. The tool only reads: it saves a complete, non-empty response as an artifact, even a small one, and the agent can fetch an artifact of up to 10 MiB with `download_artifact`. Sensitive and non-GET operations are refused before anything is sent, and denied or partial responses aren't saved.

A model can get stuck sending a refused call again and again, for example when its host strips or reshapes the call's arguments. The Runner stops that loop. When a Paperclip tool rejects the same call as invalid a second time with the same error, the agent gets the original error plus the names of the arguments that actually arrived. From the third identical attempt on, Paperclip doesn't run that exact call again in the run, and tells the agent to change the arguments or stop and tell you what blocked it. A call with different arguments runs normally. The count covers validation refusals only: one Paperclip makes before sending the call, and a `400` or `422` the route itself returns. Anything else, such as a timeout, a rate limit, a conflict or a server error, isn't counted. Once any call succeeds, Paperclip forgets the `400` and `422` responses that routes returned up to then. When a host sends an object argument as JSON text, the Runner parses it back into the object if that makes the call valid, and records the change as a run event.

ACP agents, such as Claude, also learn what was wrong with a refused call. Instead of a bare *Paperclip semantic operation failed*, the agent sees the error code and up to five failing fields with the rule each one broke, for example `Paperclip semantic operation failed: invalid input: payload.prompt: too_big, string max 1000`. The message the server wrote and the argument values the agent passed are left out. Server errors (status `500` or higher), and refusals with no recognizable code or field, keep the short generic message.

The same goes when a connected tool, such as a plugin connector or a remote MCP server, refuses a call itself. The agent sees that tool's own stable code, for example `Paperclip semantic operation failed: read_concurrency_limit`, so it can tell a rate limit apart from a problem with what it sent. A one-word code gets a `tool_` prefix (`timeout` becomes `tool_timeout`), and a refusal with no recognizable code shows as `assigned_tool_error`. When the tool marks the error as retryable, Paperclip answers it as a rate limit (`429`); otherwise it's a validation refusal (`422`).

When an agent calls an assigned tool by a name that matches none of its assigned tools, the `assigned_mcp_tool_unknown` error also names up to three assigned tools whose names are close to it, when there are any, so the agent can correct the name instead of guessing.

If the agent keeps sending the refused call anyway, Paperclip ends the turn for it. That happens on the 6th refusal of one exact call, or the 20th refusal across the run. The task then carries on by itself in a fresh session, with a hint to use a dedicated Paperclip tool such as `set_task_title`, `report_progress` or `write_document` instead of `call_api`. You don't get a **Retry** banner, because nothing needs you, and the agent stops holding a slot your other work is waiting for. If Paperclip can't queue that fresh session, for example because a stop was already requested for the run, the agent still gets the refusal, but the turn isn't ended for it and no fresh session follows.

Standard, planning, and ask tasks are supported. Cursor additionally has `acpxSessionMode`: `agent` (default), `plan`, or `ask`. Selecting Plan or Ask changes native Cursor session behavior, while Paperclip permissions and environment boundaries remain in force.

### Runner lifecycle

The agent form's **Runner lifecycle** field decides whether the Runner keeps the provider process and session alive between runs. Keeping them warm means a follow-up can skip launching the process and loading the session, so it starts faster.

| Option | Stored `lifecycleMode` | What it does |
| --- | --- | --- |
| **Automatic** | none | Paperclip picks for you. A local Codex agent, or a local OpenCode agent with no managed AI connection, stays warm for 5 minutes after a run. In a sandbox environment, a Codex agent, or an OpenCode or Claude agent with no managed AI connection, keeps its sandbox warm between runs when the sandbox provider supports reuse. A plugin environment that supports warm reuse can keep an agent warm too. Everything else runs turn by turn. |
| **Turn by turn** | `per_turn` | Suspends after each run. |
| **Warm session** | `warm` | Keeps the same provider process available between runs. The **Warm idle timeout (ms)** field sets how long, up to 24 hours. |

On a local target, **Automatic** keeps an agent warm only when all of these are true:

- The harness is Codex or OpenCode. ACP Claude agents follow Automatic but run turn by turn locally.
- For OpenCode, no managed AI **Connection** is selected. Managed connections keep an OpenCode agent turn by turn even with **Warm session**. Codex can stay warm with one.

In a sandbox environment, **Automatic** keeps the sandbox warm when you haven't picked a lifecycle on the agent and the environment's `runnerLifecycleMode` is left on `inherit` (see [Sandbox providers](sandbox-providers.md)). Then a follow-up on the same task keeps its sandbox, its Runner, and its workspace, so Paperclip doesn't upload the whole workspace again for every turn. That happens only when all of these are true:

- The harness is Codex, OpenCode, or ACP Claude.
- The sandbox provider keeps reusable sandboxes. Daytona, CreateOS, and boxd do. On a provider that doesn't, the run stays turn by turn, exactly as before.
- If a managed AI **Connection** is selected, the harness is Codex. With a managed connection, OpenCode and Claude stay turn by turn on a sandbox.

You don't need to turn on the environment's `reuseLease` for this. The sandbox then stays warm for the environment's `runnerIdleTimeoutMs`, or the agent's **Warm idle timeout (ms)**, or 5 minutes when neither is set. The sandbox provider gets that same number, and unless the environment turns Daytona's auto-stop off (`autoStopInterval` 0), a new Daytona sandbox's idle auto-stop is set to at least Paperclip's window plus a 5-minute margin. If the sandbox Paperclip gets back turns out not to be reusable after all, the run quietly falls back to turn by turn instead of failing.

Other Runner harnesses, including Grok, Pi, and ACP Cursor, don't follow Automatic: a new one is saved as `per_turn`, and a saved value stays as it is. The exception is a new agent whose environment is a plugin driver with warm tasks: creation saves it as `warm` whatever you picked, except for OpenAI DOT, Grok Bot, and Muse agents. A value you pick yourself beats the Automatic default, though an environment's own lifecycle setting or a managed connection that can't stay warm can still override it. A run that's already been admitted, including its recovery, keeps its lifecycle, and the next run uses the current settings.

In a plugin environment, an agent on **Automatic** with a selected AI account gets warm reuse when the plugin's driver supports it. See the [Plugin SDK](../plugins/sdk.md) for what the driver has to declare.

**When you upgrade,** Paperclip clears a saved `per_turn` from native Codex, OpenCode, and ACP Claude agents, because that value usually came from the old creation default rather than a choice. They then follow Automatic. An agent keeps `per_turn` if its configuration history shows someone changed it to that value. A **Turn by turn** picked when the agent was first created isn't recorded in that history, so it's cleared too; pick it again if you still want it. Each cleared agent gets an `agent.updated` activity entry. Other harnesses and legacy adapters aren't touched.

### Pi on Paperclip Runner

A new Pi agent lands here automatically on a supported machine. You can also pick it yourself: choose **ACP agents**, then **Pi**. Pi accepts any `provider/model` ID, so type the exact model you want. A **Pi thinking level** field appears with `off`, `low` (the default), `high`, and `max`; it's saved as `piThinkingLevel`. The Runner checks that exact level before each session can prompt, and changing it starts a new session. To install the pinned Pi runtime on a host, use [`paperclipai runtime setup pi`](../cli/runtime.md#set-up-pi). You can connect an OpenRouter, OpenAI, Anthropic, or Google API-key account. The model ID should start with that account's provider, for example `openrouter/…` for an OpenRouter account. For custom Pi providers, set `PAPERCLIP_PI_PROVIDERS` as described on the [Pi adapter page](pi.md#custom-providers--gateway-routing). Don't combine it with a Paperclip-managed account: that fails with *"The configured provider routing is incompatible with this AI connection"*.

> **Heads-up:** The Runner's Pi runtime moved from 1.0 to 1.7.0 in v2026.1214.0. A Pi session the Runner saved before the upgrade can't be resumed: when a run allows a replacement, the Runner starts a new Pi session instead, and the earlier Pi conversation isn't carried over. `pi_local` agents run the `pi` command installed on their own machine, so they aren't affected.

### Kimi Code on Paperclip Runner

Kimi Code runs through the pinned Kimi Code runtime (`acpx`, `kimi`). It's a qualified provider, so there's no operator authorization to set up. The supported execution targets are macOS ARM64 and Linux x64.

**Install the runtime.** On the machine where the agent runs, use [`paperclipai runtime setup kimi`](../cli/runtime.md#set-up-kimi-code). For a remote Linux x64 machine, install the provider pack from the same Paperclip release at `/opt/paperclip-runner/provider-pack` or `$HOME/.local/share/paperclip-runner/provider-pack`.

**Create the agent.** When you add an agent, choose the **Kimi Code (Runner)** tile. It sits next to the existing **Kimi Code** tile, which still creates a direct [`kimi_local`](kimi-local.md) agent. You can also pick **ACP agents**, then **Kimi Code**, on a Runner agent's settings. Then fill in two things:

- **Model.** Kimi Code doesn't suggest models, so type the exact model ID from your Kimi Code account. Leaving it blank stops setup with *"Enter the exact Kimi model ID."*
- **`KIMI_API_KEY`.** Paste a Kimi Code API key or pick an existing organization secret. New keys are saved as organization secrets when you finish setup. Without one, setup stops with *"Enter KIMI_API_KEY or select an organization secret."*

The account needs Kimi Code access. This release talks to the global Kimi Code endpoint, `https://api.kimi.ai/coding/v1`. It doesn't borrow a `kimi login` session from the host, and there's no managed Kimi connection yet.

**Test before you assign work.** **Run test** checks the installed runtime and asks your account's Kimi Code model catalog whether it lists the exact model you chose, without sending a prompt. A pass reads *"The selected environment verified the pinned Kimi Code runtime. Its Code model catalog accepted the credential and lists the exact selected model. No model prompt was sent."* Common failures:

| Message | What to do |
| --- | --- |
| *"Bind a company secret to KIMI_API_KEY in the agent environment."* | Add the `KIMI_API_KEY` secret to the agent. |
| *"Select the exact Kimi Code model."* | Enter a model ID. |
| *"Install the current verified Kimi Code runtime in this execution environment."* | Run `paperclipai runtime setup kimi` on that machine, or install the matching provider pack on a remote host. |
| *"Kimi Code metadata verification is unavailable in this hosting environment."* | Run test can't check Kimi Code in a plugin environment that runs Paperclip Runner itself. |

A passing test proves the key and model, not a full run. Your first real task is what confirms the model's answers and tool use.

**Good to know.**

- Existing `kimi_local` agents keep their runtime and history. Nothing is converted for you.
- Read-only Kimi work, such as planning, uses Paperclip's own scoped tools. Kimi's built-in file and shell tools are turned off for it.
- Live steering, native child work, and per-run token and dollar accounting aren't available for Kimi Code on the Runner yet.

### Cursor Cloud on Paperclip Runner (experimental)

Use this when you want Cursor to host the whole agent. The model and its commands run in Cursor's cloud environment, so you don't need a Paperclip computer. Paperclip still owns the task, its tools, the completion check, and your budgets.

This is a different thing from two similarly named options. **ACP agents → Cursor** runs a [pinned Cursor runtime](cursor-local.md#cursor-on-paperclip-runner) on your own machine. The direct [`cursor_cloud` adapter](cursor-cloud.md) reaches Cursor Cloud without the Runner, and it's what the Legacy runner uses.

**Before you start.** The Paperclip server needs a public HTTPS address that Cursor can call back to, because that's how the hosted agent reaches its Paperclip tools. **Run test** checks this for you.

**Choose it.** Where you pick it depends on how you're setting up the agent:

- **Self-hosted, new agent.** The **Cursor Cloud** tile creates a direct `cursor_cloud` agent, and there's no **Runner** setting to change that. To start on the Runner, use the API or CLI as shown below.
- **Paperclip Cloud, new agent.** The **Cursor Cloud** tile appears only when **Paperclip Runner** is on, and it always creates a Runner agent.
- **Managed Environment Only.** When both **Managed Environment Only** and **Paperclip Runner** are on, a new **Cursor Cloud** setup uses the Runner by default, with no computer. It runs through Cursor's API, so your managed-environment rule stays in place for every other agent.
- **An agent already on the Runner.** Setting **Harness** to **Cursor Cloud** in its settings moves the agent to the direct adapter, and the form has no **Runner** setting to bring it back, so the API is the direct way back. A Claude Managed or AWS AgentCore agent, or an ACP agent running Cursor or Kimi Code, also has a second **Harness** list where you can pick **Cursor Cloud (experimental)** and stay on the Runner.

From the API or CLI, send `adapterType: "cursor_cloud"` with `runner: "paperclip"`. The agent is saved as `paperclip_runner` with `provider: "cursor_cloud"`.

**Fill in the details.**

| Field | Required | Notes |
| --- | --- | --- |
| **Model** | Yes | Pick or type the exact Cursor model ID. There's no account default here. |
| **`CURSOR_API_KEY`** | Yes | Bind a Cursor API key to `CURSOR_API_KEY` in the agent's environment settings. Without one, **Run test** reports *"Bind a Cursor Cloud API key to CURSOR_API_KEY before testing."* |
| **GitHub repository** | This or a Cursor cloud environment | An address like `https://github.com/your-org/repo`. |
| **Starting ref** | No | The ref to start from. It uses the repository's default when empty. |
| **Pull request URL** | No | A pull request to attach the agent to. |
| **Cursor cloud environment** | Instead of a repository | The name of an environment you've set up in Cursor. Clear **GitHub repository** when you use it. |
| **Work on current branch**, **Auto-create pull request**, **Skip reviewer request** | No | Toggles, off by default. |

In settings, you supply either a repository or a named environment, not both. **Starting ref** and **Pull request URL** only apply alongside a repository. If the combination isn't valid, or the repository isn't a plain HTTPS address, saving fails with *"Cursor Cloud requires an HTTPS repository or named Cursor cloud environment, cloud-hosted execution, and supported settings. Its timeout must be between 1 second and 1 hour."*

`CURSOR_API_KEY` is the only variable you can set on the agent. Put anything else the hosted agent needs in your Cursor Cloud environment. Any other name fails with a message that starts *"Cursor Cloud with Paperclip Runner only supports CURSOR_API_KEY in agent environment settings."*

**Where it can't run.** The API-only setup needs no computer, but it still has some limits:

- **Kubernetes-only instances.** If the instance forces Kubernetes execution, the agent can't be created, moved to this route, tested, or run: *"Cursor Cloud API execution is unavailable under the Kubernetes-only policy."*
- **Windows and other unsupported Paperclip hosts.** The Paperclip server has to run on macOS, or on Linux x64 or ARM64 with GNU libc `2.39` or newer. Windows, Alpine and other musl-based Linux, and older libc versions can't offer this option.
- **A remote controller.** Paperclip's side of the run stays on the Paperclip host. Test reports *"Select a local Paperclip controller. Cursor hosts the execution environment."* if it's pointed elsewhere.

**Test before you assign work.** **Run test** checks that your server's public callback address responds correctly, that the key can read its model catalog, and whether your model is listed. It doesn't send a prompt. A good result includes *"The bound Cursor Cloud API key can read its model catalog. No prompt was sent."* The result still comes with a warning, because Cursor doesn't confirm which model actually ran: *"This experimental integration forwards the selected model; Cursor does not acknowledge the effective model. Cloud commands use Cursor-managed permissions."*

| Message | What to do |
| --- | --- |
| *"Bind a Cursor Cloud API key to CURSOR_API_KEY before testing."* | Add the key to the agent. |
| *"Configure PAPERCLIP_PUBLIC_URL as a reachable HTTPS origin for /mcp/native-runs/. The callback must reject unauthenticated requests with HTTP 401. Expose only this callback path through the public proxy."* | Set `PAPERCLIP_PUBLIC_URL` to a bare HTTPS origin Cursor can reach, with no path. If `PAPERCLIP_AUTH_PUBLIC_BASE_URL` or `BETTER_AUTH_URL` is set, that value wins, so it has to meet the same rule. If you use a proxy, forward only `/mcp/native-runs/`. |
| *"Cursor Cloud could not validate the bound key. Check its Cloud Agents access and retry."* | Check the key and that the account can use Cloud Agents. |
| *"The selected model is absent from the recommended catalog. Cursor will decide whether this exact model is available when it runs."* | This is a warning. Double-check the ID, or carry on if you know the model is available. |

A passing test proves the key and the connection, not a full run. Your first real task is what confirms the rest.

**What's different when it runs.**

- **One turn at a time.** Cursor Cloud always uses the per-turn lifecycle, so there's no warm session setting. A follow-up continues on the same Cursor agent as a new run. Live steering isn't available.
- **A time limit on each turn.** A turn gets 15 minutes by default. Paperclip stops it when the time runs out. To change that, set `cursorCloudTimeoutMs` in the adapter config, from 1 second to 1 hour.
- **Cursor manages command permissions.** You don't get a permission mode or per-command approvals. Paperclip's own tools still follow your company permissions, and Paperclip's questions and plan documents still work. Tasks run in Cursor's agent mode, so there's no Plan or Ask session setting here.
- **Settings it can't honor are rejected.** Things like `command`, `extraArgs`, effort fields, `modelParams`, and `cwd` fail with *"Cursor Cloud cannot honor these settings: …"*. `promptTemplate` and `bootstrapPromptTemplate` are rejected too. When you create or move an agent with `adapterType: "cursor_cloud"`, those two fail with *"Paperclip Runner cannot honor these settings"* instead.
- **Instructions and skills are text only.** They're sent along with the prompt, so they have to be UTF-8 text and fit in 1 MiB together. Binary skill files aren't supported.
- **No usage or cost totals.** Cursor bills you directly, and Paperclip records these runs as unpriced rather than as zero. That can block further work: if an active budget policy with a hard stop and a limit above zero has **Block new work when usage has no reliable price** on, an unpriced run pauses that policy's scope, which stops its running work and blocks new work. To accept unknown charges, clear it under **Advanced settings** on every company, agent, and project policy that applies. Spend limits still apply to known costs, but they can't cap charges Cursor doesn't report. See [Costs](../../guides/day-to-day/costs.md).
- **Stop waits for Cursor.** Stop cancels that exact run in Cursor, and Paperclip only treats it as stopped once Cursor confirms it. If that takes too long, you see *"The stop was requested, but work is still stopping. Try Stop again if it continues."* Paperclip won't start new work on the session while the outcome is unknown.
- **Don't count on attachments.** Paperclip sends Cursor the task as text, and attachments on this route haven't been qualified yet. Put anything the agent needs to read in the repository.
- **Files come back as deliverables.** The agent creates a file in Cursor's artifacts folder and registers it, and Paperclip downloads it, checks its size and SHA-256, and adds it to the task. Each file can be up to 16 MiB. Paperclip also limits total imports for the session's artifact folder to 256 MiB and 256 import attempts, and later runs on that session share the total. Past the total, imports fail with *"Cursor Cloud artifact staging budget is exhausted or cannot be verified"*.
- **No agent identity key.** Unlike the direct adapter, this setup doesn't give the hosted agent its private key. See [Agent identity](../../guides/org/agent-identity.md).

**Agents already on the direct adapter.** Saved `cursor_cloud` agents keep their runtime, settings, and history, and Paperclip doesn't convert them or offer an upgrade notice. To move one, send `runner: "paperclip"` to `PATCH /api/agents/{agentId}`, with an exact model in its adapter config. Remove `promptTemplate` and `bootstrapPromptTemplate` first, or the save fails with `agent_runner_config_incompatible`. Move any other environment variables into your Cursor Cloud environment too. The Runner only supports the `cloud` environment type, so a `pool` or `machine` target has to stay on the direct adapter.

### Google Antigravity on Paperclip Runner

Want an agent that runs on Google Antigravity? Antigravity is a qualified Runner provider. It runs through the pinned Google Antigravity CLI in ACP mode (`agy acp`, version `1.5.19`). There's no operator authorization to set up.

**Where it runs.** Pick the environment first, because it decides what you need to prepare:

- **On the Paperclip host.** The host has to be macOS (ARM64 or x64), Linux x64, or Linux ARM64. Install the runtime there with [`paperclipai runtime setup antigravity`](../cli/runtime.md#set-up-google-antigravity), as the OS user that runs Paperclip.
- **In a cloud environment.** A sandbox or SSH environment has to be Linux x64, and its image has to carry the current Antigravity runtime. **Test** checks this for you.

**Add the agent.** In the new-agent dialog, choose the **Google Antigravity** tile. To switch an existing agent, open its settings and set **Harness** to **Google Antigravity**. The tile and the **Harness** choice appear when the **Paperclip Runner** adapter is enabled on your instance. On Paperclip Cloud, Antigravity also has to be one of the harnesses your deployment offers.

**Connect a Google account.** In the connect step, sign in with your Google account through the **Antigravity** tile, or connect a Gemini API key instead. Sign-in is offered when your instance supports Google sign-in for it, or when the agent uses the Paperclip host and that host allows local sign-in; otherwise use an API key. To sign in:

1. Click **Sign in to Antigravity**.
2. Finish signing in in the Antigravity browser window, then return to Paperclip.
3. If setup shows a box to paste into, copy what it asks for after you sign in: the authorization code shown on the page for **Antigravity authorization code**, or the authorization code or the full URL from your browser's address bar for **Antigravity authorization code or callback URL** (for example when your browser ends on a `127.0.0.1` page that won't load). Paste it and click **Submit**. On some instances this paste step is always required.
4. When Paperclip shows that Antigravity is signed in, click **Connect**.

If you've already saved a Google account, setup offers to reuse it.

**Pick a model.** Antigravity needs an exact model ID. With a signed-in account, Paperclip lists that account's models; with an API key, you pick from a built-in list. You can also type a model ID. On the new-agent setup screen, an empty model, `auto`, or `default` is refused with *"Choose or enter an exact Google Antigravity model ID."* If the host doesn't have the current runtime, account models can't load, and you see *"This server does not have the current Google Antigravity runtime, so Google account models cannot load. Use a Google API key instead, or update Paperclip on this server."*

**Test it.** **Test** never sends a prompt.

- **On the Paperclip host**, it checks the selected connection and exact model. If the runtime is missing or damaged, you see *"Paperclip could not complete the local Google Antigravity installation check."* Ask your instance operator to repair the runtime.
- **In a cloud environment**, it checks that the environment has the verified runtime, and Google checks your sign-in or API key and the model on the agent's first run. If the runtime is missing, Test reports *"This cloud environment does not have the current Google Antigravity runtime. Use the current Paperclip runner image for this environment."*

**Run a swarm (experimental).** When an instance admin turns on **Google Antigravity swarm** under **Settings → Experimental**, you can start a comment with `/swarm` on the task of an Antigravity agent that uses a Google sign-in, followed by what you want done. Antigravity then runs its native swarm: a coordinator, helpers, and a checker working together in the task folder. The swarm runs on the pinned Google Antigravity CLI. If the host doesn't have it, the swarm is refused with a message asking you to run [`paperclipai runtime setup antigravity-cli`](../cli/runtime.md#the-antigravity-cli-runtime) as the user that runs Paperclip. Send it from a comment on an existing task in Auto mode, and leave the message's model and effort choices empty, because the swarm uses the agent's configured model. The swarm runs in Antigravity's auto mode, which approves helper actions without asking, and helper shell commands aren't kept inside the task folder. If the swarm can't run, Paperclip tells you why instead of handling your comment as a normal request.

Antigravity agents run one turn at a time. For how that interacts with warm environments, see [Sessions and task modes](#sessions-and-task-modes).

A saved Antigravity session from an earlier Antigravity release can't be restored. The run fails with `native_provider_state_incompatible`, and the task's recovery card can show the next action *"The current runner cannot restore this task's saved provider session, so retrying this run cannot succeed. Retry the task to continue in a fresh provider session with the same workspace. The earlier provider conversation is not carried over."*

### Keep working in your own provider home

By default the Runner gives each session a private, isolated provider home and sets up login, skills, and MCP servers there for you. If the execution machine already has a working setup, an operator can set `homeMode: "preconfigured"` in the agent's adapter config to use that account's existing home instead. The default is `"isolated"`.

- **Supported providers:** native Codex and **ACP agents → Claude**. Other providers reject the option. ACP Codex in this mode fails before launch; use native Codex or isolated mode instead.
- **Prepare the machine first.** In this mode the Runner doesn't sign in, install skills, add external MCP servers, or copy or remove credentials. It still supplies the model, task instructions, and its own task and completion tools. Your local permission rules and hooks keep applying. If Claude's working directory is the home directory itself, your user settings there are still trusted as user settings, even though Claude also sees them as project settings.
- **Permissions:** native Codex stays on `never`. ACP Claude needs the default `acpxPermissionMode: "approve-all"` and rejects approval requests; other ACP modes fail before launch. Planning and other read-only ACP Claude tasks also fail before launch in this mode, so use isolated mode or native Codex for planning.
- **Operators only.** Agents can't set, change, or remove `homeMode`, and a task can't override it. Hires don't inherit it.
- **Sessions stay separate.** Several sessions can share one home. Switching the mode or the home starts a new session, and a recovered run keeps the mode it started with. Backups never include the external home. On a remote machine, the Runner finds that account's own home there rather than copying the server's.

### Environment variables in later turns

Environment variables you configure for a task's agent, project, environment, or routine reach the native provider process and its tool commands, including custom `PAPERCLIP_*` names. When you add, change, or remove one, the Runner replaces its retained provider process at the next run boundary, so the next turn sees the new value. Unchanged variables let the warm process be reused. Only names are passed through the Runner's launch path; the secret values stay in the child environment. Ambient secrets on the host are never forwarded. A native launch carries up to 128 configured variable names.

Existing `cursor`, `cursor_cloud`, `grok_local`, `claude_local`, `codex_local`, `kimi_local`, `opencode_local`, and `pi_local` agents remain direct adapters until you explicitly choose Runner. For Claude Code, Codex, and Grok Build agents, the [upgrade notice](#upgrade-an-existing-claude-or-codex-agent) is the quickest way. A saved obsolete native-runner toggle on a direct adapter does not switch fresh runs to this path.

## Current limits

- Cursor requires an explicit model. Its partial native counters are diagnostic observations; authoritative per-run token totals and dollar cost are unavailable.
- Cursor Cloud reports no usage or cost totals through the Runner, and Paperclip records its runs as unpriced. See [Cursor Cloud on Paperclip Runner](#cursor-cloud-on-paperclip-runner-experimental).
- Grok's native Runner usage accounting is not qualified. Do not infer zero spend from a missing cost.
- On ACP, live steering works for Claude, Pi, Grok Build, and Google Antigravity, when the running session reports it can take it. Other ACP agents, such as Cursor, Kimi Code, and GitHub Copilot, don't take live steering.
- Native session capabilities differ by provider. Session load does not imply native fork or resume methods are available.
- Environment readiness and model access are separate. A successful installation check does not prove that the provider accepts a paid run.

## OpenCode on the Runner

- **Follow-ups start warm.** Under the **Automatic** [Runner lifecycle](#runner-lifecycle), a local OpenCode agent with no managed connection stays warm for 5 minutes after a run. In a sandbox environment whose provider supports reuse, an OpenCode agent with no managed connection keeps its sandbox warm between runs too.
- **Replies stream as they're written.** Native OpenCode forwards text and reasoning as they arrive. Queued chat messages are dispatched as soon as the session is ready.
- **No install step to run first.** The server ships `opencode-ai@1.18.34` as a dependency, and the Runner finds the right platform package even if your package manager skipped postinstall scripts.
- **Remote runs use the bundled Linux assets.** In a remote sandbox the Runner selects its bundled Linux daemon and OpenCode pack, so the image and Paperclip package need to come from the same release.
- **Managed GitHub access carries over.** OpenCode's shell commands get the same managed GitHub credentials as other native providers.
- **Your configured variables reach its shell tools.** OpenCode's shell commands receive the plain values and resolved company secrets from the agent's `env`, and those values are redacted from diagnostics and provider traces. OpenCode owns the `OPENCODE_*` and `XDG_*` names, so a task variable with one of those names isn't passed through.
- **Secret values are taken out of tool output.** When the agent's `env` includes secrets, the Runner swaps each exact secret value for `[REDACTED]` in what OpenCode captures from its tools, both shell command output and results such as file reads and searches, before anything is saved or sent to the model. Each line of a multi-line secret is matched too. Only exact values are caught, so an encoded copy such as base64 isn't. Lines of a multi-line secret shorter than 4 characters are skipped, and a secret with no line of at least 4 characters stops the launch. The launch also stops with `opencode_output_custody_unavailable` if `awk`, `mkfifo`, or `rm` can't be found on the machine.
- **No Paperclip tools, no run.** Before the session starts, the Runner checks that OpenCode loaded its Paperclip tools, and asks it to reconnect up to twice if not. If they're still missing, that start fails with `paperclip_tools_unavailable` and the Runner starts OpenCode again, up to three attempts in all.
- **A cut-off reply doesn't count as the answer.** When the model stops at its output limit, the Runner discards that text. If the agent already reported its result, that report becomes the reply. Otherwise the Runner asks once for a concise final answer, and if that stops at the limit too, the run fails with `opencode_output_limit_reached`.
- **Tool-call markup in the text isn't taken as the answer.** Some hosts return a tool call as raw call syntax inside the reply text instead of as a real tool call. The Runner keeps that markup out of the streamed reply and records `opencode_tool_call_markup_discarded`. If that leaves the turn without an answer, the Runner's request for a final response tells the model the tool didn't run and to call tools only through the tool interface. Stray closing tags left behind after a real tool call (such as `</｜DSML｜ invoke>`) are hidden the same way.
- **Model control tokens stay out of the chat.** If the model writes raw tokenizer tokens such as `<｜begin▁of▁sentence｜>` or `<|im_end|>` as text, the Runner hides them and anything after them, in the streamed progress and in the reply. Any prose before the token is still your answer. A reply with no prose before its first control token is discarded with `opencode_control_token_reply_discarded`, and the Runner asks the model for a real answer. Tags and tokens inside inline code or a code block, as in an answer that explains them, stay as written.
- **Finished work gets asked for a reply.** When a turn did tool work but ends with no text and no completion report, the Runner asks once for a final response. If that comes back empty too, it asks one more time for a short plain-text answer. If that still brings no answer, the run fails with `opencode_empty_response`, or `opencode_output_limit_reached` when the turn hit the model's output limit. A turn that did no tool work gets the single request.
- **A text-only model isn't confused by its own screenshots.** When an agent on an OpenRouter or Paperclip-connection model reads an image the model can't see, OpenCode replaces it with a notice. The Runner moves that notice into the tool results of the step that produced the image, marked as a runner note that needs no reply, so the model doesn't mistake it for a message from you and carries on with its work. Images you attach yourself are left as they are.
- **A model the provider doesn't recognize shows as a model problem.** If a provider such as OpenRouter says the model ID isn't valid and the error can't be retried, the task shows **Model unavailable** with the provider's own message. The run is saved as `native_provider_model_rejected`. Choose another model and try again.
- **A saved session needs a matching runtime.** Saved OpenCode and Cursor Cloud session state is tied to the launch profile that created it. OpenCode can re-bind a settled session when its release is unchanged; Cursor Cloud never re-binds. If the session can't be re-bound, a run that allows a replacement opens a fresh provider session. Otherwise it fails with `native_provider_state_incompatible` and isn't retried automatically. Retry the task to continue in a fresh provider session with the same workspace; the earlier provider conversation isn't carried over.

## Sandbox images and runtime versions

When native Codex runs in a remote sandbox, the Runner checks the Codex version installed there before it starts. It doesn't have to match the `0.177.4` install pin: a different version is noted in the run log, and the Codex app-server itself decides whether it can run.

Some Codex models need a newer CLI when you sign in with ChatGPT: `gpt-6.3-astra` needs `0.177.3` or newer, `gpt-6.2-sol` and `gpt-6.2-astra` need `0.169.1` or newer, `gpt-6.1-sol` needs `0.159.0` or newer, and `gpt-6-sol` and `gpt-6-luna` need `0.157.0` or newer. If a run's sandbox has a Codex release that's too old for the selected model, the Runner switches to the closest older model in the same family before launch, or to `gpt-5.6-sol`, which has no minimum CLI version. The task gets a warning that names the model in use, the sandbox's Codex version, and the model you asked for, and the run log records a `runner.model_fallback` event. The agent and task settings keep the model you asked for. Update the sandbox's Codex CLI to use it.

ACP agents on the Runner use the Claude Code and Codex versions bundled with the Runner itself, so there's no sandbox CLI to fall back from. If you pick a model that needs a newer CLI than the Runner bundles, the run stops before it starts with `paperclip_runner_claude_cli_version_incompatible` or `paperclip_runner_codex_cli_version_incompatible`, and the message names both versions:

```
<model> requires Claude Code <minimum> or newer; this Paperclip Runner bundles Claude Code <bundled version>. Choose another model or use the legacy Claude runner until the Runner is updated.
```

The Codex message reads the same way. The versions bundled today, Claude Code `2.1.354` and Codex `0.177.4`, already meet the minimums for Claude Opus 5.6, Claude Sonnet 5.6, Claude Fable 5.2, GPT-6.2, and GPT-6.3 Astra, so none of these models hits this check.

If you build your own sandbox images, keep two things in mind when you upgrade:

- **Deploy first, then promote the image.** Upgrade the Paperclip controller and Runner before you promote a sandbox image that carries the new runtime pins. Older controllers reject the new provider-pack pins.
- **Rebuild old Claude Code images for Sonnet 5.5.** An image built with Claude Code older than `2.1.284` must be rebuilt before Claude Sonnet 5.5 works on the CLI path. See the [Claude Code model requirements](claude-code.md#model-discovery).

### When the sandbox disk fills up

If an agent uses up all the space in its sandbox, the Runner has nowhere to write its state and can't be started again. To keep that from stranding the task, Paperclip sets aside 256 MiB in each managed sandbox once the Runner has started, and only when at least 2 GiB would still be free afterwards, so an agent that's already short on space loses none of it. The reserve lives in `.paperclip-runtime/paperclip-runner/disk-reserve` inside the workspace, which saved copies and Git leave out.

Before a relaunch, Paperclip removes the reserve to free that space. If the disk is still full and there's no reserve left to free, the launch stops with `sandbox_disk_full` (*"the sandbox disk is full, so the runner cannot be started"*) instead of retrying for the rest of the recovery window. SSH machines don't get a reserve.

## Running several Runners on one machine

When a sandbox provider starts the Runner daemon (`paperclip-runnerd`) in listener mode, it listens on port `43127` by default. If you run more than one listening Runner on the same machine, give each its own port with `--listen-port` — any value from `1` to `65535`. The Runner still binds to `0.0.0.0`, accepts connections only on its run-specific path, and keeps the same authentication. A warm Runner that's reattached keeps the port it started with; asking it to switch ports is rejected.

### Keep a runaway tool from taking down the machine

On Linux, processes inherit the Runner's out-of-memory protection. So if your VM starts the Runner fully protected, a tool that uses up all the memory is protected too. The kernel can't stop it, and a small VM can panic. If you launch `paperclip-runnerd` yourself, pass `--oom-score-adj` with a value from `-1000` to `1000` to set how readily the kernel's out-of-memory killer picks the Runner. There's no default; leave the flag off and nothing changes.

When you give the Runner a negative score, the processes it supervises (the provider harness and its tool commands) are set back to `0`. That way the kernel can stop the runaway tool process, and the Runner stays up to report the failure. A value outside the range stops the Runner from starting. A negative score needs the right privilege on the host. If the Runner can't apply the score, it logs a warning and keeps running without the extra protection. The flag only has an effect on Linux.

If your launcher puts a task's processes in a memory cgroup, also pass `--task-memory-cgroup <path>`. The agent is then told its memory limit, and when the kernel kills a process for using too much memory, the agent can see that this is what happened instead of facing an unexplained exit.

### Keep an ACP sign-in in a file on the host

If you launch the Runner yourself and want a Codex, Grok Build, or Google Antigravity ACP session to use a sign-in file you manage, set `PAPERCLIP_ACPX_AUTH_JSON_FILE` in the Runner's launch environment to that file's absolute path. The Runner seeds the session's sign-in from the file. When the provider refreshes the sign-in during the session, the Runner can write the refreshed credential back to the file. Writing back needs a Unix host.

- **Other ACP agents** fail with *"Managed credential files require a supported ACPX profile"*.
- **Only one source.** Setting the file together with that agent's own key or secret (`OPENAI_API_KEY`, `CODEX_API_KEY` or `PAPERCLIP_ACPX_CODEX_AUTH_JSON_SECRET` for Codex, `XAI_API_KEY` or `PAPERCLIP_ACPX_GROK_AUTH_JSON_SECRET` for Grok, `GEMINI_API_KEY` or `PAPERCLIP_ACPX_ANTIGRAVITY_AUTH_JSON_SECRET` for Antigravity) fails with *"Managed credential file source is ambiguous"*.
- **Not a task setting.** Paperclip leaves this name out of the environment variables you configure for a run, and removes it before it starts a Runner itself.

## Local MCP tools on the execution host

An execution host can hand a native session its own local stdio MCP servers, alongside the HTTP gateway. Set `PAPERCLIP_NATIVE_MCP_STDIO` on the execution host to a JSON array of bindings, and `PAPERCLIP_NATIVE_MCP_PROXY` to the assigned Runner executable:

```json
[{"name":"local_tools","command":"/opt/local-tools/bin/mcp-server","args":[],"env":{"HOME":"/home/agent"},"sha256":"sha256:<64 lowercase hex digits>","serialResource":"/home/agent/.local/state/local-tools/runtime/service.sock"}]
```

- Each `command` is checked against its `sha256` digest before it runs, and the server only gets the `env` you assign.
- `serialResource` names an existing private Unix socket for the shared resource. Calls that share it run one at a time, even across sessions.
- The bindings apply to native Codex and to ACP agents that support stdio MCP. They exist only for the current session, so user and project MCP files are never rewritten. Read-only sessions don't get them.
- Native Codex can use these assigned tools without a prompt for every call. Your own deny or prompt rules still apply, and requested tool confirmations go through Paperclip's normal approval path. ACP agents follow their ACP permission policy.

These variables belong to the execution host. They can't be set through task environment configuration, and provider shells don't inherit them.

Native agents don't receive `PAPERCLIP_NATIVE_MCP_NAME`, `PAPERCLIP_NATIVE_MCP_URL`, or `PAPERCLIP_NATIVE_MCP_TOKEN`: the agent's assigned gateway tools come straight from Paperclip, so these names are removed before the provider starts. You can't set these names through task environment configuration either. If your custom instructions or skills read them, they stop working.

For ACP Claude agents, the bearer token for each HTTP MCP server stays out of the process's command-line arguments, so it doesn't show up in process listings. The Runner passes each token to Claude in a launch environment variable named `PAPERCLIP_ACPX_MCP_BEARER_<n>`, and the MCP configuration refers to it as `${PAPERCLIP_ACPX_MCP_BEARER_<n>}`, which Claude Code fills in when it connects. Other ACP agents still receive the header value directly.

## Experimental external providers

These three Runner providers connect an assistant that runs outside Paperclip, rather than a coding runtime on your machine. The Runner still owns the assignment lifecycle, durable waits, Paperclip tools, and completion review, but the provider manages its own model and billing. Each has its own switch, and all three are off by default. **OpenAI Dot** and **Muse — Personal agent** are under **Settings → Experimental**, and **Grok Bot** is on the **General** settings page:

| Provider | Setting | Also needs | Notes |
| --- | --- | --- | --- |
| **Grok Bot** (`grok_bot`) | `enableGrokBot` | No other setting | An existing Grok Bot joins as an agent. It isn't the [Grok Build](grok-local.md#grok-build-on-paperclip-runner) coding runtime. Usage isn't reported. |
| **OpenAI Dot** (`openai_dot`) | `enableOpenAiDot` | No other setting | A standalone agent choice that wakes your existing Dot. It doesn't turn on other Runner providers. Pair your Dot and verify event delivery before assigning work. Dot doesn't report token usage or cost, so Paperclip can't enforce a provider spend ceiling, though known company and agent budget limits still apply. |
| **Muse — Personal agent** (`muse`) | `enableMuse` | No other setting | Your personal Meta Muse. Muse runs report no usage or cost, so Paperclip can't enforce a spend ceiling for Muse, though known company and agent budget limits still apply. The Costs page says *"Paperclip cannot enforce a Muse spend ceiling."* |

All three need an authenticated instance with a public HTTPS URL. Trying to save one while its switch is off fails with `paperclip_runner_grok_disabled`, `paperclip_runner_dot_disabled`, or `paperclip_runner_muse_disabled`. Their permission policy belongs to the provider, so there's no Runner permission mode to pick. Live steering, provider transcripts, and stopping remote work are unavailable or best effort. Stopping the Paperclip work revokes the session's Paperclip access, but the assistant may keep going on its own side.

For setup and pairing, see [External agents](../../experimental/external-agents.md).

## Credential update events

If you build on the Runner protocol (PRP), you can ask to hear when a provider refreshes its stored sign-in during a run. Set `observeCredentials: true` before the session opens. The bundled transport does this for fresh sessions. The Runner then emits `auth.credentials.updated` whenever a supported credential store changes, for native Codex and for Codex and Grok ACP sessions. The event carries only the provider, an opaque binding ID, a revision, and how the change was detected. It never includes tokens, account identity, or file paths, so read the new credential through your own private channel. Pending events survive a Runner restart until the host acknowledges them.

## Next steps

- [Cursor Local and native Cursor](cursor-local.md)
- [Cursor Cloud adapter](cursor-cloud.md)
- [Grok Local and native Grok](grok-local.md)
- [Runtime setup command](../cli/runtime.md)
- [Adapters overview](overview.md)
