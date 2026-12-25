---
paperclip_version: v2026.1207.0
seo_title: Answer a Connector Review
seo_description: An agent hit an Ask-first action and is waiting. Allow the call once, allow future calls for the same action, or decline, and see what each choice does.
---

# Answer a connector review request

When an agent calls an action set to **Ask first**, the call stops and waits for a person. This is where you answer it.

## Find the waiting requests

Two places, same queue:

- **Reviews**, for everything across the company. Open **Plugins** in the sidebar and select **Reviews** at the top of the page. The page header reads how many requests are waiting, or *Nothing is waiting on you.*
- A connection's own **Review** tab, scoped to that one connection. Open **Plugins**, open the plugin, select the account's name or **Settings** on its row, then select **Review** next to **Permissions** at the top of the page.

While requests are waiting, the **Reviews** shortcut on the **Plugins** page shows the count instead of its name, such as **2 to review**, next to the logos of up to four of the plugins the requests came from. On a connection's **Review** tab, waiting requests are listed under **Waiting for your OK**.

The connection's **Review** tab shows a count while anything is waiting. The number is the count of pending action requests, plus one if any of the connection's actions are quarantined. It refreshes every 30 seconds, and an archived connection shows no count.

The API equivalent is:

```http
GET /api/companies/{companyId}/tools/action-requests?status=pending
```

## What a request shows you

On the **Reviews** page, a request tied to a question on a task shows that question as a card with **Deny** and **Allow once**. Every other request is a card that names the action, plus the app it runs in and the agent that asked when Paperclip knows them. It has **Decline** and **Allow once**. When **Always allow** is offered, it's in the card's **⋯** menu, or on a question card in the menu beside **Allow once**. It isn't offered for a destructive action. When a request without a question card came from a task, a link at the bottom of the card opens that task.

Review the action, connection, and request details shown in the card. The available details depend on the request type. If the preview does not establish what will change, inspect the task and ask the agent to clarify before approving.

A pending request linked to a task also has an **Arguments** section. Open it to read a redacted summary of the arguments. The hash that identifies those exact arguments stays behind **Copy audit hash**; if your browser blocks the clipboard, the button reads **Couldn’t copy** and the hash appears as text you can select. This helps when the preview leaves out something you care about, such as a date near the end of a proposal. The summary is cut off at 4,000 characters, so very long arguments can still be incomplete. Opening the section doesn't answer the request. If the details can't be shown, the card says **Request arguments are unavailable.**

The buttons on that task card are worded a little differently from the review queue: **Approve & run** is the same as **Allow once**, and **Always allow** sits in the menu beside it when it's offered.

## The three answers

| Answer | What happens |
| --- | --- |
| **Allow once** | Approves this stored call without creating a rule for future calls. A new call still needs approval unless another policy permits it. |
| **Always allow** | Approves this call and lets the same agent use the same action with **different arguments** on this connection, within the current project when present. Offered only for eligible requests, and not for destructive actions. |
| **Decline** | Rejects this request without running its action. The agent must change approach. |

Choose **Allow once** when you only intend to approve the specific request in front of you. **Always allow** is broader than remembering an identical set of arguments.

A destructive action also gets a linked approval. You answer both with one decision: approving the review request approves that linked approval too, and declining it rejects the linked approval if it's still open, so you don't have to decide it again separately.

### Who can answer

Only a person can answer a review; an agent can't approve or decline one. When the request came from a task, the same rules apply whether you answer on the task card or from the review queue:

- If the request is addressed to one person, only that person can answer it.
- If it came from a chat with an agent, only the person who owns that conversation can answer: anyone else is told *"Only the conversation owner can respond to chat interactions"*.
- If it came from someone's personal conversation, other people can't open it at all.

A request with no review card on a task can be answered by any member who can make changes in the company, as long as it's still waiting.

## Trust rules

A trust rule is a stored company tool policy created from one approval. It is not invisible: rules are listed under the company's tool policies with the selectors they match, and each one can be revoked.

Revoking a trust rule removes that allowance. Future calls are evaluated against the remaining policies, including **Ask first** where configured. It does not undo calls that already ran.

Prefer **Allow once** until you are comfortable authorizing that action with other arguments in the stated scope. A successful read or one harmless write does not establish that every later use is acceptable.

## What the agent experiences

An agent calling an Ask-first action does not get an error and does not get a result — it gets told approval is required, and it waits. Paperclip wakes the agent again when you answer.

Approval means approve and run: Paperclip attempts the stored call using its saved arguments. Approval is not proof that the provider operation succeeded; check the execution result. An agent should not re-issue the call after an approval; if the wake says it executed, that result is the result.

A declined request means the action did not happen. The agent is expected to change approach rather than retry the same call. If it retries anyway, it gets the same decline back and no new request opens.

Changed your mind after declining? Post a new comment on the task asking for the action again. When that comment wakes the agent on a new run, the same call can open a new **Ask first** review. Your earlier decline doesn't approve anything, so the call goes through your current action settings like any other. This only works when the person who declined is also the run's responsible user, the person the agent works for, and writes the comment: a later comment from someone else leaves the decline in place.

An ordinary request has no built-in time limit, so you can approve it later, even after the agent's run ended or the server restarted. It expires if the task closes. After expiry the task card reads **Expired**, and the agent has to make a fresh call to open a new request. In task chat, the card shows an **Expires** time only when the request has a deadline.

Routine sign-in upkeep doesn't spoil a request. When an OAuth app refreshes its tokens while a request waits, the request still matches what you reviewed, and approving it runs that exact call once. A real change does need a new review: different consent, permissions, credentials, or a changed action. Approving a request after one of those changes is refused with a message that names what changed, such as *The connected account, credentials, or permissions changed. A new review is required.* or *The tool definition changed. A new review is required.*, and the card doesn't offer to try again.

If the app needs you to sign in again after you approve, your approval is kept. The card reads **Approved · Sign-in needed** and *Your approval is saved. Reconnect the app to continue. Paperclip will check the account and action again before it runs.*, with a **Reconnect *app name*** button, such as **Reconnect GitHub**. Once you reconnect with the same authorization, the action continues by itself.

## If a request seems stuck

- **Denied — see Review for why** on a test call means the request was declined, not that the connector is broken.
- A request that never appears usually means the call never reached the gateway. Check the action is not **Off**, and that the agent is in the connection's allowed set.
- A connection in **Paused** state does not produce review requests, because agents cannot use it at all.

## Related

- [Set action permissions](action-permissions.md)
- [How connector access works](access-model.md)
- [Approvals](../guides/day-to-day/approvals.md)
- [Blocked inbox](../guides/day-to-day/blocked-inbox.md)
