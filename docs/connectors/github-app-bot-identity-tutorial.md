---
paperclip_version: v2026.1224.0-beta.0
seo_title: Set Up a GitHub App Bot Identity
seo_description: Create a least-privilege GitHub App for your Paperclip agent in 5 minutes and verify it opens Draft PRs as my-bot[bot] without personal credentials.
---

# Give Your Paperclip Agent Its Own GitHub App Bot Identity

![5-Minute GitHub App Bot Identity tutorial — two Cliptoon agents completing Create App, Install, and Connect](../user-guides/screenshots/light/heroes/github-app-bot-identity-tutorial-hero.png)

> **Availability:** GitHub App (Bot identity) is available in Paperclip beta and nightly builds and is coming in the next stable release. It isn't in v2026.1221.0 or earlier, so you won't see the option there. To use it now on a self-hosted install, run `paperclipai update --beta`. See [Update Paperclip](../how-to/update-paperclip.md).

In about five minutes, you can give a Paperclip coding agent its own dedicated GitHub App (`my-bot[bot]`) so it opens Draft PRs with 1-hour, single-repo tokens instead of sharing your personal GitHub credentials.

For architecture details, token minting rules, and multi-installation behavior, see the [GitHub App (Bot Identity) reference](github-app-bot-identity.md).

## Prerequisites

- A Paperclip workspace with at least one coding agent.
- GitHub permission to create and install a GitHub App on your target repository or organization.
- A desktop coding agent (Claude Code, Codex, or Antigravity) if you want agent-assisted setup, or two minutes to click through GitHub App settings manually.

## Step 1: Open GitHub App (Bot identity) in Paperclip

1. In Paperclip, go to **Plugins → GitHub**.
2. Choose **GitHub App (Bot identity)**.
3. Click **Set it up with your agent** to copy the guided setup prompt.

The prompt includes a short-lived one-time handoff link so your desktop agent can report live step progress and deliver the App ID and `.pem` private key directly to Paperclip without printing secrets in chat.

![Paperclip Plugins page showing GitHub](../user-guides/screenshots/light/apps/catalog.png)

## Step 2: Create and install the least-privilege GitHub App

Paste the prompt into Claude Code, Codex, or Antigravity. Your agent walks through five steps and updates the live progress panel in Paperclip as it goes:

1. **Open GitHub App settings** (`https://github.com/settings/apps/new` or your organization's **Settings → Developer settings → GitHub Plugins → New GitHub App**).
2. **Create the GitHub App** with least-privilege permissions:
   - **Contents:** Read and write
   - **Pull requests:** Read and write
   - **Metadata:** Read-only
   - **Workflows:** No access (blocks `.github/workflows/**` changes at the GitHub layer)
   - **Webhook:** Unchecked (**Active** off)
3. **Install the App** only on the specific repository (or repositories) this agent should work on.
4. **Generate a private key** (`.pem` file) on the App's General settings page.
5. **Send the App ID and private key to Paperclip** over the one-time handoff link.

> **Human sign-in is still required:** Your desktop agent pauses and asks you to complete GitHub sign-in/2FA and confirm which organization and repositories to install the App on.

### Prefer manual setup?

Expand **Advanced — enter App ID & private key manually** in the Paperclip dialog:

1. Enter the numeric **GitHub App ID** from your App's General settings page (not the Client ID).
2. Leave **Installation ID (optional)** blank to auto-resolve per repository, or pin an Installation ID if the App is installed on multiple accounts.
3. Click **Load .pem file** (or paste the PEM key directly). Paperclip encrypts it in the vault immediately.

## Step 3: Assign the bot identity to your agent and connect

1. Once Paperclip confirms the credentials are loaded, select the owning Paperclip agent (or set it as an organization default).
2. Click **Connect**.

Your personal GitHub OAuth or PAT connection stays untouched in **Plugins → GitHub** for personal workflows.

## Step 4: Verify a Draft PR authored by `my-bot[bot]`

1. Assign a small code change to the agent on the installed repository.
2. When the agent finishes, it calls `propose_pull_request`. Paperclip mints a 1-hour installation token scoped only to that repository, validates the diff, pushes a `low-trust/<slug>-<id>` branch, and opens a Draft PR. The agent's shell never sees `GH_TOKEN` or the `.pem` key.
3. Open the Draft PR on GitHub and confirm:
   - The PR author is `my-bot[bot]` (not your personal GitHub username).
   - The `low-trust-proposed` label is applied.

## Step 5: Lock down merges in GitHub branch protection

Paperclip does not modify GitHub repository settings automatically. To guarantee the bot can never merge its own PRs:

1. In GitHub, open **Settings → Rules → Rulesets** (or **Settings → Branches**) for the repository.
2. Add a rule on `main` / `master` requiring pull request reviews from a human or `CODEOWNERS`.
3. Leave your GitHub App **out** of the bypass list.

![GitHub branch ruleset requiring human approval before merge](../user-guides/screenshots/light/github-review/github-ruleset.png)
