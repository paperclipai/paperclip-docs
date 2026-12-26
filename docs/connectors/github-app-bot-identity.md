---
paperclip_version: v2026.1224.0-beta.0
seo_title: GitHub App (Bot Identity)
seo_description: Connect a dedicated GitHub App so Paperclip agents open Draft PRs as my-bot[bot] with 1-hour, single-repo tokens instead of your personal account.
---

# GitHub App (Bot Identity)

![GitHub App Bot Identity — Cliptoon agent opening a Draft PR as my-bot[bot] with a 1-hour repo-scoped token](../user-guides/screenshots/light/heroes/github-app-bot-identity-hero.png)

> **Availability:** GitHub App (Bot identity) is available in Paperclip beta and nightly builds and is coming in the next stable release. It isn't in v2026.1221.0 or earlier, so you won't see the option there. To use it now on a self-hosted install, run `paperclipai update --beta`. See [Update Paperclip](../how-to/update-paperclip.md).

Give each Paperclip agent its own dedicated GitHub App (`my-bot[bot]`) so it never uses your personal GitHub account or admin privileges to push branches or open pull requests. Paperclip stores the App's `.pem` private key encrypted in its vault, mints short-lived 1-hour installation tokens server-side scoped to a single repository, and keeps raw keys and tokens out of agent sandboxes.

Ready to connect one? Follow the [5-minute GitHub App Bot Identity tutorial](github-app-bot-identity-tutorial.md).

## Why use a GitHub App bot identity

When a coding agent runs on your personal GitHub OAuth session or a personal access token (PAT):

- Commits and pull requests appear under your personal handle, mixing agent work with human work in audit logs.
- Any repository rule that exempts repo admins can let the agent bypass review checks.
- A broad PAT gives the agent access to more repositories than the task requires.

With **GitHub App (Bot identity)**, every agent action is attributed to `my-bot[bot]`, restricted to the repositories where you install the App, and governed by standard GitHub branch protection rules.

## How it fits with other GitHub options in Paperclip

GitHub App (Bot identity) is additive. You can keep using Paperclip's other GitHub integrations alongside it:

| Connection | Where it lives | Purpose |
| --- | --- | --- |
| **GitHub App (Bot identity)** | **Plugins → GitHub** | Dedicated bot account (`my-bot[bot]`) for agent code proposals (`propose_pull_request`) and GitHub MCP tool calls. |
| **Personal GitHub OAuth / PAT** | **Plugins → GitHub** | Personal-account workflows where actions should run as your own GitHub user. See [GitHub connector setup](github-setup.md). |
| **GitHub Code Review Bot** | **Plugins → GitHub Code Review Bot** | Separate webhook-driven channel app for automated PR reviews and `@bot` mentions. See [Set up a GitHub review bot](github-review-bot-setup.md). |

## How credential isolation and token minting work

1. **Encrypted vault storage:** Your GitHub App's `.pem` private key is encrypted in the Paperclip vault and referenced by secret ID.
2. **Server-side 1-hour installation tokens:** When an agent calls `propose_pull_request` or an authorized GitHub tool, Paperclip signs a short-lived GitHub App JWT on the server and requests an installation access token scoped to `{ repositories: [repo] }`. Tokens expire after 1 hour and refresh automatically with a 5-minute buffer.
3. **Zero sandbox exposure:** Agents do not receive `GH_TOKEN` or the `.pem` private key inside their execution shell. Draft PRs flow through Paperclip's controller-managed `propose_pull_request` tool, which validates the diff (blocking `.github/workflows/**`, `.git/**`, binary files, oversized diffs, and secret patterns), pushes to a `low-trust/<slug>-<id>` branch, and opens a Draft PR with the `low-trust-proposed` label.
4. **Per-agent grants and fail-closed revocation:** You can assign a GitHub App connection to a specific Paperclip agent or as an organization default. If a dedicated agent grant is revoked, credential resolution fails closed rather than silently falling back to another credential.

## Least-privilege GitHub App permissions

Configure the GitHub App with the minimum permissions required for Draft PRs:

| Setting | Value | Why |
| --- | --- | --- |
| **Repository permissions → Contents** | **Read and write** | Required to push proposal branches (`low-trust/*`). |
| **Repository permissions → Pull requests** | **Read and write** | Required to open and update Draft PRs. |
| **Repository permissions → Metadata** | **Read-only** | Required by GitHub for all Apps. |
| **Repository permissions → Workflows** | **No access** | Prevents the bot from modifying `.github/workflows/**` at the GitHub layer. |
| **Webhook → Active** | **Unchecked (Off)** | Not needed for tool or PR connections. |

Install the App only on the specific repositories the agent should access.

## Setup options

Open **Plugins → GitHub** and select **GitHub App (Bot identity)**:

- **Set it up with your agent (recommended):** Click **Set it up with your agent** to copy a guided setup prompt for Claude Code, Codex, or Antigravity. Your desktop agent opens GitHub App settings, creates the App with least-privilege defaults, reports live step progress in Paperclip, and sends the App ID and `.pem` key back over a one-time handoff link without printing secrets in chat. You still complete GitHub sign-in/2FA and confirm which organization and repositories to install the App on.
- **Advanced — enter App ID & private key manually:** Expand **Advanced — enter App ID & private key manually** to enter the numeric **GitHub App ID**, optional **Installation ID**, and either paste the PEM key or click **Load .pem file**.

### Installation ID auto-resolution

Leaving **Installation ID (optional)** blank is recommended for most setups:

- When a target repository (`owner/repo`) is known, Paperclip looks up `/repos/{owner}/{repo}/installation` automatically.
- When no repository context is present and the App has a single installation, Paperclip resolves it automatically.
- If the App is installed on multiple GitHub accounts or organizations and a tool runs without repository context, Paperclip returns an ambiguity error (`github_app_installation_ambiguous`) until you pin a specific **Installation ID** in the connection settings.

## Enforcing human review with GitHub branch protection

Paperclip does **not** automatically create or modify GitHub branch protection rules or rulesets. To make GitHub block the bot from merging its own PRs:

1. Open your repository's **Settings → Branches** (or **Settings → Rules → Rulesets**) on GitHub.
2. Protect `main` or `master` with **Require a pull request before merging** and **Require approvals** (human or `CODEOWNERS` review).
3. Do **not** add the GitHub App to the ruleset bypass list.

![GitHub branch ruleset requiring human review before merge](../user-guides/screenshots/light/github-review/github-ruleset.png)

With branch protection enabled, every Draft PR opened by `my-bot[bot]` stays blocked until a human reviews and merges it.
