---
paperclip_version: v2026.1214.0
seo_title: Review Edits With Antigravity /plan Mode
seo_description: Prefix a Paperclip task comment with /plan so a Google Antigravity agent inspects your repo read-only and saves a Plan doc for approval.
---

# Review code changes before edits with Antigravity `/plan` mode

![Antigravity /plan Mode — Cliptoon agent inspecting a read-only Plan document before human approval](../user-guides/screenshots/light/heroes/antigravity-plan-mode-hero.png)

When you want a Google Antigravity agent to inspect a repository and propose an implementation approach before touching any file, start your task comment with `/plan`. Paperclip routes the turn in read-only **Plan mode**, saves the agent's proposal as a structured Paperclip Plan document, and waits for your explicit approval before the agent modifies the workspace.

This workflow keeps high-impact refactors, migrations, and cross-file changes reviewable up front without creating a separate planning issue.

---

## 1. Prerequisites

Before you start, confirm:

1. **Google Antigravity is connected and assigned to an agent.** On a self-hosted host (`darwin-arm64` Apple Silicon macOS or `linux-x64`), run `paperclipai runtime setup antigravity` once, then select **Google Antigravity** as the agent's harness and connect either **Antigravity sign-in** or a **Gemini API key**. On Paperclip Cloud deployments that offer Google Antigravity, the runtime is bundled in the Cloud image and needs no local setup. See [Google Antigravity](../reference/adapters/antigravity.md) for full setup instructions.
2. **The task is attached to a project with a repository workspace.** Isolated worktrees (when enabled on the project) give each task its own branch and working copy once you approve execution.
3. **You are working in a task thread (not a 1:1 agent chat).** The `/plan` slash prefix applies to task threads.

---

## 2. Triggering `/plan`

You have two ways to start a read-only planning turn in a task composer:

- **Prefix a comment with `/plan <request>`:** Sends the message immediately in Plan mode.
- **Type bare `/plan` (with no text or attachments) and press Enter:** Switches the composer chip into **Plan mode** without sending yet, so you can draft your request or add files first. You can also select **Plan mode** from the **+** menu or cycle modes with **Shift+Tab** or **⌘+.** (**Ctrl+.** on Windows and Linux).

Try a concrete prompt that names the scope and constraints you want checked:

```prompt
/plan Audit our OAuth callback handler for state-validation edge cases, list the exact files and tests you would update, and outline any migration or rollback risks before editing code.
```

Paperclip wakes the Antigravity agent in `planning` mode. During this turn, the agent reads files, searches the codebase, and checks git history without writing to the repository.

![Paperclip task composer with /plan mode active for a Google Antigravity agent before starting a read-only repository audit](../user-guides/screenshots/light/adapters/antigravity-plan-composer.png)

*Starting a read-only `/plan` turn in the task composer with `gemini-4-neon-high` and an isolated worktree.*

---

## 3. Reviewing the saved Plan document

When the planning turn finishes, the agent saves its proposal as a revisioned **Plan** document attached to the task, and Paperclip presents an approval card above the composer with **Approve plan** and **Request changes**.

![Google Antigravity inspecting a repository read-only in /plan mode and waiting for human approval on a structured Paperclip Plan document](../user-guides/screenshots/light/adapters/antigravity-plan-approval.png)

*Antigravity inspecting a repository read-only and waiting for human approval on a structured Plan document.*

What to check before approving:

- **File scope:** Confirm every file the agent plans to create or edit belongs in this change.
- **Assumptions and edge cases:** If anything is ambiguous or overly broad, click **Request changes** and reply with corrections. The agent revises the Plan document in a new read-only turn without modifying workspace files.
- **Explicit confirmation required:** Switching the composer chip back to **Auto** or posting another comment does **not** automatically approve a pending plan. Use the approval card's **Approve plan** action when you are ready for implementation.

> **If no plan was saved:** If an agent ends a Plan-mode turn without saving a new Plan document revision, Paperclip wakes it once to save the plan; if it still finishes without one, the task shows a recovery prompt so you can ask for the plan or switch out of Plan mode. See [Work modes](../guides/day-to-day/work-modes.md) for details.

---

## 4. Approving and executing in an isolated workspace

Click **Approve plan** on the approval card to authorize implementation.

Paperclip transitions the task from read-only planning to execution and wakes the Antigravity agent in the task's configured workspace:

- **Isolated worktree (recommended):** When project worktrees are enabled, edits stay isolated on the task's branch so your main checkout remains clean while the agent implements and runs tests.
- **Cloud sandbox:** On supported Paperclip Cloud environments, edits run inside the task's managed `linux-x64` sandbox.

The agent follows the exact approved Plan revision and reports progress in the task thread. You can click **Stop** at any time if you need to halt an in-progress run.

---

## 5. Verifying edits and token usage

After the implementation turn completes, verify both the code output and the run metadata directly in Paperclip:

1. **Inspect changed files and verification results** in the task thread summary, linked PR, or workspace diff.
2. **Open the run inspector** on the task to review the exact model receipt (for example, `gemini-4-neon-high` or `gemini-3.8-flash-high`), tool call timeline, and per-turn token usage.
3. **Follow up in Auto or Plan mode** as needed — you can run another `/plan` turn on the same task before starting a second phase of edits.

![Paperclip run inspector showing the completed Antigravity execution turn with gemini-4-neon-high model receipt, token usage, tool calls, and test results](../user-guides/screenshots/light/adapters/antigravity-plan-run-inspector.png)

*Verifying the exact `gemini-4-neon-high` model receipt, token counts, changed files, and test output in the run inspector after approving the plan.*

---

## 6. Guardrails and limitations

Keep these runtime boundaries in mind when using Google Antigravity with `/plan`:

- **Per-turn execution only (`lifecycleMode: "per_turn"`):** Google Antigravity runs one turn at a time and does not support warm session reuse, including on warm plugin environments (Paperclip Computer, Daytona, and Unikraft). Each planning turn and the subsequent implementation turn run as clean, separate turns anchored to the saved Plan document.
- **Session recovery is `unverified`:** Live ACP `session/load` resume is not verified against the pinned `1.5.2` server, so the capability profile keeps `recovery: unverified`. If a turn is interrupted or hits a transient Google `503` overload after retries exhaust, use **Retry** to continue cleanly in a fresh replacement turn with the same workspace and saved Plan document.
- **`/swarm` is not supported in Plan or Ask mode:** Paperclip refuses experimental local-only `/swarm` requests in Plan mode, Ask mode, chats, Cloud/remote environments, or with Gemini API keys.
- **Supported self-hosted platforms:** Local self-hosted execution is supported and verified on `darwin-arm64` (Apple Silicon macOS) and `linux-x64` (`darwin-x64` is unsupported; `linux-arm64` is statically verified only).

---

## Related Guides

- [Google Antigravity Harness Reference](../reference/adapters/antigravity.md)
- [Choose Google Sign-In vs Gemini API Key and Thinking Levels for Antigravity](./antigravity-auth-and-models.md)
- [Task Work Modes: Auto, Plan, and Ask](../guides/day-to-day/work-modes.md)
