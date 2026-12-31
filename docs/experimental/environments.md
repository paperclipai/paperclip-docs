---
paperclip_version: v2026.1207.0
seo_title: Environments: Remote Execution Targets
seo_description: Run agents somewhere other than the Paperclip host. Define named targets over SSH or a provider sandbox, and assign them per instance or per agent.
---

# Environments

By default, agent runs execute on the Paperclip host itself. **Environments** let you define named, reusable execution targets — a remote machine over SSH, or a sandbox from a provider plugin — and assign them per instance or per agent. Each environment carries its own configuration and, for sandbox environments, supports connection probing and reusable custom images.

![The Environments settings with Local chosen as the default, an SSH environment named build-01 with Test connection and Edit buttons, and the Local environment managed by Paperclip](../user-guides/screenshots/light/experimental/environments.png)

## Why it exists

One machine doesn't fit every agent. Some work needs isolation from the host, some needs a beefier box, some needs a prepared toolchain that takes minutes to install. Environments give you a catalog of execution targets to route runs onto — including sandbox images you've prepared once and reuse on every run — instead of every agent sharing the host's setup.

## Where to find it

Environments are no longer experimental, so there's no toggle to turn on. Open **Settings → Environments** to manage them.

> **Upgrading from an older release?** The **Enable Environments** card is gone from **Settings → Experimental**. `enableEnvironments` remains as a compatibility key, and stored or managed values are ignored.

## Set up your first environment

1. Open **Settings → Environments**.
2. Click the **+** button (its tooltip reads **Add environment**) and pick a driver:
   - **Local** — runs on the Paperclip host (the default behavior, as an explicit choice).
   - **SSH** — a remote machine: host, user, key, and remote path.
   - **Sandbox** — a sandbox provider installed as a plugin (see [Sandbox Providers](../reference/adapters/sandbox-providers.md)); each provider brings its own config fields.
3. Use **Test** to probe the connection before saving.
4. Optionally mark one environment as the instance **Default** — agents inherit it unless overridden.

Then route work onto it:

- **Per agent** — the agent configuration form gains an **Environment override** picker (*"Default: …"* plus each environment as `name · driver`).

