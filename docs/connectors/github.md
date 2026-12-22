---
paperclip_version: v2026.1207.0
seo_title: GitHub Connector
seo_description: Two separate GitHub setups: repository tools for agents, or people working with an agent from issues. Includes the shell Git and gh exception.
---

# GitHub

GitHub supports repository tools, GitHub Copilot model access, and a chat/review bot in Paperclip. Each has its own entry on the **Plugins** page: **GitHub** for repositories, issues, and pull requests, **GitHub Copilot** for running agents on your Copilot plan, and **GitHub Code Review Bot** for the bot. Choose the one for the work you want to do.

## Which do you want?

| If you want | Set up | What it gives you |
| --- | --- | --- |
| Agents to open Draft PRs under their own least-privilege bot account (`my-bot[bot]`) without sharing your personal GitHub credentials | **GitHub** → **GitHub App (Bot identity)** | Vault-encrypted `.pem` key, 1-hour single-repo installation tokens minted server-side, and zero raw tokens in agent sandboxes. See [GitHub App (Bot Identity)](github-app-bot-identity.md) and the [5-minute setup tutorial](github-app-bot-identity-tutorial.md) |
| Agents to read and act on repositories as part of their own work | **GitHub** → **Connect** or **Add key** | GitHub actions an agent can call, and for a managed identity the credential the run's shell uses |
| Agents to run on your GitHub Copilot plan | **GitHub Copilot** → **Connect** | An AI connection holding a Copilot token. It gives model access only, no repository access. See [GitHub Copilot](github-copilot.md) |
| People to start work from GitHub, or an agent to review PRs | **GitHub Code Review Bot** | A bot App assigned to one agent, with task-bound review tools and PR checks when enabled |

A personal GitHub connection does not create a bot App. Use [GitHub connector setup](github-setup.md) for regular repository tools, or [Set up a GitHub review bot](github-review-bot-setup.md) for the review bot. Read [Understanding GitHub PR review bots](understanding-github-review-bots.md) to distinguish installation, triggers, and merge requirements.

Before you give an agent a GitHub identity, read the shell exception — it is the boundary most often misread.

## The shell exception

Paperclip's per-action **Allowed** / **Ask first** / **Off** switches govern tool calls that go through Paperclip's tool gateway. When a GitHub connection is bound to an agent as a dedicated identity, that same identity is also handed to the agent's workspace shell, and shell commands do not go through the gateway.

Paperclip states this when you change a GitHub permission:

> **Danger:** Shell Git and `gh` use this account for the run and are not constrained by per-tool Ask-first controls.

Three things this does **not** mean:

- **It is not a claim about other connectors, in either direction.** This warning is about shell Git and `gh` on this connection. It says nothing about how any other connector behaves, and you should not read it as a promise that everything else is confined to the gateway — model-provider connections supply a credential rather than making tool calls at all, and messaging channels carry conversation over their own transport. [How connector access works](access-model.md) sets out which controls apply to which kind of connection.
- **It is not a claim that the agent is unrestricted.** The ceiling is whatever the GitHub account can do: the repositories selected on the installation, and that account's permissions on them. Narrow the account, not the switches.
- **Human approval is not code review.** An approved **Ask first** call means a person said yes to one API call. A pull request review is a separate control, on GitHub, done by a reviewer. Neither substitutes for the other.

The practical consequence: for an agent that will push code, the limits that matter are GitHub-side — selected repositories, branch protection, required reviews — not Paperclip's per-tool switches.

---

## GitHub as an agent tool

### Choose a credential

| Path | When to use it | Availability |
| --- | --- | --- |
| **Connect GitHub** | The default. Paperclip manages the GitHub App authorization, and the identity is also available to shell Git and `gh` | Only when the instance is enrolled with Paperclip Cloud and Cloud advertises the GitHub connector profile |
| **Personal access token (advanced)** | No Cloud enrollment, or you want a token you control directly | Always |

The two are not equivalent. A fine-grained personal access token carries the permissions you select on the token. The managed path's permissions come from the GitHub App registration and the repositories chosen on the installation — GitHub returns no OAuth scope list for it, so there is no scope string to inspect. If you need to reason precisely about permissions, a fine-grained token is easier to audit; if you need a durable identity for shell work, the managed path is the one that provides it.

### Choose an identity

The managed path offers personal or dedicated-agent access. Its definition does not offer an organization-shared grant:

