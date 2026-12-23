---
paperclip_version: v2026.1117.0
seo_title: Deploy Paperclip with Docker
seo_description: Run a self-contained instance without installing Node or pnpm on the host. Covers the quickstart image, manual builds, and configuration.
---

# Docker

Use Docker when you want a self-contained Paperclip instance without installing Node or pnpm on the host machine.

This page covers the compose quickstart, the published image, the manual image build, the cloud image variant, and what persists between container restarts.

---

## Compose Quickstart

The recommended path is the compose-based quickstart:

```sh
docker compose -f docker/docker-compose.quickstart.yml up --build
```

Open the app at:

```txt
http://localhost:3100
```

Defaults:

- host port `3100`
- data directory `./data/docker-paperclip`

Override them with environment variables:

```sh
PAPERCLIP_PORT=3200 PAPERCLIP_DATA_DIR=../data/pc \
  docker compose -f docker/docker-compose.quickstart.yml up --build
```

> **Note:** `PAPERCLIP_DATA_DIR` is resolved relative to the compose file in `docker/`, so `../data/pc` maps to `data/pc` in the repository root.

### Set your secrets once

Before the first start, put two secrets in `docker/.env`, each its own value from `openssl rand -hex 32`:

- `BETTER_AUTH_SECRET` signs sessions. Compose refuses to start without it.
- `PAPERCLIP_TOOL_ACTION_SIGNING_SECRET` signs approvals for approval-gated tools. It's separate from the session secret. Both Compose files (`docker-compose.quickstart.yml` and `docker-compose.yml`) pass it into the container. If you leave it empty, the instance still starts, but it can't issue signed tool-action approvals.

Keep the same values across restarts. Don't generate new ones for an existing deployment.

Both Compose files give the container a `stop_grace_period` of `90s`. That leaves time for running agents to settle and for final cleanup when you stop the stack.

---

## Run the Published Image

To run Paperclip without cloning the repository, use the published image, `ghcr.io/paperclipai/paperclip:latest`.

Create a file named `paperclip.env` with two secrets, each its own value from `openssl rand -hex 32`:

```txt
BETTER_AUTH_SECRET=<first value>
PAPERCLIP_TOOL_ACTION_SIGNING_SECRET=<second value>
```

`BETTER_AUTH_SECRET` is required. Without it the server exits at startup with `BETTER_AUTH_SECRET (or PAPERCLIP_AGENT_JWT_SECRET) must be set`. Keep both values the same across restarts.

Start the container:

```sh
docker run -d --name paperclip \
  -p 3100:3100 \
  --env-file paperclip.env \
  -e PAPERCLIP_PUBLIC_URL=http://localhost:3100 \
  -v "$PWD/paperclip-data:/paperclip" \
  ghcr.io/paperclipai/paperclip:latest
```

Your data lives in `./paperclip-data`. Then claim the instance in your browser:

1. Open `http://localhost:3100` and click **Sign in / Create account**.
2. Click **Create one**, fill in your name, email, and password, and click **Create Account**.
3. Click **Claim this instance**. You become the first admin and onboarding starts.

> **Note:** The claim page also suggests `npx paperclipai auth bootstrap-ceo`. That command doesn't work inside this container, so claim the instance in the browser.

---

## Manual Image Build

If you want a plain container run instead of compose, build and start the image manually:

```sh
docker build --target production -t paperclip-local .
docker run --name paperclip \
  -p 3100:3100 \
  -e HOST=0.0.0.0 \
  -e PAPERCLIP_HOME=/paperclip \
  -v "$(pwd)/data/docker-paperclip:/paperclip" \
  paperclip-local
```

Use this when you want tight control over the container lifecycle or are embedding Paperclip into a larger Docker workflow.

> **Note:** Name the `production` stage explicitly. The Dockerfile declares a `cloud` stage *after* `production`, and a build with no `--target` picks the last stage in the file — so leaving it off would quietly give you the cloud variant instead. Paperclip's own published image is pinned the same way.

### Custom images

The shipped image starts with `node server/dist-runtime/index.mjs`, a precompiled bundle that loads faster than compiling at boot. If your custom image runs `server/dist/index.js` through tsx, switch to the bundle. When you build from source, run `pnpm --filter @paperclipai/server build` first, then `pnpm --filter @paperclipai/server build:runtime` to produce it.

---

## Cloud Image Variant

