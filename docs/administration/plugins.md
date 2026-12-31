---
paperclip_version: v2026.1221.0
seo_title: Plugins: Extending Paperclip
seo_description: Add dashboard widgets, file browsers, and custom tooling. Covers the Plugin Manager, installing, self-installing plugins, enabling, and handling upgrades.
---

# Plugins

Some things Paperclip does out of the box — run agents, manage tasks, call adapters. Plenty of other things it does not, because they're too specific to your setup: a Hello World widget on the dashboard, a file browser for your project workspaces, a smoke-test runner for a third-party service you happen to use. Plugins are how you add those.

A plugin is a self-contained package that installs into Paperclip, runs its own background worker, and can contribute its own pages, widgets, and settings into the Paperclip UI. Unlike an [agent adapter](../guides/org/agent-adapters.md) — which teaches Paperclip how to talk to a new AI model — and unlike a [skill](../guides/org/skills.md) — which is a reusable instruction document an agent loads into its prompt — a plugin is a piece of software that extends Paperclip itself. It has its own code, its own process, and its own surface in the UI.

> Plugins are in alpha. The runtime and APIs are still shifting, so expect breaking changes for now and pin versions where you can.

---

## The Plugin Manager

The Plugin Manager lives under **Settings → System plugins**. It's the single place where you install, enable, disable, configure, and uninstall plugins.

![The Installed system plugins section, with LLM Wiki and File Browser (Example) both ready, each with its package and version, power and delete buttons, and a Configure button](../user-guides/screenshots/light/plugins/list.png)

The page has two sections:

- **Available system plugins** — the plugins bundled with your Paperclip checkout, discovered automatically from the packages on disk. This includes the reference example plugins *and* first-party plugins like the LLM Wiki when they're part of your checkout. The section carries a **Bundled** badge, each plugin is labelled **Example** or **First-party**, and ones that aren't production-ready yet carry an **Experimental** badge. Useful for seeing what plugins can do and for smoke-testing the plugin runtime on a fresh instance.
- **Installed system plugins** — everything you've installed on this Paperclip instance. Each row shows the plugin name, its package and version, a short description, a status badge, and quick actions.

### Status badges

Every installed plugin has a status that tells you what the runtime is doing with it.

| Status | What it means in practice |
|---|---|
| **ready** | The plugin is installed, enabled, and its worker is running. This is the steady state you want. |
| **disabled** | You (or another operator) turned the plugin off. Its worker is stopped, scheduled jobs don't fire, and any UI contributions are hidden. Config and data are preserved. |
| **error** | Something went wrong — the worker crashed on startup, a health check failed, or an upgrade broke. The plugin row shows a short error summary and a **View full error** button for the full stack trace. |
| **upgrade_pending** | A new version of the plugin has been staged, and it asks for capabilities the installed version didn't have. Paperclip is holding it offline until you approve the new permissions. |
| **installed** | A transient state right after install, before the first successful load. You usually won't see it for long — the plugin moves to `ready` (or `error`) within a second or two. |
| **uninstalled** | The plugin has been removed. It won't appear in the list anymore unless you reinstall it. |

If the badge is green it's running. If it's grey it's intentionally off. If it's red or amber, read the message — the UI is telling you something needs your attention.

### Reading an error row

When a plugin is in `error`, the row expands to show a short error summary — the first non-empty line of the stored error message — and a **View full error** button. Clicking it opens a dialog with the complete stack trace or failure output, wrapped and scrollable.

The summary is usually enough to know what to do:

- **"Cannot find module ..."** or **"Failed to load manifest"** — the package is malformed or its build output is missing. Reinstall it, or rebuild it if you're developing locally.
- **"Worker exited with code 1"** — the worker crashed on startup. The full error has the stack trace. Most common causes: missing configuration (go fill in the settings form), a secret that hasn't been provided, or an external service the plugin depends on being unreachable.
- **"Health check failed: ..."** — the worker started but a health check didn't pass. The message names which check failed; fix the underlying issue, then click the power button to re-enable the plugin.
- **"Activation timed out after 4 retries: ..."** — the worker didn't answer in time while the plugin was starting. Paperclip already tried again after 5, 15, 45, and 120 seconds, and the plugin stays `ready` during those retries. When a run needs a sandbox provider from this plugin, Paperclip tries to start it again, at most once a minute. Any other startup failure reads **"Activation failed: ..."** and goes straight to `error`.

An errored plugin stays installed — you don't need to uninstall and reinstall to try again. Once you've addressed the cause, clicking **Enable** puts it through the `error → ready` transition and Paperclip tries to start the worker again.

---

## Installing a plugin

![The Install system plugin dialog, with the npm Package Name field and the Cancel and Install buttons](../user-guides/screenshots/light/plugins/install.png)

