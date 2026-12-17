---
paperclip_version: v2026.1207.0
seo_title: Todoist Connector
seo_description: Let agents read and update Todoist tasks. Account and project reach, shared project behaviour, restricting writes, a read test, and troubleshooting.
---

# Todoist

Agents can work with your Todoist tasks — finding them, reading details, and creating or completing them.

## Before you connect

- A Todoist account with the projects you want agents to use.
- For the token method, your Todoist API token.

## Connect Todoist

1. Open **Plugins**, select **Todoist**, then select **Connect**.
2. Read the access line above the main button. It says who the connection signs in as and which agents can use it. To pick a different identity, narrow the agents, or use another sign-in method, select **Change**.
3. Check how you'll authenticate. Setup starts on **Use an API token**. To sign in through the browser instead, select **Change** and choose **Sign in with Todoist**.
4. For the token method, copy your API token from Todoist's **Settings → Integrations → Developer**, paste it into **Your Todoist key**, and select **Connect**. The **Where do I find this?** link opens that Todoist page. For browser sign-in, approve access in Todoist.

For browser sign-in, Paperclip registers its client automatically, so there is nothing to configure in a developer console.

## Choose access

Reach is the Todoist account behind the token or sign-in. There is no project picker in Paperclip.

Shared projects are worth pausing on. A personal Todoist account often belongs to shared projects with a partner, a team, or a client. An agent with this connection can read and change tasks in all of them, and those changes appear to the other members as coming from you.

If that matters, either connect an account that belongs to fewer shared projects, or keep writes restricted.

Every discovered action starts **Allowed** when setup finishes. To restrict writes, set the create, update, and complete actions on the connection's **Permissions** tab, leaving reads **Allowed**. The two settings are not equivalent, and the difference matters here:

- **Off** is read-only. The agent cannot change your tasks at all.
- **Ask first** is not read-only. The agent can still change your tasks; it just has to wait for a person to approve each call. If you approve, the edit happens.

Choose **Off** if you want an agent that consults your task list and never edits it. Choose **Ask first** if you want it to propose edits you sign off on. See [Set action permissions](action-permissions.md).

> **Note:** Paperclip classes completing, updating, and rescheduling tasks as destructive actions. Treat completion as a change rather than a harmless acknowledgement.

After the first discovery, an action that Todoist adds or changes is held back instead of switching on, and agents can't call it until you turn it on from the connection's **Review** tab. See [What happens to a brand-new action](action-permissions.md#what-happens-to-a-brand-new-action).

A new connection also comes with suggested guidance for agents under **Agent instructions** on the **Permissions** tab, switched on. You can edit it or switch it off; see [Saved connection instructions](connection-instructions.md).

## Try it

```txt
What Todoist tasks are due today? List them with their projects. Do not complete or change anything.
```

Compare against Todoist. Reading today's tasks confirms the credential and the agent's permission without touching your task list.

> **Note:** Illustrative task, not a recorded test result.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| A project's tasks are missing | The authorizing account has not joined that shared project | Join it in Todoist; no reconnect needed |
| An agent changed a task in a shared project | Reach includes shared projects, and writes were allowed | Set writes to **Ask first**, or connect a more limited account |
| A recurring task moved unexpectedly | Completing a recurring task advances its recurrence | Adjust it in Todoist and restrict the completion action |
| A write is rejected | The account's role in a shared project does not permit it | Check the project's sharing settings in Todoist |
| Some fields are unavailable | Certain Todoist features are plan-gated | Check your Todoist plan |
| **Needs attention** | The grant was revoked | Select **Reconnect** |

Limitations: one Todoist account per connection. No project filter inside Paperclip. Shared projects come with the account.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/todoist/)

- [Linear](linear.md), [Jira](jira.md), [Asana](asana.md) — team work tracking rather than personal tasks.
- [Set action permissions](action-permissions.md)
- [How connector access works](access-model.md)
- [Todoist developer documentation](https://developer.todoist.com/)
