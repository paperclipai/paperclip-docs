---
paperclip_version: v2026.1221.0
seo_title: Build a Customer Request Triage Tracker
seo_description: Mirror support threads and GitHub issues into support/requests using externalRef deduplication and link confirmed bugs to Paperclip fix tasks.
---

# Build an agent-powered customer request triage tracker

![Customer Request Triage Tracker — Cliptoon agents merging incoming support threads into a deduplicated table row linked to a fix task](../user-guides/screenshots/light/heroes/databases-request-triage-hero.png)

Stop losing recurring customer bugs across support threads and chat channels. By storing customer requests in a `support/requests` database with `externalRef` deduplication, a recurring triage routine can ingest new reports, increment affected-customer counts without creating duplicate rows, and link confirmed bugs directly to engineering tasks.

---

## 1. Define the `support/requests` database schema

Create a `support/requests` database at `/databases/support/requests` with typed columns that make triage fast to filter and prioritize:

| Column key | Kind | Purpose |
| --- | --- | --- |
| `status` | `status` | `new`, `triaged`, `linked_to_fix`, `resolved`, `wont_fix` |
| `severity` | `select` | `high`, `medium`, `low` |
| `report_count` | `number` (`integer`) | Number of unique customers reporting the issue |
| `category` | `select` | `export`, `permissions`, `api`, `ui`, `billing` |
| `owner` | `user` | Human triage lead or engineer |
| `screenshots` | `files` | Sanitized reproduction captures with `role` metadata |

Add standing **Agent instructions** under **Edit database** telling triage agents to always pass `externalRef` (for example, `plain:thread:<id>` or `github:issue:<number>`), never create duplicate rows for an existing thread, and capture reproduction steps in the Markdown page body.

![Table view of support/requests showing Status, Severity, Report Count, externalRef, and Linked Tasks](../user-guides/screenshots/light/databases/w2-triage-01-support-requests-table.png)

*The `support/requests` Triage Queue table brings together support threads and GitHub issues with report counts and linked engineering tasks.*

---

## 2. Deduplicate incoming reports with `externalRef`

Paperclip Databases work additively alongside your existing support or issue tracker (such as Plain, Linear, or GitHub) using the record's built-in `externalRef` field:

```json
{
  "provider": "plain",
  "objectType": "thread",
  "externalId": "th_8841",
  "url": "https://app.plain.com/workspace/northwind/thread/th_8841"
}
```

When a recurring [Routine](../guides/projects-workflow/routines.md) runs your triage agent, the agent calls `upsert_record` with that `externalRef`. Paperclip checks for an existing active record matching `(provider, objectType, externalId)` before creating anything:

- **First time seen:** Paperclip creates a new row (`201`, `created: true`).
- **Already tracked:** Paperclip updates the existing row (`200`, `created: false`) so the agent can increment `report_count` and append new customer context without creating duplicates.

![Triage Bot run trace calling upsert_record on support/requests with externalRef and matching the existing row](../user-guides/screenshots/light/databases/w2-triage-02-externalref-dedup-trace.png)

*Calling `upsert_record` with `externalRef` matches the existing row (`created: false`) and increments `report_count` cleanly.*

You can also mirror records from external scripts or CI jobs using the CLI:

```sh
paperclipai records upsert support/requests \
  --title "Export ZIP skips >25 MiB video without toast" \
  --external-ref "plain:thread:th_8841@https://app.plain.com/workspace/northwind/thread/th_8841" \
  --set severity=high \
  --set report_count=7
```

---

## 3. Link confirmed bugs to engineering tasks and triage on a Kanban board

Once a request is confirmed and prioritized:

1. Create an engineering fix task (for example, `NW-209`) or open the record's side-peek drawer and click **Link task**.
2. Link the task with relationship `work` (or `origin` if the request spawned the task). From the CLI or Runner tools, agents can link tasks directly via `update_record` or `paperclipai records link`:

```sh
paperclipai records link support/requests <record-key-or-id> --task NW-209 --relationship work
```

3. When the assigned engineer or coding agent starts `NW-209`, calling `query_records` with `{}` returns every linked `support/requests` record—complete with reproduction steps, customer count, and attached files—so they never have to hunt through support threads for context.

![Record detail view for a triaged bug showing linked engineering task NW-209 and Markdown reproduction notes](../user-guides/screenshots/light/databases/w2-triage-03-linked-fix-task.png)

*Linking engineering task `NW-209` (`work`) directly to the customer request keeps reproduction notes and status in sync.*

---

## 4. Keep triage views clean and exportable

- Add a saved **Board** view grouped by `status` (**New** → **Triaged** → **Linked to Fix** → **Resolved**) for weekly triage reviews.
- Use **Filter** (for example, `Severity = High` and `Status != Resolved`) and **Export → CSV** with **Current view** whenever you need a quick snapshot for product planning.

---

## Where to go next

- [Databases in Paperclip](../guides/day-to-day/databases.md) — full guide to routes, views, permissions, and exports.
- [Maintain a Live Competitor & Market Research Base](./databases-competitor-research-base.md) — protect human edits with `expectedGeneration`.
- [Record Database CLI Commands](../reference/cli/records.md) — scripting `upsert`, `link`, and `for-task`.