There are two ways to install a plugin yourself. (A small set of sandbox provider plugins also arrives on its own at startup — see *Plugins that install themselves* below.)

**From the Available system plugins list.** Bundled plugins ship inside the Paperclip repository. On the Plugin Manager page, scroll to the **Available system plugins** section and click **Install** next to the one you want. Paperclip installs it straight from the local checkout — no registry round trip.

Paperclip builds this list by scanning the plugin packages in your checkout, so what you see depends on what's bundled. Two kinds of plugin show up here:

- **Reference examples** — small, self-contained plugins that exist to demonstrate the runtime.
- **First-party plugins** — real plugins like the [LLM Wiki](../reference/plugins/llm-wiki.md) when they're vendored into your checkout. These are also published to npm, so on instances that don't bundle them you'd install by full package name instead; see *By npm package name* below.

First-party plugins that are still maturing carry an **Experimental** badge in this list — they work, but their behaviour or configuration may change between releases, so pin versions where you can.

The reference examples that ship today:

- **plugin-hello-world-example** — adds a Hello World widget to the dashboard. The minimum-viable plugin, useful as a reference.
- **plugin-file-browser-example** — adds a Files link to project sidebars and a file-browser tab to the project detail page, scoped to the project's workspace.
- **plugin-kitchen-sink-example** — demonstrates the full plugin surface in one package: pages, widgets, settings forms, scheduled jobs, webhooks. Good for exploring what a plugin can do.
- **plugin-authoring-smoke-example** — a thin smoke test for the plugin authoring workflow. Useful if you're working on a plugin of your own and want to confirm the runtime picks it up.
- **plugin-orchestration-smoke-example** — a smoke plugin that exercises Paperclip's orchestration-grade plugin APIs (scheduled jobs, webhooks, plugin-driven agent interactions). Useful as a reference when you're building a plugin that needs to coordinate work over time, not just render a widget.

**By npm package name.** Click the **Install system plugin** button at the top right of the Plugin Manager. Paperclip asks for an npm package name (for example, `@paperclipai/plugin-example`). Submit it and Paperclip fetches, installs, and loads the package. Success or failure appears as a toast, and the plugin shows up in the installed list with its current status.

In both cases the install flow does the same underlying work: download the package, validate its manifest, persist the plugin record, then attempt to move it through `installed → ready` by starting its worker. If anything in that chain fails, the plugin is parked in `error` with the failure message attached — it stays installed so you can inspect what happened instead of silently disappearing.

---

## Plugins that install themselves

A few plugins never wait for you to click **Install**. Sandbox provider plugins — the ones that let an agent run on external compute instead of on the machine hosting Paperclip — need to be present before the first agent run, so Paperclip provisions them while the server is starting up. If you open the Plugin Manager on a fresh instance and find a provider already sitting in **Installed system plugins** that you didn't put there, this is why.

This used to be a Kubernetes-only shortcut. It's now a general path with a fixed list of plugins it's allowed to provision:

| Key | Plugin it installs |
|---|---|
| `boxd` | `paperclip.boxd-sandbox-provider` |
| `cloudflare` | `paperclip.cloudflare-sandbox-provider` |
| `createos` | `paperclip.createos-sandbox-provider` |
| `daytona` | `paperclip.daytona-sandbox-provider` |
| `e2b` | `paperclip.e2b-sandbox-provider` |
| `exe-dev` | `paperclip.exe-dev-sandbox-provider` |
| `kubernetes` | `paperclip.kubernetes-sandbox-provider` |
| `modal` | `paperclip.modal-sandbox-provider` |
| `novita` | `paperclip.novita-sandbox-provider` |

