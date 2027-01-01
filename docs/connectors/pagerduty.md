---
paperclip_version: v2026.1221.0
seo_title: PagerDuty Connector
seo_description: Let agents read PagerDuty incidents, services, and schedules. Choosing the right service region, token scope, a safe read test, and troubleshooting.
---

# PagerDuty

Agents can work with PagerDuty incidents, services, schedules, and on-call information — useful for letting an agent summarize an incident or check who is on call.

## Choose your region first

PagerDuty hosts accounts in separate service regions, and they are different endpoints with no cross-region access. Pick the one that hosts your account:

| Option | Use it when |
| --- | --- |
| **US service region** | The PagerDuty account is hosted in the US |
| **EU service region** | The PagerDuty account is hosted in the EU |

Choosing the wrong region is the most common setup failure, and it does not look like a region problem: authentication simply fails, or the account appears empty. If you are unsure, check the domain you use to sign in to PagerDuty.

## Before you connect

- A PagerDuty account, and a PagerDuty API key from it.
- Confirmation of which region hosts the account.

Paperclip can't increase an existing key's permissions, so decide what agents should be able to do before you create the key.

## Connect PagerDuty

1. Open **Plugins**, select **PagerDuty**, then select **Connect**.
2. Read the access line above the main button. It says who the connection signs in as and which agents can use it. To pick a different identity, narrow the agents, or use another sign-in method, select **Change**.
3. Check the service region. To switch between **US service region** and **EU service region**, select **Change**.
4. Paste the key into **Your PagerDuty key**, then select **Connect**.

### Which PagerDuty key to create

The setup screen asks for a PagerDuty API key. As the note under the field says, incident and on-call changes need a full-access API key and role access, so create a key with read and write permissions if agents should make those changes. Paperclip can't increase an existing key's permissions afterwards.

PagerDuty's own reference is the [PagerDuty MCP server documentation](https://support.pagerduty.com/main/docs/pagerduty-mcp-server).

## Choose access

Reach is the key's: agents get what the key can access in PagerDuty. There is no service or team picker in Paperclip.

Incident operations are consequential in a way that is easy to underestimate. Acknowledging or resolving an incident changes who gets paged and stops escalation — during a real outage that has immediate human consequences.

> **Warning:** Keep incident mutations — acknowledge, resolve, reassign, and anything that creates or triggers an incident — on **Ask first** or **Off**. An agent resolving an incident it did not understand silently ends an escalation.

Reads are safe to leave **Allowed**. See [Set action permissions](action-permissions.md).

Every discovered action starts **Allowed** when setup finishes. That includes incident and on-call changes, so set them before an agent starts working.

After the first discovery, an action that PagerDuty adds or changes is held back instead of switching on, and agents can't call it until you turn it on from the connection's **Review** tab. See [What happens to a brand-new action](action-permissions.md#what-happens-to-a-brand-new-action).

A new connection also comes with suggested guidance for agents under **Agent instructions** on the **Permissions** tab, switched on. You can edit it or switch it off; see [Saved connection instructions](connection-instructions.md).

## Try it

```txt
Show me the most recent PagerDuty incident and tell me its status, service, and who it is assigned to. Do not acknowledge or resolve anything.
```

Compare against PagerDuty. Reading an existing incident confirms the token, the region, and the agent's permission without paging anyone or interfering with an escalation.

Do not verify by creating a test incident — that pages whoever is on call.

> **Note:** Illustrative task, not a recorded test result.

## Troubleshooting and limitations

| Problem | Likely cause | Fix |
| --- | --- | --- |
| A write action is refused | The key lacks write permission or role access | Create a full-access key with read and write permissions; Paperclip can't increase an existing key's permissions |
| An incident was resolved unexpectedly | A mutation was set to **Allowed** | Re-open it in PagerDuty and tighten the action settings |
| **Needs attention** | The token was revoked | Issue a new token and reconnect |

Limitations: one account and one region per connection. No service or team filter inside Paperclip. PagerDuty's API rate limits apply.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/pagerduty/)

- [Sentry](sentry.md) — error tracking, often used alongside incident response.
- [Set action permissions](action-permissions.md)
- [Answer a connector review request](review-requests.md)
- [PagerDuty MCP server documentation](https://support.pagerduty.com/main/docs/pagerduty-mcp-server)
