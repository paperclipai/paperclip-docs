---
paperclip_version: v2026.1012.0
seo_title: Task Plan Decomposition
seo_description: See the machinery that turns an accepted plan into child tasks, and the guarantee it runs exactly once even across retries and interrupted runs.
---

# Task Plan Decomposition

When an agent's plan is accepted, Paperclip decomposes it into child tasks — and it guarantees that decomposition happens **exactly once**, even if the agent retries or a run is interrupted mid-creation. Most of the time you just see sub-tasks appear. The task's **Plan** tab lets you look underneath.

Below the plan document, a read-only **Plan decomposition** section shows, per accepted plan revision, how many child tasks were requested, how many were actually created, and which ones — so you can validate that sub-task creation behaved correctly.

## Why it exists

This section is a debugging and validation surface. The **Task Plan Decomposition** card on the Experimental page is candid about it: *"Intended for debugging and validating subtask creation behavior while the presentation is still being refined."* Check it when you're diagnosing questions like "did this plan create all its sub-tasks?", "did a retry double-create children?", or "is a decomposition still in flight?"

## Do you need the flag?

No. **Task Plan Decomposition** is still a card under **Paperclip Developer Mode** in **Settings → Experimental**, but its switch no longer changes anything: the **Plan** tab shows the history whether it's on or off.

## Reading the panel

Open a task whose accepted plan created sub-tasks, and open the **Plan** tab in its side panel. The **Plan decomposition** section sits below the plan document, with a count of accepted plan revisions. Each revision gets a card:

- A **status badge** — **Completed** (green check) or **In flight** (amber spinner) while children are still being created.
- **"Plan revision N"** and the creation progress — *"3 of 3 child tasks created"*.
- An **"Idempotent claim"** badge on completed records. This is the exactly-once guard: repeat attempts with the same fingerprint reuse this record instead of creating duplicate children.
- A metadata row — the owning agent, when the decomposition started and completed, and a link to the accepted **Plan document**.
- A chip for each created child task, linking to its detail page.

There's nothing to configure and nothing to click besides the links — the panel is purely informational.

> **Note:** the section only shows on tasks that actually have decomposition history. A task whose plan never spawned children doesn't show it.

See [Issues](../guides/day-to-day/issues.md#tabs-in-the-properties-panel-experimental) for the rest of what the Plan tab holds, including approving a plan from the panel.

## Where to go next

- [Work Modes](../guides/day-to-day/work-modes.md) — how plan-mode tasks produce plans that get accepted and decomposed.
- [Issues](../guides/day-to-day/issues.md) — sub-tasks, blockers, and the task detail page.
- [Experimental features overview](overview.md)
