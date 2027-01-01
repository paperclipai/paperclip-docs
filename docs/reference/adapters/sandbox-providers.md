---
paperclip_version: v2026.1207.0
seo_title: Sandbox Providers
seo_description: Provider plugins that let Paperclip provision external compute as the execution environment for agent runs, instead of running them on the host.
---

# Sandbox Providers

Sandbox provider plugins let Paperclip provision external compute as the execution environment for agent runs. They live in the parent repo under `packages/plugins/sandbox-providers/` and ship as published npm packages you install from the Plugin Manager (see [Plugins](../../administration/plugins.md)).

A sandbox provider plugin registers an `environmentDriver` of kind `sandbox_provider`. Once installed, the provider is available when you configure a sandbox environment under **Settings → Instance settings → Environments**.

When recovery moves a task to a new sandbox while the old one still holds unsaved files from an interrupted run, Paperclip doesn't destroy the old sandbox yet. It keeps it until those files are recovered or discarded, or for up to 7 days, and the task's activity notes when they're removed.

> **Note:** This overview covers selected configuration fields, not a complete schema reference. The fields below come from each provider's `README.md` in the parent repo at `v2026.512.0`; check your installed provider's documentation for its complete configuration.

---

## boxd (`provider: "boxd"`)

Package: `@paperclipai/plugin-boxd`