| Setup choice | Effect |
| --- | --- |
| **My GitHub account** | *"Every agent may use your GitHub when you're responsible."* Choose **Only agents I choose** to narrow it |
| **A dedicated account for an agent** | *"That agent always uses this account, regardless of who starts the run."* Commits and comments are attributable to the agent |

A dedicated agent identity is the right choice when you want agent commits distinguishable from a person's. Creating one is a manager operation: *"Only connection managers can authorize a dedicated agent identity."*

### Repository access

For the managed GitHub App path, repository scope is set in GitHub. The connection's identity card reflects the installation:

- **Accessible GitHub repositories** lists the selected repositories, or shows **All current and future repositories** for an org-wide installation.
- **Add More Repos on GitHub** and **Configure access on GitHub** link into GitHub's installation settings.
- **Refresh access** re-reads the installation after you change it there.

Prefer selected repositories for the managed App. An installation granting all current and future repositories widens as the organization grows.

For a personal access token, review the token's resource owner, selected repositories, permissions, expiry, and any organization approval in GitHub. GitHub App installation controls do not set a PAT's scope.

### Actions

GitHub's hosted server supplies the action list, so Paperclip does not ship a frozen copy. Read the live list on the connection's **Permissions** tab and use **Refresh actions** after GitHub changes it.

What happens to an action GitHub adds depends on which credential path you took. On the **managed** path new and changed actions are held back until you turn them on. On a **personal access token** connection they become active under the policies already in force — so review the list after a refresh rather than assuming it can only narrow. [Set action permissions](action-permissions.md) has the full rule.

Actions are classified read, write, or destructive and can be set **Allowed**, **Ask first**, or **Off** — remembering what those settings do and do not bound. See [Set action permissions](action-permissions.md).

### Try it

Use a read against a repository you expect the selected credential to reach:

```txt
Read the README in YOUR_ORG/YOUR_REPO and report its first heading. Do not change anything.
```

Compare the heading with the repository and inspect the task's connector call. For managed access, also check the GitHub App installation's selected repositories; for a PAT, check the token's repository selection and permissions. One successful read does not prove the credential cannot reach other repositories. Do not verify with a push, pull request, or merge.

> **Note:** Illustrative task, not a recorded test result.

---

## GitHub as a channel

People comment in an issue or pull request, mentioning the agent, and Paperclip creates a task.

### Before you connect

- Permission to create a GitHub App in the organization, and to install it.
- The agent that will answer.

### Set up the bot

[Set up a GitHub review bot](github-review-bot-setup.md) walks through the
setup with a Storybook example. Setup is two steps — **Choose
agent** and **Connect GitHub** — after which GitHub asks you to approve creating
and installing the App. Paperclip then imports the repositories you granted,
waits for signed webhook delivery, links your account, and opens the bot's
settings. You can also connect an App you already have.

The bot's own App supplies the assigned agent's governed GitHub tools. Check
anything listed under **Before your first review** when setup finishes; a
working webhook alone does not prove the agent can run. Your personal connection links your
identity and does not replace the bot's App credentials. Workspace shell Git
access is configured separately.

### Access

Provider channel or repository access determines where a message can reach the integration; it does not by itself authorize agent work. Paperclip also checks the sender's linked identity and company membership. Linked users must be active non-viewer members. Unlinked senders depend on the connection's **Allow unlinked people** setting and any sponsor requirements. Review these controls before inviting people to use the agent.

### Try it

1. In a repository where the App is installed, open a scratch issue.
2. Comment, mentioning the agent, and ask it to confirm it is connected.
3. Expect a reply comment and a matching task in Paperclip.

> **Note:** Procedure, not a recorded test result. Use a scratch repository or issue.

---

## Pull request previews in tasks

Your own GitHub connection also helps you read tasks. When you hover or focus a GitHub pull request link in a task, Paperclip shows its title and status, such as **Open**, **Merged**, or **Merge conflicts**. If you've connected your own GitHub account, the lookup uses that connection. It never borrows the agent's identity, and the result is kept for you alone. If the company has no GitHub connection installed, Paperclip uses a company secret named `GITHUB_TOKEN`, `GH_TOKEN`, or `PAPERCLIP_GITHUB_TOKEN`, then the server's own `GITHUB_TOKEN` or `GH_TOKEN`, which only reads public repositories. With no token at all, previews still work for public repositories. If your connection is set up but can't supply access, the card keeps the last status Paperclip saved for that link, or with nothing saved, the card shows only the pull request's reference and address, with no title or status. See [Chat-Style Tasks](../experimental/task-chat.md#bubbles) for what the card shows.