Paperclip publishes a second image alongside the regular one: the **cloud variant**. If you are self-hosting, you almost certainly want the plain tag. The cloud variant exists for managed deployments and carries extra weight you do not need.

The difference is what comes pre-built and pre-installed inside it. The cloud variant is the production image plus a small set of sandbox-provider plugins that have already been compiled, and the `@sentry/node` package installed in the server's `node_modules`. Managed instances receive a `plugins.autoInstall` list through `PAPERCLIP_MANAGED_CONFIG` and install those plugins from the bundled catalog at boot, which works only when each plugin's `dist/` output is already present in the image. The default image ships the plugin source but not the build output, so auto-install skips those plugins and logs that the bundle is not present.

If one of those plugins needs deployment values, the same document can name them in `plugins.workerEnv`, and you set the values in the container's environment. See [Plugin variables and company access](./environment-variables.md#plugin-variables-and-company-access).

Cloud images are published under the same tag set as the regular image, each tag carrying a `-cloud` suffix:

- `sha-<short>-cloud`
- `latest-cloud`
- `<version>-cloud`

You can build the variant yourself by naming the `cloud` stage:

```sh
docker build --target cloud -t paperclip-cloud .
```

Which plugins get built in is controlled by the `CLOUD_BUNDLED_PLUGINS` build argument — a space-separated list of directory names under `packages/plugins/sandbox-providers`. It defaults to `daytona`:

```sh
docker build --target cloud \
  --build-arg CLOUD_BUNDLED_PLUGINS="daytona" \
  -t paperclip-cloud .
```

Every name you add pulls that plugin's dependencies into the image, so keep the list to what your deployment actually auto-installs. An unknown directory name fails the build rather than shipping a variant that is quietly missing a plugin.

---

## What Persists

All persistent data lives under the bind mount:

- embedded PostgreSQL data
- uploaded assets
- the local secrets key
- agent workspace data

If the bind mount is removed, the instance starts fresh on the next run.

### File ownership on startup

The entrypoint makes sure the container's `node` user owns everything under `PAPERCLIP_HOME` before the app starts. To keep boots fast on volumes with lots of agent worktrees and `node_modules` trees, it walks the whole tree only once for each volume and node UID/GID. After that it records the result in `.paperclip-ownership-verified` at the top of the data directory, and later boots run only a quick shallow check. Delete that file if you want the next boot to run the full check again. If the container starts as a non-root user, the entrypoint can't change ownership, so it skips all of this.

If you set `USER_UID` or `USER_GID` to something other than the image default (`1000`), the container remaps the `node` user without walking the data volume. The first boot with new IDs still runs the ownership check above, which repairs the whole tree if anything has the wrong owner. Once that's recorded, later boots start in seconds, even on large volumes.

---

## LLM Adapter Support

The Docker image pre-installs the local CLI tools used by the built-in local adapters, so they work inside the container out of the box:

- `claude` for `claude_local`
- `codex` for `codex_local`
- `opencode` for `opencode_local`
- `gemini` for `gemini_local`

The image sets `GEMINI_SANDBOX=false` so the Gemini CLI runs safely inside the container without its own sandbox layer.

If you want those adapters to run inside the container, pass the relevant API keys:

```sh
docker run --name paperclip \
  -p 3100:3100 \
  -e HOST=0.0.0.0 \
  -e PAPERCLIP_HOME=/paperclip \
  -e OPENAI_API_KEY=sk-... \
  -e ANTHROPIC_API_KEY=sk-... \
  -e GEMINI_API_KEY=... \
  -v "$(pwd)/data/docker-paperclip:/paperclip" \
  paperclip-local
```

Without those keys, the app still runs. The adapter environment test will simply report missing prerequisites for the relevant adapter.

### Remote runner provider pack

The standard image also bundles the remote runner's provider pack at `/opt/paperclip-runner/provider-pack` and points `PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH` at it. Remote OpenCode and ACPX runs need that pack, so with it in place they no longer fail with `runner_remote_provider_artifact_incompatible`.

If you build your own image on top of the standard one, you inherit the pack automatically. If you build from source, pass the full 40-character Git SHA as a build argument — the pack only builds when the commit is known, and a local build without it skips the pack with a log line:

```sh
docker build --target production \
  --build-arg PAPERCLIP_BUILD_COMMIT="$(git rev-parse HEAD)" \
  -t paperclip-local .
```

> **Tip:** If you are testing adapter behavior inside Docker, verify the bind mount first. Most surprising failures come from lost state, not the container image itself.