The table is the whole built-in allowlist. The only other way a plugin can arrive through auto-provisioning is if the release image itself ships it in a distribution catalog (see [Plugins shipped inside a custom image](#plugins-shipped-inside-a-custom-image) below). Everything else — reference examples, first-party plugins, third-party packages — still gets installed by you, the ordinary way.

The Azure Foundry sandbox provider is no longer on the list. On a cloud-managed instance, a provisioning list that still names `azure-foundry` doesn't stop the server: Paperclip installs the image's `byoc` distribution plugin in its place when the image ships one, and skips the key otherwise. Any other key that isn't in the table or the image's catalog still makes the server refuse to start.

Once provisioned, these behave like any other installed plugin: same status badges, same detail page, same Configuration tab. You still choose whether and how to use one, by configuring a sandbox environment under **Settings → Environments**. See [Sandbox Providers](../reference/adapters/sandbox-providers.md) for each provider's fields.

### When it runs, and what you might not see

Provisioning happens once per boot, before Paperclip activates the plugins that are already marked ready — so by the time the instance is serving requests, a newly provisioned provider is installed, `ready`, and running its worker.

Two quiet outcomes are worth knowing about:

- **The bundle isn't on disk.** Paperclip looks for the plugin's built bundle (a `dist/manifest.js` inside the bundle folder) and skips the entry without complaint when it isn't there. A local development checkout, or an image built without a particular provider, both land here. Nothing is broken — the plugin simply doesn't appear.
- **The install or load failed.** The failure is logged and boot carries on. Paperclip will never crash-loop over a plugin it couldn't provision; the cost is that this one provider is unavailable until you sort it out. So if a provider you expected is missing from the list, the server log is where the reason is.

### What it won't undo

Auto-provisioning is deliberately careful about decisions you've already made:

- **Already installed?** Skipped. Any state other than uninstalled counts — including `disabled`. Turning a provisioned provider off and restarting the server does not quietly turn it back on.
- **Uninstalled it on purpose?** On a self-hosted instance that sticks: restarts won't bring it back, so uninstalling is a real decision rather than a temporary one. On a cloud-managed instance the fleet owns provisioning, so an uninstalled bundled plugin comes back on the next boot — disable it instead if you want it out of the way for good.
- **Dropping a key doesn't uninstall.** Removing a key from an instance's provisioning list stops future installs; it doesn't remove a plugin that's already there. On a self-hosted instance, an instance admin removes it by uninstalling it. On a cloud-managed instance, the fleet can name the plugin to remove instead: see [Removing a bundled plugin from a managed instance](#removing-a-bundled-plugin-from-a-managed-instance).

### If you self-host

A self-hosted instance auto-provisions exactly one key: `kubernetes`. Every other provider in the table is yours to install when you actually want it, either from **Available system plugins** or by npm package name. That's unchanged from how Paperclip behaved before this path was generalised.

Two environment variables let you point provisioning somewhere else on disk, which is mostly useful for development images and tests:

- `PAPERCLIP_BUNDLED_PLUGIN_ROOT` — relocates the bundled plugin catalog root. It defaults to `/app/packages/plugins`, the location inside the release image.
- `PAPERCLIP_KUBERNETES_PLUGIN_PATH` — points the `kubernetes` entry at a specific bundle path wherever it lives. This one predates the catalog and is kept for compatibility.

On a cloud-managed instance the list comes from the fleet instead, as part of the managed configuration document the harness hands the instance ([Cloud-managed instances](../reference/deploy/environment-variables.md#cloud-managed-instances) has the details). That list is checked strictly: a key that isn't in the table above or in the image's distribution catalog, or a bundle path that resolves outside the catalog root, makes the instance refuse to start rather than load something unexpected into the host. Failing loudly at boot is the point.

### Plugins shipped inside a custom image

If you build your own Paperclip image — for a managed fleet or an in-house distribution — you can ship extra, prebuilt plugins inside it without adding them to Paperclip's built-in table. Put each plugin's built package in its own folder under a `distribution` directory in the bundled plugin catalog root, and list them in `distribution/catalog.json`. Each entry names the plugin's `key`, its `pluginKey`, the exact `version`, the `directory` it lives in, and a `digest` (`sha256:` followed by a hash of the folder's files).

Paperclip checks the catalog before it runs any plugin code. The folder's contents must match the digest, the package's version and plugin ID must match the entry, its entrypoints must already be built, and nothing in it may be a symlink. An entry can't reuse the key or plugin ID of a built-in plugin. If any of that fails, Paperclip won't load the plugin — and for a bad catalog, digest, version, or entrypoint the server refuses to start rather than load something it can't vouch for. Once an entry passes, its `key` can go in the instance's auto-install list like any built-in key.

Upgrading the image upgrades these plugins in place on the next boot. If the new version asks for capabilities the installed one didn't have, Paperclip approves them with the upgrade, so the plugin moves to the new version instead of landing in `upgrade_pending`. Disabled plugins stay disabled.

On a cloud-managed instance, a plugin from this catalog on the auto-install list that's already in `upgrade_pending` can recover on its own when the instance's `PAPERCLIP_HIDDEN_SETTINGS` hides `instance.plugins`. At boot, once its shipped manifest checks out, Paperclip moves it back to `ready`. If the activity log shows a user or the system disabling that plugin at any point, it stays in `upgrade_pending` instead.

On a managed instance, the fleet's document can also give any plugin on its auto-install list, whether it's one of these or a built-in key from the table above, named process variables and let it serve specific companies without saved configuration. See [Plugin variables and company access](../reference/deploy/environment-variables.md#plugin-variables-and-company-access) for the keys and the variable names the server refuses. It can provision an environment served by an auto-installed plugin too, and make it the instance default when no default is set yet. See [Plugin environments](../reference/deploy/environment-variables.md#plugin-environments).

### Removing a bundled plugin from a managed instance

To take a bundled plugin off a managed instance, list its catalog key under `plugins.uninstall` in the managed configuration document:

```json
"plugins": { "autoInstall": ["kubernetes"], "uninstall": ["daytona"] }
```

The keys are the same catalog keys `plugins.autoInstall` uses, from the table above or the image's distribution catalog. A key can't be in both lists. A key listed twice, an entry that isn't a non-empty string without surrounding whitespace, or a `plugins.uninstall` that isn't an array makes the instance refuse to start. A key that isn't in either catalog is logged and skipped.

On each boot, before bundled plugins are provisioned, Paperclip uninstalls each listed plugin that is installed. Moving the key back to `plugins.autoInstall` installs it again on the next boot.

After plugins load, Paperclip archives the active environments an uninstalled plugin served: plugin environments that use it, and sandbox environments for its sandbox providers unless another installed plugin still provides them. Agents then move off those environments:

- An agent whose own default environment was archived goes back to following the instance default.
- If the instance default was archived, agents that follow it move to the plugin environment the document marks `instanceDefault`, and the instance default switches to that environment once all of them have moved. If the instance default was archived and there's no such environment, no agent is moved.

Each move appears in the activity log as `agent.environment_moved`.

---

## Enabling and disabling

Each installed plugin has a power button in the actions column. The button toggles between two lifecycle transitions:

- **Disable** (when the plugin is `ready`) — Paperclip stops the worker, cancels any in-flight scheduled jobs the plugin owns, and hides the plugin's UI contributions. Your configuration and any data the plugin has stored are preserved.
- **Enable** (when the plugin is `disabled`, `error`, or `upgrade_pending`) — Paperclip starts the worker again and, if startup succeeds, moves the plugin back to `ready`.

Disabling is the right move when a plugin is misbehaving, when you want to pause its scheduled jobs temporarily, or when you're about to change some external dependency and you'd rather the plugin not fire in the meantime. It's a safe, reversible operation — think of it as a "sleep" rather than a "remove".

### Uninstalling

The trash icon next to the power button removes a plugin. Paperclip asks you to confirm, because the action is not reversible from the UI: the plugin package is removed from disk, the installation artifacts are cleaned up, and the plugin is marked uninstalled. To get the plugin back, you'd reinstall it fresh.

Uninstalling stops the worker first, the same way disable does, so in-flight work is drained cleanly before the package is removed.

### What "disabled" actually stops

Worth being explicit about, because it's the difference between "I'm pausing this for an hour" and "I need to start over":

- **Stopped:** the worker process, scheduled job runs, webhook delivery processing, UI contributions (pages, widgets, settings slots), and any health-check polling.
- **Preserved:** the plugin record itself, saved configuration (including secrets), historical job-run and webhook-delivery records, and log entries. When you re-enable the plugin everything resumes where it left off, on the same config.

This matters for plugins that integrate with billed services. Disabling stops the polling and the scheduled work — so you stop paying the API bill — without forcing you to re-enter credentials the next time you turn it back on.

### Plugins your agents depend on

Some plugins are a required part of an agent's setup — they prepare something the agent can't work without (a sandbox, say) and clean it up when the agent is terminated. Paperclip remembers which of these plugins each agent needs from the moment the agent is first set up.

A plugin whose non-sandbox environment has to prepare something for each agent is only required for agents on that environment: the agent's default environment, or the instance default if it has none. Any other plugin that takes part in agent setup, such as a sandbox provider that does, is required for every agent. If an agent later moves onto one, the plugin is added the next time the agent is prepared or resumed. You don't need to pause a `ready` agent yourself: saving the new environment pauses it automatically, then resumes it with the plugin added so the plugin can prepare it, and checks the saved setup before it picks up work again. Permission to change the agent's configuration is enough for this; you don't need separate permission to pause it. If a manual pause, budget stop or company pause is added before the automatic resume, the agent stays paused until that hold is lifted. An agent that moves away keeps the plugin until it's terminated. Saving an environment or the instance default isn't handled automatically: if it would give the plugin to `ready` or `verifying` agents that haven't been prepared, the save fails with *"Agents that use this environment need setup first. Pause those agents, save this change, and then resume them."*

If you disable or uninstall one of those plugins, the agents that rely on it can't finish setting up, pausing, resuming, or being cleaned up. Their page shows a failed step with the message *"A required plugin is unavailable. Check the plugin's status in Settings. Paperclip will retry automatically."* Re-enable the plugin and the step completes on its own (or click **Retry now** on the agent's page). See [Setup checks before a new agent starts work](../guides/org/agents.md#setup-checks-before-a-new-agent-starts-work).

An environment plugin can also bring skills its agents need, such as instructions for a desktop or browser it provides. Agents using that environment get those skills automatically, and newly installed ones appear in your skill library with names starting `plugin-`. If an agent also has a company skill with the same name, the plugin's skill is used for the run and the run log notes which skill was skipped; nothing in your library or the agent's assignments changes.

### Plugins that add connectors

A plugin can add its own connector types to the connector catalog, which opens from **Plugins** in the sidebar. Its manifest asks for the `connectors.provide` permission. You set these connectors up the same way as a built-in one: open **Plugins**, add a connection, and choose which agents get it. Enabling the plugin only adds its connector types to the catalog. No agent gets their tools until you connect one and install it for that agent or for the whole company. See [Connectors](../connectors.md).

While the plugin is disabled, or in `error` or `upgrade_pending`, its connector types and connections disappear from **Plugins** and no agent can reach them. Their settings, credentials, and agent access are kept and come back when you re-enable it. Uninstalling the plugin removes its connections and the credentials they own.

Older plugins that give agents tools directly now offer those tools as a connector named after the plugin. If such a plugin was already installed when your instance picked up this change, each company got a connection of it that all its agents can use. If you install one later, connect it on the **Plugins** page and install it for the agents that need its tools.

### Plugins that store your project's code

A plugin can also take over where a project's repository lives. Instead of Paperclip keeping the code on its own disk and making each task's checkout there, the plugin keeps the project's storage — inside remote agent computers, for example — and prepares a checkout there for each task.

A project stays on the storage it got when it was created. Storage is the one placement choice a project owns, and nothing moves it afterwards: not installing or disabling a storage plugin, and not editing the project.

**When a project is created,** Paperclip settles its storage once and saves the answer:

- **The environment it's created in decides.** That's your default environment, or the one you pick under **Available in**. If it's one of a storage plugin's own task environments, the project goes on that plugin. A project created in a local, SSH, or sandbox environment uses Core / local storage. A plugin that's turned off for the company doesn't offer its environments here.
- **An explicit choice has to agree.** If you name a storage plugin through the [projects API](../reference/api/goals-and-projects.md) and an environment too, the two must match, or the request is refused with *"The selected environment cannot use the requested project workspace storage."*
- **A plugin's project default doesn't attach projects.** A storage plugin can still declare a default workspace mode and strategy, but that only fills in settings for projects already on it. A person's **My private tasks** project, which Paperclip creates for them, uses Core / local storage.

**After that,** when the project is on a storage plugin or the company has one available, the project's configuration shows its storage read-only, in an **Available in** row that lists the environments able to use it. The note under it reads *"… workspace storage was chosen when this project was created and does not change."*

- **It can't be changed.** There's no picker. A request through the API that asks for different storage is refused with *"A project stays on the workspace storage chosen when it was created"*, while an update that leaves the field out keeps the current storage.
- **There's no fallback.** If the plugin is disabled, uninstalled, or turned off for the company, the row shows **Storage plugin unavailable** and runs fail with *"The workspace storage plugin is unavailable"* until you restore it. If the plugin is enabled but not running, runs fail too.

The same setting is `executionWorkspacePolicy.storageProviderPluginId` in the [projects API](../reference/api/goals-and-projects.md): a plugin ID, or `null` for Core / local. If you leave it out when you create a project, the project takes its storage from the environment it's created in, so a plugin's project default doesn't attach new projects by itself. See [Creating a project](../guides/projects-workflow/projects.md) for how the **Available in** choice works.

> **Upgrading from a version where projects inherited the default?** A project that used a plugin only through the installed default, with no saved choice, is Core / local after the upgrade. New tasks use Core / local, and a task that already has a plugin task workspace stays on it. Its storage can't be switched afterwards, so to keep new work on the plugin, create a new project in one of the plugin's environments.

A few things behave differently for those projects:

- **Files stay with the plugin.** Paperclip has no local folder for these workspaces, so file browsing and other host-side file actions aren't available for them.
- **The repository source is locked while work is live.** You can't change it while task workspaces still depend on it. Existing workspaces keep the owner they were created with.
- **Projects with nothing to store skip the plugin.** A project with no repository or folder ignores its saved storage when a task runs, and its tasks use a plain task directory. On a remote environment, this only applies if the project has no other saved workspace settings.
- **Cleanup is careful.** Paperclip only asks the plugin to remove a task's checkout once it's clean and its work is recoverable or merged.
- **Agents run through the same plugin.** To run against that storage, an agent must use Paperclip Runner, and the [environment](../experimental/environments.md) it runs in (its own **Environment override**, or the instance default) must come from the same plugin. Otherwise the run fails.
- **Some workspace options don't apply.** When a Paperclip Runner agent works in a plugin environment, the plugin owns the task's workspace. Workspace services and Paperclip-made Git worktrees aren't available there, and a workspace stays with the agent and environment that created it. Retrying a task in a fresh workspace only works if the plugin supports it; the failed attempt's workspace is kept either way. Paperclip shows an error explaining which one blocked the run.
- **Managed GitHub needs a current plugin.** If the agent has a [managed GitHub connection](../connectors/github.md), its `git` and `gh` commands in a plugin environment use that identity only when the plugin supports Paperclip's GitHub credential broker. With an older plugin, those runs fail with "Update the environment plugin to support the GitHub credential broker v1". Update the plugin and Paperclip together. Agents without a GitHub connection aren't affected.
- **Plugin Runner environments need an AI connection.** An agent in a plugin environment that runs Paperclip Runner itself must have an AI connection chosen, because the account signed in on the plugin's own computer isn't used. Without one, and without Paperclip Cloud's starter-trial inference, Paperclip stops before the agent starts and the task shows **AI connection required**, with the fix: *"Choose an AI connection for this agent in Configuration, then retry the task."* An agent using a preconfigured Runner home gets **Isolated Runner home required** instead, and needs to switch to an isolated Runner home. An ACP Cursor, Kimi Code, or Pi agent in an isolated Runner home can run without an AI connection when its credential comes from its own or the environment's environment variables instead: `CURSOR_API_KEY`, `CURSOR_AUTH_TOKEN`, or both for Cursor, `KIMI_API_KEY` for Kimi Code, or exactly one provider key such as `OPENROUTER_API_KEY` for Pi (optionally with `PAPERCLIP_PI_PROVIDERS`), and no other AI credential variable.

If the project's repositories are private on GitHub, the plugin needs a company member's permission before it can clone or clean them up in the background. A member (not a viewer) gives it under **Background GitHub authorization** in the project's configuration — see [Background GitHub authorization](../guides/projects-workflow/projects.md#background-github-authorization). Until then, the plugin's background requests for private repositories are refused with *"Authorize this project's GitHub connection before provisioning private repositories"*.

Plugins like this may also keep private per-project credentials, such as a token for the remote storage. Paperclip stores them in its own encrypted secret store rather than the plugin's settings, and they never appear in your company's secret list. Because they're encrypted with your instance's local secrets master key, back that key up together with your database — see [Secrets](../reference/deploy/secrets.md).

### When the server can't be reached

Plugin items in the sidebar stay quiet if the Paperclip server is briefly unreachable: they keep showing what last loaded instead of an error. Elsewhere in the app, a plugin area that fails to load shows **Plugin extensions unavailable** or **Plugin launchers unavailable** with the reason, so you know why it's empty.

---

## Upgrades

When a plugin is upgraded to a new version, Paperclip compares the capabilities declared in the new manifest against the ones you originally approved.

- If the new version asks for the same capabilities or fewer, Paperclip upgrades it in place and the plugin returns to `ready` on the new version.
- If the new version asks for **new** capabilities that weren't there before — access to a new data surface, a new integration point — Paperclip parks the plugin in `upgrade_pending`. The worker stays stopped until an operator looks at what changed.

To apply an upgrade pending approval, open the plugin's detail page and, on its **Status** tab, review the capabilities listed under **Permissions**. Then, under **Installed system plugins** on the **System plugins** page, click the plugin's power button (**Enable**). That moves the plugin back to `ready` on the new version. If you're not happy with the new capabilities, you can leave the plugin in `upgrade_pending` indefinitely, or uninstall it.

Plugins shipped inside the image of a cloud-managed instance don't go through this step: see [Plugins shipped inside a custom image](#plugins-shipped-inside-a-custom-image).

---

## The plugin detail page

Clicking a plugin's name — or the **Configure** button on its row under **Installed system plugins** — opens the plugin detail page. Bundled plugins you've already installed also get an **Open Settings** button in the **Available system plugins** list (it reads **Review** while the plugin isn't `ready`), which goes to the same page. This is where a plugin gets to show you its own surface inside Paperclip.

![The LLM Wiki plugin's detail page, with its ready and v0.1.0 badges next to the name, the Configuration and Status tabs, and the About card](../user-guides/screenshots/light/plugins/detail.png)

The detail page has two tabs:

- **Configuration** — the plugin's description, author, categories, and settings form (or a custom settings UI the plugin ships).
- **Status** — runtime diagnostics: worker process state, recent scheduled jobs, recent webhook deliveries, live health checks, and a rolling log of recent entries. A right-hand column adds **Details** and the plugin's **Permissions**.

A plugin can also declare a **page slot**. When it does, the plugin gets its own route at `/<company-prefix>/plugins/<plugin-id>` and renders whatever it wants there — a full page, a dashboard, a multi-step flow. This is how something like the file-browser example adds a Files tab to project pages, or how a hypothetical CRM plugin might add a Contacts view to the sidebar.

From your perspective as an operator, plugin pages behave like any other Paperclip page: they're scoped to the currently selected company, they show up in breadcrumbs, and they respect your permissions. The plugin just gets a canvas to render on.

Plugins can also contribute smaller pieces — a widget on the dashboard, a tab on the project detail page, a link in a sidebar — rather than a full standalone page. These show up inline in the surfaces you already use, so you don't always have to navigate to the plugin detail page to get value out of it. The Hello World example adds a dashboard widget; the file-browser example adds a project tab; the kitchen-sink example scatters contributions across several surfaces so you can see what's possible.

A plugin can also add its own view to each agent's page. These views are listed under **Apps** in the agent's sidebar, and opening one keeps the usual breadcrumbs back to the agent. You only see them for agents you're already allowed to view. A plugin can also tie a view to its own execution environment, such as a console for the computers it provides. That view then appears only for agents whose own environment setting uses the plugin environment driver the view names, including agents that inherit the instance default when it's one of those. Switch the agent to a different environment and the view goes away. Some of these views stream live data, such as build output or metrics. Those live connections need you to be signed in to the board, and the WebSocket ones last at most five minutes at a time. The plugin's view can then reconnect, and Paperclip rechecks your access on every reconnect.

If two plugins happen to contribute a page on the same route, Paperclip refuses to choose between them and surfaces a conflict message instead. Uninstall one of the colliding plugins, or use the plugin-id URL directly (`/<prefix>/plugins/<plugin-id>`) to reach a specific one while you sort it out.

---

## Plugin settings

Most plugins have some configuration: an API key, a base URL, a default folder, a list of watched repositories. Paperclip gives plugins two ways to expose that to you.

![The Local folders section of the LLM Wiki plugin's Configuration tab, with the Wiki root folder set to ~/larkspoon/wiki and its required directories and files present](../user-guides/screenshots/light/plugins/settings.png)

**Auto-generated forms.** If the plugin ships a JSON Schema describing its configuration, Paperclip renders a form automatically on the Configuration tab. You fill in the fields, click **Save Configuration**, and Paperclip stores the values securely. For plugins that support it, a **Test Configuration** button appears alongside save — it sends the current form values to the plugin's worker and reports back whether the config works, without persisting anything.

**Custom settings pages.** A plugin can also contribute its own settings UI — a multi-step wizard, a visual editor, a connection builder — via a `settingsPage` slot. When that's present, Paperclip renders the plugin's custom UI instead of the auto-generated form. Everything still lives under the same Configuration tab so you always know where to look.

### Secrets

Fields the plugin marks as secret (API keys, tokens, passwords) are stored encrypted and never redisplayed in plain text. The form shows a masked placeholder once a secret has been saved; to change it, type a new value and save again. Leaving the masked placeholder as-is keeps the existing secret.

### Permissions card

The **Permissions** card lives on the plugin's **Status** tab, in the right-hand column under **Details**. It lists the capabilities the plugin's manifest declares, one per line, by their capability names (for example `issues.read` or `projects.read`). If the plugin doesn't ask for any, the card says *No special permissions requested.* These are the same capabilities the `upgrade_pending` gate checks against on upgrade. If a plugin's permissions list doesn't match what you think it should be doing, that's a signal to investigate before enabling it.

---

## Jobs, webhooks, and logs

Plugins don't just sit there. Many of them run scheduled jobs — a sync every 15 minutes, a nightly reconciliation, a cleanup pass every Sunday — or receive webhooks from external services. The **Status** tab on the plugin detail page is where you see that activity.

![A plugin's Status tab, with the Runtime Dashboard showing a running worker process and empty Recent Job Runs and Recent Webhook Deliveries lists](../user-guides/screenshots/light/plugins/jobs-log.png)

The tab shows the following. The first three sit together in a **Runtime Dashboard** card; health and logs get cards of their own.

- **Worker Process** — whether the worker is running, its process ID, uptime, and how many crashes it has recovered from. If the worker crashes repeatedly, the crash count and last-crash timestamp surface here before anything looks broken in the rest of the UI. Paperclip also replaces a worker on purpose when it can't confirm that a login terminal or streaming channel has closed: the old process is killed and a fresh one starts after a short backoff. If that happens more than five times within 10 minutes, Paperclip stops restarting it, so check **Recent Logs**. On the Legacy runner, a run that reaches setup while the worker is down retries automatically a limited number of times; if those retries run out, the task shows **Environment plugin was not running**.
- **Recent Job Runs** — the last handful of scheduled jobs the plugin fired, each with a status dot (green success, red failed, blue running, grey cancelled, amber queued), the trigger that caused it, and a relative time. A green dot and a short duration is the thing you want to see repeating.
- **Recent Webhook Deliveries** — incoming webhooks, each with a status and duration. Useful when you're debugging an integration that isn't firing.
- **Health Status** — aggregate check results, polled every 30 seconds while the plugin is `ready`. If a specific check is failing (for example, "can reach external API"), you'll see it called out here long before it becomes a crash.
- **Recent Logs** — the last 50 log entries the worker emitted, colour-coded by level. This is your first stop when something looks off.

The whole tab refreshes on a 30-second cycle, so you can leave it open while you tweak config or trigger a manual run elsewhere in Paperclip.

### Interpreting job status dots

The coloured dot next to each job run summarises the outcome at a glance:

- **Green** — the job succeeded. A steady stream of green dots at the expected cadence is what a healthy plugin looks like.
- **Blue (pulsing)** — the job is running right now. If a blue dot sticks around for much longer than you'd expect, the Recent Logs panel below is where you look next.
- **Amber** — the job is queued, waiting for the worker to pick it up. Brief amber is fine; persistent amber usually means the worker is busy or stuck.
- **Red** — the job failed. The log entry with a matching timestamp will have the reason.
- **Grey** — the job was cancelled, typically because you disabled the plugin while it was scheduled.

Webhook delivery dots follow similar colours: green for processed, blue for received, amber for pending, red for failed.

---

## Authoring your own plugin

If none of the installed plugins do what you need, you can write one. Plugins are npm packages with a `paperclipPlugin` manifest block, a worker entry, and an optional UI bundle — the example plugins under `packages/plugins/examples/` are a good starting point.

The full authoring path lives outside this guide:

- The `paperclip-create-plugin` skill scaffolds a new plugin package, including the manifest, worker, and a minimal UI surface.
- The Paperclip CLI (`paperclipai`) wraps common authoring tasks — scaffolding, dev serving, building, and publishing. See the [CLI overview](../guides/getting-started/your-first-agent.md) and the plugin adapter documentation in the main Paperclip repository for details.

Once your plugin builds, install it with **Install system plugin** on the Plugin Manager page the same way you'd install anything else. During development you can also point the installer at a local path — the bundled **Install** flow is the same mechanism, just targeted at a package inside your checkout.

### Developing plugins locally

If you're iterating on your own plugin rather than running a published one, the friendliest loop is the CLI-driven local-path install: `paperclipai plugin init` scaffolds the package, `pnpm dev` runs a watch build, and `paperclipai plugin install <path>` points Paperclip at the folder so the worker reloads each time `dist/` is rewritten.

See **[Develop a plugin locally](../how-to/develop-a-plugin-locally.md)** for the full walkthrough — scaffolding flags, the reload semantics, when to switch back to an npm install, and the troubleshooting checklist for the moments edits stop reaching Paperclip.

---

## You're set

Plugins give you a way to extend Paperclip itself — new pages, new widgets, new scheduled work — without forking the codebase. Install what you need, keep disabled what you don't, and let the detail page tell you when something needs attention.

If you're looking to extend what an individual agent can *do* rather than what Paperclip can *show*, see [Skills](../guides/org/skills.md) and [Agent Adapters](../guides/org/agent-adapters.md) next.

---

## Quick reference

A cheat sheet for operating the Plugin Manager day-to-day:

| Goal | Action |
|---|---|
| Try a bundled plugin | Plugin Manager → Available system plugins → **Install** |
| Install a third-party plugin | Plugin Manager → **Install system plugin** → enter npm package name |
| Temporarily stop a plugin's jobs | Click the power button on the plugin row (green to grey) |
| Bring a plugin back online | Click the power button again, or **Enable** from the detail page |
| Fix a plugin stuck in `error` | Detail page → Status tab → read the log, then re-enable |
| Approve an upgrade that asks for new permissions | Detail page → Status tab → review Permissions → **Enable** |
| Change configuration | Detail page → Configuration tab → edit form → **Save Configuration** |
| Verify a config before committing | Detail page → Configuration tab → **Test Configuration** (when available) |
| Permanently remove a plugin | Trash icon on the plugin row → confirm |
| Work out why a plugin appeared without you installing it | It's probably a sandbox provider — see *Plugins that install themselves* |

If you get stuck, the Status tab on any plugin detail page is the place to start — worker status, recent runs, and recent logs will usually point at the cause faster than poking at configuration.