Projects don't pick an environment. What a project does keep is its storage: when you create one, its working files go wherever your primary agent's environment (or, without an override, the instance default environment) keeps them, unless the instance runs everything in Kubernetes, or allows only managed sandboxes and that environment is the local one. If your environments can't all share the same project storage, the **Create project** dialog lets you pick under **Available in**, and the project's configuration later shows which environments can use it. See [Project storage](../guides/projects-workflow/projects.md#project-storage).

### Run on a machine over SSH

An SSH environment runs tasks on a computer you already own. Paperclip doesn't create or replace that machine; it connects to it and uses the harness and workspace you've set up there.

**Reach a machine on your tailnet.** Once an instance administrator has connected a tailnet with the [Tailscale connector](../connectors/tailscale.md), the SSH form gains a **Network** field for instance administrators: **Direct connection** or **Tailscale**. Pick **Tailscale**, choose a **Machine**, and use **Prepare machine pairing** to get a command that installs a fresh key, then run it on the machine. **Host** then fills in by itself, and the machine has to be online when you save. Until a tailnet is connected, the form shows a **Connect Tailscale Network** link in place of the field. **Test** in the form stays off for a Tailscale environment; save it, then test it from the list, where it shows as `ssh via Tailscale`.

**Which AI account the agent uses.** A new SSH environment runs each agent with the AI account you select for that agent in Paperclip, the same way sandbox runs do. That account's subscription or API key is used, and its credentials stay in private directories on the machine. The remote user's own provider login isn't touched. If the agent has no AI account selected, its **Test** and its tasks stop with *"Select an AI account for this agent or enable authentication configured on the remote machine in the SSH environment's advanced settings."*

To use the login that's already on the machine instead, open **Advanced** in the SSH form and turn on **Use authentication configured on the remote machine**. SSH environments created before this setting existed show it turned on, and upgrading doesn't change their saved configuration. The setting works the same for direct and Tailscale connections.

**Task files that outlive the server.** When your instance can keep [remote task workspaces](../reference/deploy/storage.md#remote-task-workspaces) (an external PostgreSQL database, S3 storage, and a stable encryption key), a new task on an SSH machine can keep its files there too. This works for Claude Code, Codex, Cursor, Gemini, Grok, Kimi, OpenCode, Pi, and Paperclip Runner agents. Each task gets its own private folder inside `.paperclip-workspaces`, below the environment's remote path, and the agent works directly in it. Paperclip records that folder and saves copies of it, so a restarted or replaced server reconnects to the same files. This is also how these agents run on a server with no persistent disk of its own. A few things to know:

- **The machine needs Node.js and Git** on the SSH login `PATH`, as well as the agent's harness. Paperclip uses them to prepare the folder and check saved copies.
- **ACP runs there too.** With an AI account selected for the agent in Paperclip, and **Use authentication configured on the remote machine** off, Claude Code, Codex, Gemini, and Kimi can keep their default ACP engine and run straight in the task folder. The ACP server command, such as `claude-agent-acp`, has to be on the login `PATH`. The CLI engines work in the same folder.
- **Existing workspaces stay where they are.** A workspace that already lives on the Paperclip server isn't moved to the SSH machine.
- **The machine is yours.** If a run ends uncertainly or a save fails, the files on the machine are kept and no other run may overwrite them. Paperclip never stops or deletes the SSH computer.

> **Tip:** A passing SSH test proves Paperclip can reach the machine, not that the harness can sign in to its provider. Test the agent too.

### Custom sandbox images

For sandbox environments, editing the environment exposes a **Custom image** panel: start a throwaway setup sandbox, open a terminal in the browser, install and log in to whatever the agent needs, then capture the machine as a reusable image future runs boot from. The full walkthrough lives in the [Custom sandbox images guide](../guides/projects-workflow/custom-sandbox-images.md).

### Delete an environment

Open the environment and click the trash icon (its tooltip reads **Delete environment**). Before you confirm, the dialog checks what still depends on it. Two things block the delete outright, and the confirm button stays off until you've dealt with them:

- You can't delete the managed local environment. You also can't delete the current instance default, so set a new default first.
- While a sandbox cleanup is pending, wait for the cleanup sweep to finish, then retry.

Once neither applies, the dialog walks you through the rest:

- If agents use the environment as their default, choose where they move under **Reassign agents to** (**Reassign agent to** for a single agent).
- If the environment still keeps sandboxes after their runs end, the dialog lists the workspaces holding them under **Sandbox leases held by**, and the confirm button becomes **Destroy 1 sandbox and delete** (or the number of sandboxes). Those workspaces stay open and provision a fresh sandbox on their next run.

One kind of kept sandbox deserves a second look: a stopped sandbox kept as a failed run's workspace copy, for file recovery. The dialog calls these out as *"a failed run's workspace copy kept for file recovery; destroying it loses the files only it holds."* Confirming the delete lifts that recovery protection and destroys those sandboxes along with the others, so recover any files you need first.

## When it's off

UI-only gate: the Environments page content and the agent override picker are hidden, but existing environments, the default-environment assignment, and captured images are all kept. Flip it back on and everything is where you left it.

## Caveats

- Sandbox environments require a provider plugin that supports run execution; custom-image capture additionally requires the provider to advertise interactive setup and template capture.
- Some provider plugins run Paperclip's Runner inside their own environment instead of giving Paperclip a shell. For those, the **Test** button on an agent's configuration starts a short-lived private session, verifies that Runner starts and answers, and passes only once that session is cleaned up — so you can confirm the setup before real tasks reach it.
- Those Runner-running plugin environments only run agents through [Paperclip Runner](../reference/adapters/paperclip-runner.md). Pick one for a Codex, Claude Code, OpenCode, or Pi agent and the agent uses Paperclip Runner, since those environments don't offer the Legacy runner. Move a Legacy agent onto one in the agent form and it switches to Paperclip Runner on its own.
- Those environments also need an AI connection chosen for the agent, in an isolated Runner home, because the account signed in on the provider's machine isn't used. Without one, the agent's **Test** and its tasks stop with a message naming the fix, before anything is started on the provider, though tasks still run for an agent on Paperclip Cloud's starter-trial inference. An ACP Cursor, Kimi Code, or Pi agent can run there without one when its credential comes from its own or the environment's environment variables instead: `CURSOR_API_KEY`, `CURSOR_AUTH_TOKEN`, or both for Cursor, `KIMI_API_KEY` for Kimi Code, or for Pi exactly one provider key such as `OPENROUTER_API_KEY` (optionally with `PAPERCLIP_PI_PROVIDERS`) or `PAPERCLIP_PI_PROVIDERS` alone, and no other AI credential variable.
- A plugin environment can reserve some environment variables because it sets them on its own tasks. If you add one of those to that environment's own environment variables, the save is refused with `protected_environment_variable` and a message naming the variable and the environment: remove it, or choose another environment. An agent whose environment is that one gets the same refusal for its own `env`. Agents on another environment, projects, and routines still save the variable, with a configuration warning that names the environment.
- On a hosted instance, environments badged **Managed by Paperclip** come from the fleet that runs the instance. You can't edit or delete them; the managed sandbox's environment variables are the one exception. See [Plugin environments](../reference/deploy/environment-variables.md#plugin-environments).
- Environment management is restricted to board operators regardless of the flag.

## Where to go next

- [Custom sandbox images](../guides/projects-workflow/custom-sandbox-images.md) — the full image build/capture/manage walkthrough.
- [Sandbox Providers](../reference/adapters/sandbox-providers.md) — the provider plugins environments build on.
- [Isolated Workspaces](isolated-workspaces.md) — the companion flag for per-run checkouts.
- [Experimental features overview](overview.md)
