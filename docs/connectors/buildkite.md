---
paperclip_version: v2026.1221.0
seo_title: Buildkite Connector
seo_description: Pipelines, builds, jobs, logs, clusters, artifacts, and test runs. Connect with browser sign-in or an API key and set per-action permissions in Paperclip.
---

# Buildkite

Pipelines, builds, jobs, logs, clusters, artifacts, and test runs.

> **Warning:** Buildkite's hosted MCP server exposes read, write, and destructive CI/CD actions (such as triggering, retrying, or canceling builds); review Paperclip action policies before enabling write operations. Build logs, annotations, and artifacts come from repository code and CI runs and should be treated as untrusted content.

## Before you connect

- A Buildkite account with access to the resources you want agents to use.
- For key-based setup, **Buildkite API Access Token** from [Buildkite](https://buildkite.com/user/api-access-tokens).
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Buildkite

Buildkite supports 2 connection methods. The setup screen opens on **Use a Buildkite API token** by default; select **Change** to switch methods.

1. Open **Plugins**, select **Buildkite**, then select **Connect**.
2. Review the access line above the main button, or select **Change** to pick a different method, identity, or agent scope.
3. Complete setup using one of the methods below:

- **Use a Buildkite API token** — Connect directly to Buildkite's hosted MCP server with a Buildkite API Access Token (no OAuth redirect required). Connects to `https://mcp.buildkite.com/direct`.
- **Sign in with Buildkite** — Use browser OAuth sign-in for Buildkite's hosted MCP server. Connects to `https://mcp.buildkite.com/mcp`.

## What agents can do

Paperclip classifies Buildkite's tools by risk level:

- **Read** — 63 actions, including `access_token`, `compare_builds`, `current_user`, `get_agent`, `get_artifact`, `get_build`, `get_build_failure_summary`, `get_build_test_engine_runs`, `get_cache_registry`, `get_cluster`, and 53 more.
- **Write** — `create_build`, `create_cache_registry`, `create_cluster`, `create_cluster_queue`, `create_cluster_secret`, `create_pipeline`, `create_pipeline_schedule`, and `create_pipeline_webhook`.
- **Destructive** — 19 actions, including `cancel_build`, `cancel_job`, `create_annotation`, `disable_pipeline_github_webhook_processing`, `enable_pipeline_github_webhook_processing`, `pause_cluster_queue_dispatch`, `rebuild_build`, `resume_cluster_queue_dispatch`, `retry_failed_jobs`, `retry_job`, and 9 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Buildkite, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/buildkite/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Buildkite documentation](https://buildkite.com/docs/apis/mcp-server)