## Not the same as the workspace git setup

[Connect an agent to a GitHub repo](../how-to/connect-agent-to-github.md) is a different job: pointing a project workspace at a remote, and matching Paperclip's review stage to GitHub's. That page remains the right one for the git and `gh` workflow itself. This connector is how the credential gets there. Use both.

## Troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| **Connect GitHub** is not offered | The instance is not enrolled with Paperclip Cloud, or Cloud is not advertising the GitHub profile | Use **Personal access token (advanced)** |
| The agent sees fewer repositories than expected | The installation does not include them | **Add More Repos on GitHub**, then **Refresh access** |
| *"The Paperclip GitHub installation is suspended. Unsuspend it on GitHub before refreshing access."* | Someone suspended the Paperclip installation on GitHub. GitHub still lists its repositories, but the connection can't use them while it's suspended | Select **Open installation settings on GitHub**, unsuspend it there, then select **Retry access** |
| **GitHub access needed** appears on an action you approved | GitHub refused because this connection can't reach that account or repository. Connecting a GitHub user doesn't give the App access to their personal account, and an organization installation doesn't reach personal repositories | Select **Manage GitHub access** to open the connection's **Permissions** tab. For the App, use **Add More Repos on GitHub** to pick the right account, then **Refresh access**. For a token, update or replace it. Then ask the agent to continue; Paperclip never replays the approved action on its own. **Error details** shows GitHub's own message |
| **Repository outside GitHub App access** appears on an action you approved, or the agent reports the App isn't installed on that organization | On the managed path, the Paperclip GitHub App isn't installed on that repository's organization or account, so refreshing access can't give it write permission there. When Paperclip already knows where the App is installed, it refuses a write that needs approval before posting an approval card, and tells the agent why | Post on GitHub directly, use a **Personal access token (advanced)** connection, or ask an administrator of that organization to install the Paperclip GitHub App, refresh access on the **Permissions** tab, and then ask the agent to try again. **Error details** shows GitHub's own message when there is one |
| **GitHub App installation suspended** appears on an action you approved | The Paperclip GitHub App installation for that account or organization is suspended | Ask an administrator to unsuspend it on GitHub, then select **Manage GitHub access** and **Refresh access** on the **Permissions** tab, and ask the agent to continue |
| *"You don't have permission to reconnect this identity."* | The identity belongs to another person or agent | Ask its owner, or use your own |
| Tool calls succeed but shell `git push` fails | The account's repository permissions, or branch protection | Check both on GitHub |
| Comments do not create tasks | The App is not installed on that repository, or the events are not selected | Install it there and confirm the two comment events |
| Webhook deliveries fail in GitHub | The webhook secret or URL does not match | Regenerate the secret in Paperclip and update the App |
| A conversation's task failed because the App needed reconnecting | The App's credentials stopped working mid-run | Reconnect the same App, then **Retry** the task. If comments were saved while it was down, the retry picks those up instead of repeating the older request |
| **Needs attention** | The token expired or the installation was removed | Select **Reconnect** |

## Limitations

The managed repository-tool path depends on Cloud enrollment. The review-bot path uses its own App. An instance with an HTTPS address and no Cloud connection creates that App directly. One on a local loopback address (`http://localhost`, `http://127.0.0.1`, or `http://[::1]`) with no Cloud connection is shown *"Paperclip Cloud receives GitHub events and securely delivers them to this instance."* with a **Connect Paperclip Cloud** button, and one on any other plain-HTTP address is refused with *"Use an enrolled HTTPS or local browser address"*. Both require appropriate GitHub repository access; review bots also have an enabled-repository subset in Paperclip. Paperclip cannot constrain shell Git or `gh` with per-action settings.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/github/)

- [Understanding GitHub PR review bots](understanding-github-review-bots.md)
- [Set up a GitHub review bot](github-review-bot-setup.md)

- [Set up the GitHub connector](github-setup.md)
- [GitHub Copilot](github-copilot.md) — run agents on your Copilot plan.
- [Connect an agent to a GitHub repo](../how-to/connect-agent-to-github.md)
- [Slack](slack.md) — the other mixed-purpose connector.
- [How connector access works](access-model.md)
- [Use separate accounts for people and agents](separate-accounts.md)