Reach for boxd when you want each agent run in its own isolated [boxd](https://boxd.sh) microVM, and you want a reused sandbox to pick up where it left off. With reuse on, the machine is suspended between runs and resumed with its disk, memory, and running processes intact, so later runs on the same issue skip the setup cost. Install it from the [Plugins](../../administration/plugins.md) page like the other first-party providers.

Configure it from **Settings → Instance settings → Environments** with core `driver: "sandbox"` and `provider: "boxd"`; the driver shows up as **boxd Machine**. Put the boxd API key (`bxd_...`) on the sandbox environment itself. You can paste it or pick a saved Paperclip secret. The key decides which boxd org the machines belong to. `BOXD_API_KEY` remains an optional host-level fallback when an environment omits the key. One of the two is required; validation fails without it.

The driver's `configSchema` exposes:

| Field | Default | Purpose |
|---|---|---|
| `apiKey` | (none) | boxd API key: a pasted key or an existing Paperclip secret reference. Falls back to `BOXD_API_KEY` when omitted. |
| `reuseLease` | `false` | Suspend the machine after a run and resume it for the next run on the same issue, instead of deleting it. |
| `snapshot` | (none) | Optional snapshot name or ID to restore for each run, such as a machine with your tools preinstalled. Leave blank to start from the default boxd image (Ubuntu 24.04 with Node 24, git, Docker, Claude Code, Codex, and OpenCode). |
| `vcpu` | (org default) | Size for fresh machines: `1` (1 vCPU/4 GB), `2` (8 GB), `4` (16 GB), or `8` (32 GB). Any other value is rejected. |
| `org` | (API key's org) | Optional org name or ID. |
| `namePrefix` | `paperclip` | Prefix for machine names. Machines are reachable at `https://<name>.boxd.sh`. |
| `timeoutMs` | `3600000` | Default command timeout in milliseconds, also used as the default run timeout for this environment. Validated between `1` and `86400000`. |

Everything below `reuseLease` sits behind **Advanced options**: `snapshot`, `vcpu`, `org`, and `namePrefix` in the **Machine** group, and `timeoutMs` in the **Runtime** group.

A snapshot keeps its own size, so `vcpu` only applies to fresh machines. Setting both `vcpu` and `snapshot` fails validation; clear one of them.

Each run's workspace is a `paperclip-workspace` folder in the machine's home directory, unless the run asks for a specific directory. **Test** (or **Test provider** on a saved environment) creates a short-lived probe machine, checks that it can set up the workspace, then deletes it.

### Reusable leases (opt-in)

Leave `reuseLease` off and every run gets a fresh machine that's deleted when the run releases it, unless the agent's **Runner lifecycle** is **Automatic** and its harness is Codex, OpenCode, or Claude: those runs can keep a reusable, warm machine by default (see [Runner lifecycle](paperclip-runner.md#runner-lifecycle) for the exact conditions). Turn it on and the release suspends the machine instead. The next run resumes the same machine, waking it from whichever state it's in. Paperclip turns off boxd's own auto-suspend on the machines it creates, so the machine is suspended only when a run releases it.

A few edge cases:

- **The suspend fails.** Paperclip logs a warning and deletes the machine instead, so nothing is left running.
- **The run is cancelled mid-work.** The machine is stopped rather than suspended.
- **The machine is gone.** If it was deleted or failed in the meantime, the old lease counts as expired and the next run gets a fresh machine.

---

## Cloudflare (`provider: "cloudflare"`)

Package: `@paperclipai/plugin-cloudflare-sandbox`

Configure from **Settings → Instance settings → Environments** with core `driver: "sandbox"` and `provider: "cloudflare"`.

Required fields: `bridgeBaseUrl`, `bridgeAuthToken`.

Validation rules:

- `reuseLease: true` requires `keepAlive: true`.
- Non-local `bridgeBaseUrl` values must use `https://`.
- `sessionId` is required when `sessionStrategy` is `named`.
- `timeoutMs` and `bridgeRequestTimeoutMs` must each be between 1 and 86,400,000 ms.
- `requestedCwd` must be an absolute POSIX path. Default: `/workspace/paperclip`.

### Reliability tuning (v2026.517.0)

The Cloudflare bridge gained a batch of hardening fixes in v2026.517.0:

- **Bigger default container.** The bridge worker's container `instance_type` moved from `lite` to `standard-2` (with `max_instances: 10`), giving long-running agent runs more headroom before they're throttled.
- **SSE keepalives on streaming exec.** The execution-streaming endpoint now emits a `: keepalive\n\n` SSE comment every 15 seconds while a command is running, so intermediate proxies and Cloudflare's edge no longer idle-time out during silent stretches (for example, an `npm install` that downloads quietly for a minute).
- **Bridge control traffic skips streaming.** Commands tagged as bridge-channel (readiness probes, file payload reads, queue responses — anything where Paperclip consumes the stdout machine-side) now use the non-streaming `exec` path. The `@cloudflare/sandbox` SDK's streaming mode could drop the final stdout chunk when a short shell exited the same tick as it wrote, which surfaced as opaque `"invalid readiness JSON"` errors. Adapter sessions still stream so live logs flow as before.
- **Default bridge request timeout raised to 5 minutes.** `DEFAULT_BRIDGE_REQUEST_TIMEOUT_MS` jumped from 30,000 to 300,000 ms, matching the default sandbox `timeoutMs` so longer agent commands no longer hit the request budget before the inner timeout.
- **Sandbox-aware environment-test timeouts.** The `helloProbeTimeoutSec` used by `testEnvironment()` on Claude Code, Cursor Local, and OpenCode now branches on whether the run targets a sandbox: **90 s for sandbox targets**, and **45 s** (Claude, Cursor) or **60 s** (OpenCode) otherwise. Cursor's preliminary `versionProbeTimeoutSec` follows the same pattern (60 s sandbox, 45 s otherwise). The extra runway covers Cloudflare's `standard-2` cold-start without masking real hangs on local runs. (Grok Local ships its own `testEnvironment` in this release with a flat 45 s probe; sandbox awareness for Grok is on the follow-up list.)
- **Pi adapter install command corrected.** `pi_local`'s `SANDBOX_INSTALL_COMMAND` now points at `@earendil-works/pi-coding-agent@0.74.0` (pinned) instead of the previous unmaintained namespace, so Pi agents running inside a Cloudflare sandbox install cleanly on first run.

There's nothing to configure on the Paperclip side — upgrade the bridge worker image and the host to match this release and the fixes apply.

---

## Codewire (`provider: "codewire"`)

Package: `@paperclipai/plugin-codewire`

Reach for Codewire when you want each agent run in its own isolated [Codewire](https://codewire.sh) cloud sandbox with configurable isolation tiers (`standard`, `gvisor`, or `confidential`), hosted snapshots, organization network policies, and reusable leases that suspend or stop between runs instead of tearing down the workspace. Install it from the [Plugins](../../administration/plugins.md) page like the other first-party providers.

Configure it from **Settings → Instance settings → Environments** with core `driver: "sandbox"` and `provider: "codewire"`; the driver shows up as **Codewire Sandbox**. Put the Codewire API key and `organizationId` on the sandbox environment itself — you can paste the API key or pick a saved Paperclip secret. `CODEWIRE_API_KEY` and `CODEWIRE_ORGANIZATION_ID` (or `CODEWIRE_ORG_ID`) remain optional host-level fallbacks when an environment omits them. Both an API key and an organization ID are required; validation fails without them.

The driver's `configSchema` exposes:

| Field | Default | Purpose |
|---|---|---|
| `apiKey` | (none) | Codewire API key: a pasted key or an existing Paperclip secret reference. Falls back to `CODEWIRE_API_KEY` when omitted. |
| `organizationId` | (none) | Codewire organization ID that owns the sandboxes. Falls back to `CODEWIRE_ORGANIZATION_ID` or `CODEWIRE_ORG_ID` when omitted. |
| `reuseLease` | `false` | Suspend (`standard` tier) or stop the sandbox after a run and resume it for the next run on the same issue, instead of deleting it. |
| `image` | (provider default) | Optional container image reference. Must provide `node`, `tar`, a POSIX `sh`, and any required agent CLIs on `PATH`. |
| `preset` | (none) | Optional organization or official Codewire preset slug. |
| `snapshot` | (none) | Optional hosted Codewire snapshot ID to restore for each run. |
| `cpu` | (provider default) | Optional vCPU count (positive number, e.g. `2`). |
| `memoryMb` | (provider default) | Optional memory in MiB (positive integer, e.g. `4096`). |
| `diskGb` | (provider default) | Optional disk size in GiB (positive integer, e.g. `20`). |
| `isolationTier` | (provider default) | Optional isolation tier: `standard` (VM), `gvisor`, or `confidential`. |
| `networkPolicy` | (open) | Optional organization network policy name. Leave blank for the default `open` policy. |
| `namePrefix` | `paperclip` | Prefix for Codewire sandbox names. |
| `apiUrl` | `https://codewire.sh` | Optional Codewire API URL override (also falls back to `CODEWIRE_API_URL` or `CODEWIRE_SERVER_URL`). Must use `https://` unless pointing to loopback. |
| `workingDirectory` | `/workspace` | Default workspace directory inside the sandbox. Must be an absolute POSIX path. |
| `timeoutMs` | `3600000` | Default command timeout in milliseconds, also used as the default run timeout for this environment. Validated between `1` and `86400000`. |

Everything below `reuseLease` sits behind **Advanced options**: `image`, `preset`, `snapshot`, `cpu`, `memoryMb`, `diskGb`, `isolationTier`, `networkPolicy`, and `namePrefix` in the **Sandbox** group, and `apiUrl`, `workingDirectory`, and `timeoutMs` in the **Runtime** group.

Set at most one of `image`, `preset`, or `snapshot`; configuring more than one fails validation.

Each run's workspace defaults to `workingDirectory` (`/workspace`), unless the run requests a specific directory. **Test** (or **Test provider** on a saved environment) creates a short-lived probe sandbox with a 15-minute Codewire TTL, checks that it can prepare the workspace, then deletes it.

### Reusable leases (opt-in)

Leave `reuseLease` off and every run gets a fresh sandbox that's deleted when the run releases it, unless the agent's **Runner lifecycle** is **Automatic** and its harness is Codex, OpenCode, or Claude (see [Runner lifecycle](paperclip-runner.md#runner-lifecycle)). Turn `reuseLease` on and releasing a `standard`-tier sandbox suspends its VM in place (falling back to stop if suspend is unavailable), while `gvisor` and `confidential` sandboxes are stopped with their disk preserved. The next run resumes or starts the same sandbox and keeps the workspace intact.

A few edge cases:

- **Suspend and stop both fail.** Paperclip logs a warning and deletes the sandbox instead, so nothing is left running.
- **The run is cancelled mid-work.** The sandbox is stopped rather than suspended, keeping its disk while terminating active processes.
- **The sandbox is gone or failed.** If it was destroyed or entered an error state in the meantime, the old lease counts as expired and the next run gets a fresh sandbox.

---

## Daytona (`provider: "daytona"`)

Package: `@paperclipai/plugin-daytona`

Configure from **Settings → Instance settings → Environments**. Put the Daytona API key on the sandbox environment itself — Paperclip stores pasted API keys as company secrets. `DAYTONA_API_KEY` remains an optional host-level fallback when an environment omits the key.

Optional `apiUrl` and `target` settings map directly to the Daytona SDK or client configuration. The driver supports both `snapshot`-based and `image`-based sandbox creation; setting both is rejected as ambiguous. Reusable leases map to Daytona stop/start semantics; non-reusable leases are deleted on release.

The current published Daytona SDK dependency is `@daytonaio/sdk`.

### Reusable leases (opt-in)

Set `reuseLease: true` to keep a warm sandbox around between runs. Instead of deleting the sandbox when the lease is released, the driver stops it, and a later run resumes the same sandbox with Daytona's start call. Because adapter installation and the workspace bootstrap survive between runs, this skips the create-and-bootstrap cost that an ephemeral sandbox pays every time. Leave `reuseLease` at its default of `false` and each run gets a fresh sandbox that's deleted on release — unless the agent's **Runner lifecycle** is **Automatic** and its harness is Codex, OpenCode, or Claude. Those runs can keep a reusable, warm sandbox by default (see [Runner lifecycle](paperclip-runner.md#runner-lifecycle) for the exact conditions).

Reuse is only considered safe when the run matches the lease that created it. The driver writes a sentinel file (`.paperclip-runtime/reusable-sandbox-lease.json`) into the workspace and gates resume on a fingerprint built from these dimensions: `companyId`, `environmentId`, `agentId`, `executionWorkspaceId`, `adapterType`, and the resource-shaping config (`image`, `snapshot`, `target`, `cpu`, `memory`, `disk`, `gpu`). If any of these change — say you bump the requested CPU or swap the image — the old lease no longer matches, so it's expired and a fresh sandbox is provisioned rather than resuming a mis-sized one. Reuse also needs both `agentId` and `executionWorkspaceId` to be present; runs without them stay ephemeral.

Sometimes a retained sandbox gets stuck on its way down: a process inside ignores the graceful stop, and Daytona keeps reporting the sandbox as `stopping`. You don't have to step in. When the driver is about to start a retained sandbox and has watched it sit in `stopping` for 30 seconds, it forces the stop once and then starts the sandbox, all within the same start deadline. The force stop kills whatever was still running, but a stop keeps the sandbox's disk, so your retained workspace survives. If Daytona refuses the force stop, the driver just keeps waiting for the sandbox to settle, as it did before. No configuration is needed. In traces, the wait shows up as a `lease.wait_transition` span and the forced stop as a `lease.force_stop` span.

### Quota-safe auto-archive (default)

Daytona counts a *stopped* sandbox against your org's storage quota — only an *archived* sandbox moves to cold storage and stops counting. To keep leaked or idle sandboxes from filling the quota (and blocking all new sandbox creation), the driver applies quota-safe defaults on create that you can override per environment:

| Field | Default | Notes |
|---|---|---|
| `autoStopInterval` | `15` (minutes) | Stops idle running sandboxes, which frees CPU/RAM and starts the archive clock. `0` disables auto-stop. Otherwise, a reusable sandbox that keeps a warm runner never auto-stops before the warm idle window plus 5 minutes, and a sandbox running a Paperclip runner never auto-stops before the host's runner reconnect grace plus 5 minutes. |
| `autoArchiveInterval` | `60` (minutes) | Archives stopped sandboxes so they leave the disk quota. `0` uses Daytona's maximum interval. |
| `autoDeleteInterval` | `10080` (minutes, 7 days) | Backstop reaper for sandboxes nobody resumes. `-1` disables auto-delete; `0` deletes immediately after stop. |
| `ttlMinutes` | unset | Optional hard lifetime, in whole minutes from creation. Daytona destroys the sandbox and its files when it expires, in any state, even while it's running. It's separate from the inactivity intervals above. Leave it unset to keep the normal lifetime. |

These defaults only apply when you leave a field unset — an explicit value (including `0` or `-1`) is forwarded to Daytona unchanged. Auto-archive is reversible: resuming an archived reusable sandbox restores it, so warm reuse still works under these defaults. If you genuinely need long-lived warm sandboxes, raise or disable the intervals.

When Paperclip keeps a sandbox for later inspection or repair instead of deleting it, it first turns off Daytona's auto-delete and rereads the sandbox to confirm the change took. A sandbox that's already archived stays archived; it has no running process and keeps its files. Once the change is confirmed, Paperclip stops the sandbox unless it's already stopped or archived.

### Resource overrides need an image

Optional `cpu` (cores, default `4`), `memory` (GiB; one of `1`, `2`, `4`, `8`, default `4`), `disk` (GiB, default `20`), and `gpu` (units) let you request a larger sandbox — but Daytona only honours resource overrides on image-backed creation. Snapshot/default creation rejects them. The driver enforces this up front: if you set any of these fields without an `image`, validation fails with a clear Paperclip error ("Daytona resource settings require image-backed sandbox creation; snapshot/default sandbox creation cannot override CPU, memory, disk, or GPU.") instead of letting Daytona return an opaque one. When a sandbox is created, a config with a `snapshot` has its resource fields dropped, because the snapshot carries its own sizing. With neither an `image` nor a `snapshot`, creation fails with "Daytona resource settings require image-backed sandbox creation; default sandbox creation cannot override CPU, memory, disk, or GPU." To run a sized sandbox, configure an `image`; otherwise leave the resource fields unset and Daytona uses its defaults. The default image reference is `daytonaio/sandbox:0.8.0`. These defaults are what the environment form fills in for you, so a new Daytona environment saved with them gets a 20 GiB disk (it was 10 GiB before Daytona plugin version 0.1.11).

### Warm runner lifecycle (opt-in)

Beyond `reuseLease`, two fields control how the `paperclip_runner` process lives across the turns of a single run:

| Field | Default | Notes |
|---|---|---|
| `runnerLifecycleMode` | `"inherit"` | One of `inherit`, `per_turn`, or `warm`. `inherit` uses the agent's own setting. When nobody chose a lifecycle (the agent's **Runner lifecycle** is **Automatic**), a Codex, OpenCode, or Claude agent defaults to warm on a provider that keeps reusable sandboxes, though with a managed connection only Codex does (see [Runner lifecycle](paperclip-runner.md#runner-lifecycle)). `warm` keeps `runnerd` and the sandbox available between turns instead of tearing them down each turn. `per_turn` reclaims them after every turn. |
| `runnerIdleTimeoutMs` | `300000` (5 min) | How long an idle warm runner stays alive before it checkpoints and suspends. Validated between `1000` and `86400000` ms. |

`warm` trades a little idle cost for lower per-turn latency, since the runner and sandbox don't have to spin back up between turns. `runnerIdleTimeoutMs` is the backstop that suspends a warm runner nobody is using.

A warm run that succeeds leaves its sandbox running after it finishes, ready for the task's next turn. Paperclip doesn't leave that to the provider's own idle auto-stop. About two minutes after the run's warm window (its runner idle timeout) ends, if no live run or run starting on the task is using the sandbox, Paperclip stops it and keeps it. The next run on the task resumes the same sandbox instead of creating a new one. Auto-stop settings such as Daytona's `autoStopInterval` stay in place as a backstop. Sandboxes held by plugin Runner tasks are left to their plugin.

### Liveness timeout

`livenessTimeoutMs` (default `30000`) is the per-call timeout for the sandbox liveness read. If a sandbox connection goes silently unresponsive, the read fails fast with an error instead of stalling until the outer operation timeout. Set it to `0` or less to disable the bound. The `timeoutMs` create/start/stop/execute budget is unaffected — start and recovery calls derive their deadline from `timeoutMs`, not this field.

### When a new sandbox is slow to start

Getting a fresh sandbox for a run has its own limit: 180 seconds, or `timeoutMs` if you set it lower. If Daytona still hasn't returned the new sandbox after 90 seconds, the driver looks it up once by its creation name:

- **It's `started`.** The driver uses that sandbox and carries on with setup.
- **It's still preparing its snapshot** (`pending_build`, `building_snapshot`, or `pulling_snapshot`). The driver keeps waiting, within the 180-second limit.
- **Anything else.** The attempt ends there, and the half-made sandbox is cleaned up as usual.

A sandbox that ran out of time like this hasn't started any agent work, so Paperclip treats it as a temporary provider problem rather than a setup failure. The run ends with `environment_provider_unavailable` and retries by itself, after about 30 seconds and then after about 60 seconds. If both fail, Paperclip keeps waiting for the provider instead of handing the task to you: it checks again after 1, 2, and then every 5 minutes, and the task reads *Waiting for "<environment name>" to come back. Paperclip continues this task automatically when it does.* Only one waiting task per environment checks the provider; the others carry on by themselves once it hands out sandboxes again. The task offers **Retry** only if the provider is still unavailable after 30 minutes. See [Task can't reach its sandbox provider or remote Runner](../../how-to/debug-stuck-heartbeat.md#19-task-cant-reach-its-sandbox-provider-or-remote-runner).

The same automatic retries apply when the driver can't reach Daytona at all while getting a sandbox, for example after a dropped connection or a connection timeout. The run ends with `environment_provider_unavailable` instead of a setup failure, and the error message is still Daytona's own.

They also apply when Daytona creates the sandbox but can't start it and puts it in its `error` state. The driver deletes that sandbox, and Paperclip tries again with a new one, since no agent work had started. A sandbox that Daytona's create call leaves in `build_failed` is different: its snapshot build failed, and a new sandbox would fail the same way, so that stays a setup failure and isn't retried by itself.

### When the live log stream drops

Daytona streams a command's output to Paperclip over a log socket, and occasionally that socket closes or simply goes quiet while the command is still running. The driver doesn't take a dropped stream as the end of the command, so you don't lose output or get a run marked finished too early:

- **It waits for a real exit.** A command only counts as complete once Daytona records its exit. After a clean close, the driver reconnects the stream once, then checks the command's status and log snapshot at most once a second until the exit shows up.
- **Quiet sockets switch to polling sooner.** If the socket delivers no output for 15 seconds — even if it never finished connecting — the driver stops waiting on it and moves straight to polling.
- **Finished commands return right away.** The driver checks the command's status first, allowing up to 500 ms for Daytona to answer. If the command has already exited, it returns the exit code and output without waiting on the log stream.
- **Nothing runs twice.** The command is never sent again, output you've already seen isn't repeated in the run log, and a final snapshot fills in anything written after the socket closed.
- **A timeout stays honest.** If reading the logs times out, you keep the partial output, and the log says whether the command's exit is still unconfirmed. It isn't reported as a success.

There's nothing to configure for this.

### Interactive agent login

Daytona is the one bundled provider that hosts an interactive coding-agent login on a real pseudo-terminal inside the sandbox (it advertises `supportsLoginPty`). This is what lets you sign an agent into its upstream CLI — Claude (`claude setup-token`), Codex (`codex login --device-auth`), or Grok (`grok login --device-auth`) — from inside a Daytona sandbox. The login runs on a terminal so its browser device code and prompts stream back to you, and Paperclip delivers the code you paste plus the Enter keystroke over the terminal rather than on a command line. Credentials land in a per-login session home under `/tmp/paperclip-adapter-login/` inside the sandbox. No configuration is required to enable this — it's available on every configured Daytona image or snapshot.

---

## exe.dev (`provider: "exe-dev"`)

Package: `@paperclipai/plugin-exe-dev`

Configure from **Settings → Instance settings → Environments**. Put the exe.dev API token on the sandbox environment itself — Paperclip stores pasted API keys and pasted SSH private keys as company secrets. `EXE_API_KEY` remains an optional host-level fallback when an environment omits the token.

The provider provisions VMs through exe.dev's HTTPS API and runs commands through direct SSH to the created VM. You need:

- An exe.dev API token that allows the lifecycle commands `new`, `ls`, and `rm` — plus `cp` if you use a source VM (see below). exe.dev answers with a 403 when the token doesn't list a command the provider needs. `whoami` and `help` are recommended for manual debugging.
- SSH access from the Paperclip host to the resulting `*.exe.xyz` VMs.
- An SSH private key exe.dev recognises. You can either paste the private key into the environment config via `sshPrivateKey`, or point `sshIdentityFile` at an absolute host path.

### Start every run from a prepared VM

By default, each run gets a brand-new VM from `exe.dev new`, so a large repository pays its full setup cost — toolchains, agent CLIs, package caches, test browsers — on every run. If you'd rather do that setup once, prepare a VM the way you like it and point the environment at it with **Source VM** (`sourceVm`, under the advanced **VM creation** settings). Each run then copies that VM with `exe.dev cp`, disk and config included, and starts from the copy. Leave the field blank to keep creating fresh VMs.

A few things to know before you switch it on:

- **Your token needs `cp`.** Add it to the API token's allowed commands, or every copy fails with a 403.
- **Only the size settings apply.** A copy accepts just the VM name plus `cpu`, `memory`, and `disk`. Clear `image`, `command`, `comment`, `env`, `integrations`, `tags`, `setupScript`, and `prompt` — the environment won't save while any of them is set alongside `sourceVm`.
- **The setup script doesn't run.** Prepare the source VM so it already has Node 24.11 or newer and accepts the SSH key the environment is configured with.
- **Keep secrets off the source VM.** Every copy inherits its disk.
- **Mind the 30-second limit.** The copy goes through exe.dev's `/exec` API, so a very large disk has to finish copying within that request timeout.

---

## E2B (`provider: "e2b"`)

Package: `@paperclipai/plugin-e2b-sandbox` (shipped since `v2026.427.0`).

Configure from **Settings → Instance settings → Environments**. The plugin manifest declares a `configSchema` with `template`, `apiKey` (a Paperclip secret reference; falls back to `E2B_API_KEY`), and `timeoutMs`.

---

## CreateOS (`provider: "createos"`)

Package: `@paperclipai/plugin-createos`

Reach for CreateOS when you want agent runs to execute in a CreateOS sandbox with live command output streaming back as it happens, and optional pause/resume so a warm sandbox survives between runs. It ships bundled with Paperclip like the other first-party providers, so you install it from the [Plugins](../../administration/plugins.md) page rather than pulling it from npm.

Configure it from **Settings → Instance settings → Environments** with core `driver: "sandbox"` and `provider: "createos"`. Put the CreateOS API key on the sandbox environment itself — Paperclip stores pasted API keys as company secrets. `CREATEOS_API_KEY` remains an optional host-level fallback, but only for the official endpoint `https://api.sb.createos.sh`; a custom `apiUrl` always requires an explicit key on the environment.

The driver's `configSchema` exposes:

| Field | Default | Purpose |
|---|---|---|
| `apiUrl` | `https://api.sb.createos.sh` | CreateOS API endpoint. Must be an HTTPS origin (optionally ending in `/v1`); plain HTTP is allowed on loopback only, and credentials, query strings, and fragments are rejected. Required. |
| `apiKey` | (none) | Environment-specific CreateOS API key — a pasted key or an existing Paperclip secret reference. Falls back to `CREATEOS_API_KEY` when omitted, but only for the official `https://api.sb.createos.sh` endpoint. |
| `shape` | (none) | Sandbox CPU/memory size from the CreateOS shape catalog, such as `s-1vcpu-1gb` or `s-2vcpu-4gb`. Required. |
| `rootfs` | (provider default) | Optional root filesystem or ready template ID/name. The image must supply Bash and the selected agent runtime's dependencies. |
| `region` | (provider default) | Optional region; it must match the API endpoint's region. |
| `timeoutMs` | `300000` | Operation and default per-command timeout, in milliseconds. Validated as an integer between `1` and `86400000`. This is not a sandbox lifetime. |
| `reuseLease` | `false` | Pause the sandbox after a run and resume it for later runs instead of deleting it on release. |

The driver advertises `supportsReusableLeases` and `incrementalSessionOutput`, so reusable leases (via `reuseLease`) map to CreateOS pause/resume, and command output streams back live as it's produced.

---

## Modal (`provider: "modal"`)

Package: `@paperclipai/plugin-modal`

First-party sandbox provider that provisions [Modal](https://modal.com/) sandboxes with a configurable image, app, auth, timeouts, and network controls. Required fields are `appName`, `image`, `tokenId`, and `tokenSecret`; `tokenId` and `tokenSecret` must both be set. `sandboxTimeoutMs` defaults to `3_600_000` (1 hour) and must be a positive multiple of `1000` up to `86_400_000` (24 hours). Modal has no native pause primitive, so `reuseLease: true` keeps the sandbox billing until `sandboxTimeoutMs` or `idleTimeoutMs` elapses. See the dedicated [Modal](./modal.md) page for the full field reference and operator verification flow.

---

## Novita AI (`provider: "novita"`)

Package: `@paperclipai/plugin-novita-sandbox`

Provisions Novita Agent Sandbox instances for Paperclip agent runs. Install it like any other plugin from the [Plugins](../../administration/plugins.md) page, by package name:

```text
@paperclipai/plugin-novita-sandbox
```

The host runs `npm install` into its managed plugin directory at install time, so the provider's own dependencies (such as `novita-sandbox`) are pulled in for you.

Configure Novita from **Settings → Instance settings → Environments**. Put the Novita API key on the sandbox environment itself — Paperclip stores pasted API keys as company secrets. `NOVITA_API_KEY` remains an optional host-level fallback when an environment omits the key.

The driver's `configSchema` exposes:

| Field | Default | Purpose |
|---|---|---|
| `apiKey` | (none) | Environment-specific Novita API key — a pasted key or an existing Paperclip secret reference. Falls back to `NOVITA_API_KEY` when omitted (an API key from one source or the other is required). |
| `domain` | (SDK default) | Optional Novita API domain override. |
| `template` | (SDK default) | Novita sandbox template ID or name. Leave blank to use the SDK's default base template. |
| `requestedCwd` | `/home/user/paperclip-workspace` | Workspace directory created inside the sandbox lease. Must be an absolute path. |
| `timeoutMs` | `300000` | Sandbox lifetime and default per-command timeout, in milliseconds. Validated `>= 10000`. |
| `requestTimeoutMs` | `30000` | HTTP/RPC request timeout for Novita SDK calls, in milliseconds. Validated `>= 1000`. |
| `secure` | `true` | Use secure connections when the Novita SDK supports them. |
| `autoPause` | `false` | Enable Novita's sandbox auto-pause when the selected template supports it. |
| `reuseLease` | `false` | Pause and later resume the sandbox across Paperclip runs instead of killing it on release. |

---

## Kubernetes (`driver: "kubernetes"`)

Package: `@paperclipai/plugin-kubernetes` (alpha, currently `v0.1.0`).

This is the self-hostable sandbox provider. Instead of handing agent runs to a managed cloud service, you run each one as a workload inside your own Kubernetes cluster — one tenant namespace per company, a hardened pod per run, and a deny-all network baseline you open up explicitly. Reach for it when you need agents to execute on infrastructure you control: your own compute, your own network policy, your own isolation guarantees.

Install it like any other plugin from the [Plugins](../../administration/plugins.md) page:

```text
@paperclipai/plugin-kubernetes
```

For local development you can install from a workspace path instead:

```bash
paperclipai plugin install --local /path/to/paperclip/packages/plugins/sandbox-providers/kubernetes
```

### When To Use

- You want agent sandboxes to run as Kubernetes pods on a cluster you operate, with tenant isolation and network policy enforced by Kubernetes itself.
- You need agents on infrastructure that never leaves your environment — air-gapped, regulated, or self-hosted by policy.
- You want microVM-grade isolation per run (via Kata Containers and Firecracker).

### Backends

The plugin runs in one of two backend modes, selected with the `backend` field:

| Backend | Default | Stability | Multi-command exec | Requires |
|---|---|---|---|---|
| `sandbox-cr` | Yes | Alpha | Yes | `kubernetes-sigs/agent-sandbox` controller |
| `job` | No | Stable | No | Nothing beyond Kubernetes 1.27+ |

`sandbox-cr` (the default) creates a `Sandbox` custom resource. Its controller provisions a long-lived pod that Paperclip execs individual commands into — this is the multi-command pattern that adapter installation depends on. When the lease is released, the `Sandbox` CR is deleted and the controller tears the pod down.

`job` is the stable fallback. It creates a `batch/v1` Job whose container entrypoint runs once and exits, so there's no multi-command exec — Paperclip's adapter-install pattern will not work in job mode. Choose it only when you can't install the agent-sandbox controller, or when you must stick to strictly stable Kubernetes APIs.

### Prerequisites

For the default `sandbox-cr` backend:

1. A Kubernetes cluster running 1.27 or later.
2. The [`kubernetes-sigs/agent-sandbox`](https://github.com/kubernetes-sigs/agent-sandbox) controller installed in the cluster. It's alpha and installs the `sandboxes.agents.x-k8s.io/v1alpha1` CRD plus its controller:

   ```bash
   kubectl apply -f https://github.com/kubernetes-sigs/agent-sandbox/releases/latest/download/sandbox.yaml
   ```

3. Paperclip-server with access to the cluster — either in-cluster (`inCluster: true`) or external via a `kubeconfig`.

For the `job` backend you only need a 1.27+ cluster and cluster access from Paperclip-server; no extra controllers or CRDs.

> The `sandbox-cr` backend is built on agent-sandbox `v1alpha1`. Expect breaking changes as that CRD evolves, and keep the `job` backend in mind as the stable escape hatch.

### Configure

Create a sandbox environment under **Settings → Instance settings → Environments** with `driver: kubernetes`. Exactly one auth field is required:

- `inCluster: true` — use the in-pod ServiceAccount credentials, when Paperclip-server runs inside the same cluster.
- `kubeconfig: <YAML>` — an inline kubeconfig, stored as a company secret.
- `kubeconfigSecretRef: <secret-uuid>` — a reference to an existing Paperclip secret.

Common optional fields:

| Field | Default | Purpose |
|---|---|---|
| `backend` | `"sandbox-cr"` | `sandbox-cr` (alpha, requires the agent-sandbox controller) or `job` (stable, one-shot entrypoint). |
| `adapterType` | `"claude_local"` | One of the supported adapter types (`claude_local`, `codex_local`, `gemini_local`, `cursor_local`, `opencode_local`, `pi_local`). Determines the runtime image, env keys, and egress allow-list. |
| `namespacePrefix` | `"paperclip-"` | Prefix for the per-company tenant namespace. |
| `companySlug` | derived from companyId | Override the auto-derived company slug. |
| `imageRegistry` | (none) | Override the default registry for agent runtime images. |
| `imageAllowList` | `[]` | Glob patterns of allowed `target.imageOverride` values. Empty means no override is permitted. |
| `imagePullSecrets` | `[]` | Names of pre-created Docker image pull secrets in the tenant namespace. |
| `egressAllowFqdns` | `[]` | Additional FQDNs beyond the adapter defaults (for example `api.anthropic.com`). |
| `egressAllowCidrs` | `[]` | Additional CIDRs to allow egress to. |
| `egressMode` | `"standard"` | `standard` (NetworkPolicy + CIDRs) or `cilium` (CiliumNetworkPolicy + FQDN allow-list). |
| `runtimeClassName` | (none) | For example `kata-fc` for Firecracker-backed microVMs. The cluster must have the RuntimeClass installed. |
| `serviceAccountAnnotations` | `{}` | Annotations applied to the per-tenant ServiceAccount (for example an IRSA `eks.amazonaws.com/role-arn`). |
| `jobTtlSecondsAfterFinished` | `900` | Seconds after a Job completes before garbage collection. |
| `podActivityDeadlineSec` | `3600` | Hard ceiling on a single run's wall-clock time. |

The `adapterType` you pick drives the runtime image and egress defaults. For example, `claude_local` runs `ghcr.io/paperclipai/agent-runtime-claude:v1` and pre-allows egress to `api.anthropic.com`; `codex_local` runs `ghcr.io/paperclipai/agent-runtime-codex:v1` and allows `api.openai.com`. The full JSON Schema lives in `src/manifest.ts` in the parent repo.

### What gets created in your cluster

The provider provisions per-company resources lazily on first dispatch. Each tenant company gets its own namespace and isolation primitives:

```
Namespace          paperclip-{companySlug}   (Pod Security Standards: restricted)
ServiceAccount     paperclip-tenant-sa
Role               paperclip-tenant-role     (only get pods/log)
RoleBinding        paperclip-tenant-rb
ResourceQuota      paperclip-quota
LimitRange         paperclip-limits
NetworkPolicy      paperclip-deny-all        (deny ingress + egress baseline)
NetworkPolicy      paperclip-egress-allow    (DNS + paperclip-server callback + your CIDRs)
                   OR CiliumNetworkPolicy paperclip-egress-fqdn when egressMode=cilium
```

Each run then gets its own short-lived resources, named `pc-{ulid}`, that cascade-delete when the lease is released (a `Sandbox` CR + pod + `pc-{ulid}-env` secret under `sandbox-cr`, or a `batch/v1` Job + pod + secret under `job`).

### Task-scoped egress grants

The `egressAllowFqdns` and `egressAllowCidrs` you set in the `Configure` table apply to every run in the environment, which quietly pushes you toward making them wide enough for your most demanding task. Task-scoped grants let you avoid that trade. Keep the environment's allow-list as tight as you like, then open the extra destinations one individual task needs, for the length of that task's run only.

You set the grant on the task itself, inside its `executionWorkspaceSettings` (one of the execution fields described on the [Issues](../api/issues.md) API page):

```json
{
  "executionWorkspaceSettings": {
    "networkEgress": {
      "allowFqdns": ["registry.npmjs.org", "files.pythonhosted.org"],
      "allowCidrs": ["203.0.113.0/24"]
    }
  }
}
```

Both lists are optional. Paperclip trims each entry, drops blanks and duplicates, and lowercases the FQDNs; CIDRs are kept exactly as you wrote them. If both lists come out empty, nothing extra is created and the run simply uses the namespace's normal egress allow-list.

When there is something to grant, the provider creates one more policy alongside the run's other resources, named after the run's workload as `pc-{ulid}-egress`. (If a workload name would push that past Kubernetes' 253-character name limit, the middle is shortened to fit.) Two details make it safe to hand out per task:

- It selects only the pod carrying that run's `paperclip.io/run-id` label, so the extra destinations never become reachable from other agent pods sharing the tenant namespace.
- It carries an owner reference to the run's `Sandbox` CR or `Job`, so it's cleaned up along with the run.

The per-run policy carries only the granted destinations. DNS and the callback to paperclip-server keep coming from the namespace-level policy, so a grant adds to the baseline rather than replacing it. The grant is read once, when the sandbox is claimed for the run — editing the task afterwards won't rewrite a policy that's already live. And if the policy can't be created, Paperclip releases the workload it just claimed and lease acquisition fails, so a run never starts with a grant that didn't actually get applied.

#### What each egress mode really enforces

This is where the `egressMode` you picked matters, because the two modes are not equivalent and the difference is worth understanding before you rely on one.

With `egressMode: "cilium"`, the grant becomes a `CiliumNetworkPolicy`. Your `allowFqdns` are enforced as names: each one becomes an exact-name `toFQDNs` match, allowed on TCP 443. Your `allowCidrs` become a `toCIDRSet` entry with no port restriction.

With `egressMode: "standard"` (the default), the grant becomes a plain `networking.k8s.io/v1` NetworkPolicy — and a Kubernetes NetworkPolicy has no way to express a hostname at all. It can only match IP blocks. So:

- `allowCidrs` behave exactly as you'd expect: one `ipBlock` rule per CIDR, with no port restriction.
- `allowFqdns` are **not** enforced. If you grant FQDNs and leave `allowCidrs` empty, the policy falls back to allowing all public IPv4 on TCP 80 and 443 so the hosts you named are at least reachable, with `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`, and `224.0.0.0/4` carved out. Cluster internals, loopback, and the link-local metadata endpoint stay blocked — but every *other* public host on 80/443 becomes reachable too, not just the ones you listed.
- If you grant FQDNs **and** CIDRs together in standard mode, that fallback does not fire. Only your CIDRs are allowed, and the FQDNs you named are reachable only if they happen to resolve inside those CIDRs.

The short version: under `standard`, treat `allowFqdns` as a statement of intent that buys the run public HTTP/HTTPS, and treat `allowCidrs` as the part that's genuinely enforced. If you need a grant to mean "this hostname and nothing else", run Cilium and set `egressMode: "cilium"`.

#### When a request gets blocked

Two things make a denied request diagnosable from inside the run instead of leaving the agent guessing.

First, every sandbox is handed the effective grant through its environment:

| Variable | Value |
|---|---|
| `PAPERCLIP_NETWORK_EGRESS_POLICY` | `kubernetes-default-deny` |
| `PAPERCLIP_NETWORK_EGRESS_GRANT_PATH` | `executionWorkspaceSettings.networkEgress` |
| `PAPERCLIP_NETWORK_EGRESS_ALLOW_FQDNS` | The granted FQDNs, comma-separated (empty when there are none) |
| `PAPERCLIP_NETWORK_EGRESS_ALLOW_CIDRS` | The granted CIDRs, comma-separated (empty when there are none) |

Second, when a command's stderr looks like a blocked network call — `could not resolve host`, `network is unreachable`, `connection timed out`, `failed to connect`, or `temporary failure in name resolution` — Paperclip appends a note to it saying the network policy denied or couldn't route the request, listing what the task currently has granted (or saying that nothing is granted), and pointing at `executionWorkspaceSettings.networkEgress` as the place to request access. That's usually enough for an agent to tell a flaky endpoint apart from a destination nobody opened for it.

### Workspace file sync

Every agent run moves files both ways: Paperclip pushes the workspace and the run's asset files into the sandbox before the agent starts, then pulls changed files and outputs back to the host afterwards. On the default `sandbox-cr` backend the provider now does that transfer itself, natively over the pod exec channel, and there's nothing for you to switch on.

The provider implements the two file-sync lifecycle hooks, `onEnvironmentSyncIn` (host → pod) and `onEnvironmentSyncOut` (pod → host). Defining them makes the plugin worker advertise the `environmentSyncIn` and `environmentSyncOut` verbs, and Paperclip then routes each sync operation through **one** pod exec that streams a tar archive — instead of the generic base64 fallback, which pays a fresh exec (a fresh WebSocket to the API server) per chunk. Inbound, the host builds a tarball on disk and streams its raw bytes into the pod's stdin; outbound, the pod tars straight to stdout and the host streams that into a file. Nothing buffers the whole payload, so the fallback's 100 MB in-memory ceiling no longer applies — but the Paperclip host does need ephemeral disk for the archive, which it stages in a `paperclip-k8s-sync-*` directory under the system temp dir.

Two limits worth knowing about, because the sandbox is untrusted and both fail closed rather than letting a hostile pod exhaust the host:

- An outbound transfer aborts the moment the pod has streamed more than 8 GiB to host disk.
- The pod's stderr for a sync exec is capped at 1 MiB.

Neither is exposed as an environment config field, and there are no new fields in the `Configure` table for this — the one setting that does affect sync is the existing `podActivityDeadlineSec`, which each sync exec inherits (in milliseconds) as its timeout. If you tightened that deadline, remember that large transfers now draw on the same budget as the run itself.

Sync needs a workspace remote dir on the lease (`remoteCwd`, `/workspace` unless you set a `remotePath`), and that directory is the confinement root: every sandbox-side path must resolve inside it. Paperclip checks each path on the host first, then re-checks it in the pod through `realpath` and a `/proc/self/fd` pin so a symlink swapped in mid-transfer can't redirect a write outside the root. Outbound archives are sandbox-authored, so the host inspects every tar member (and every symlink and hardlink target) and refuses the archive before extracting if any of them would land outside the extraction directory.

The `job` backend has no exec path at all, so it can't do native sync. Those leases are marked `nativeFileSyncUnsupported`, and Paperclip's per-lease capability gate keeps them on the byte-identical base64 fallback — you don't lose file transfer by choosing `job`, it's just slower.

#### When a transfer fails

Failures are loud. A non-zero exit from the in-pod script fails the whole transfer with the captured stderr attached, so you never get a silent partial success:

- **Single files land atomically.** Each file is staged in a `0700` directory directly under the workspace root, gets its requested mode applied *before* the rename, then is moved onto its target with `mv -f`. An interrupted transfer can't leave a truncated file behind, and a secret file is never briefly world-readable.
- **Directory mappings extract in place** and are not atomic, matching what the base64 fallback's tar did.
- **Scratch is always swept.** Staging directories (named with the reserved `.paperclip-upload` prefix) are removed by a shell `trap` on any exit, including a failed one.
- **A confinement violation rejects before any byte moves,** as does a source file that gets replaced between validation and copy.

One image prerequisite comes with this: the in-pod scripts need a path canonicalizer, either `realpath` or `readlink -f`. If your image has neither, sync fails closed rather than proceeding with the host check as its only defense. They also use `sh`, `tar`, `head`, `mkdir`, `chmod`, `mv`, `cp`, `dirname`, and `dd`, and read `/proc/self/fd`. The scripts are plain POSIX `sh` and deliberately avoid GNU-only flags, so BusyBox-based images are fine — but an image with no shell or no `tar` can't be a sync target. The first-party `ghcr.io/paperclipai/agent-runtime-*` images build on `ubuntu:22.04` and already carry all of this, so they need no changes.

### Security baseline

Every agent pod runs non-root (`runAsUser: 1000`, `runAsNonRoot: true`), drops all Linux capabilities with `allowPrivilegeEscalation: false`, uses `readOnlyRootFilesystem: true` with explicit `emptyDir` mounts for the writable paths it needs, and applies `seccompProfile: RuntimeDefault`. Each tenant namespace enforces `pod-security.kubernetes.io/enforce: restricted` and starts from a deny-all NetworkPolicy, so the only egress that works is what the adapter defaults and your `egressAllowFqdns` / `egressAllowCidrs` open up — plus whatever an individual task adds through a [task-scoped egress grant](#task-scoped-egress-grants) for the length of its own run.

For stronger isolation, install [Kata Containers](https://github.com/kata-containers/kata-containers) with the Firecracker hypervisor and set `runtimeClassName: kata-fc`. Each agent pod then runs inside a Firecracker microVM. This requires nodes capable of nested virtualization.

---

## Fake Sandbox (`provider: "fake-plugin"`)

Package: `@paperclipai/plugin-fake-sandbox`.

A first-party deterministic sandbox provider that runs commands in an isolated local temp directory while exercising the full sandbox-provider plugin lifecycle. It's intended for development, integration testing, and reproducing plugin-runtime issues without an external sandbox service.

The plugin is private to the monorepo (`"private": true` in its `package.json`), so it isn't published to npm — you build and install it locally as a workspace plugin. The `configSchema` exposes `image` (a deterministic fake label, default `fake:latest`), `timeoutMs` (default `300000`), and `reuseLease`. Pick this provider when you want predictable sandbox behavior in tests, or when you're debugging the provider-plugin contract itself.

---

## Related

- [Plugins](../../administration/plugins.md) — install and manage plugins from the Plugin Manager.
- [Creating An Adapter](./creating-an-adapter.md) — author your own adapter when none of the built-ins fit.
