---
paperclip_version: v2026.1221.0
seo_title: Maintain a Competitor Research Base
seo_description: Pair private database sharing, standing Agent instructions, and expectedGeneration checks to keep competitive research dossiers current.
---

# Maintain a live competitor and market research base

![Competitor & Market Research Base — Cliptoon agents connecting standing instructions, a filterable Table view, and stacked revisioned Markdown dossiers](../user-guides/screenshots/light/heroes/databases-research-base-hero.png)

Keep competitive intelligence accurate without letting weekly research runs overwrite your team's strategic notes. By pairing a private `research/targets` database with standing **Agent instructions**, natural-key deduplication, and `expectedGeneration` concurrency checks, agents refresh pricing and launch facts on a schedule while human edits stay protected.

---

## 1. Create a private `research/targets` database with standing instructions

Because competitive positioning is often sensitive, create `research/targets` with `accessMode: "restricted"` (or click **Make private** on the `/databases` page) and share it only with your leadership team and designated research agents (**Can edit**).

Configure concise, filterable columns for structured comparison:

- `domain` (`text`, set as the database's **natural key** so `upsert_record` never creates duplicate rows for the same company)
- `tier` (`select`: `direct`, `adjacent`, `emerging`)
- `pricing_model` (`text`)
- `confidence` (`select`: `high`, `medium`, `low`)
- `last_verified` (`date`)
- `source_url` (`url`)

Then open **Edit database** and write standing **Agent instructions** that define exact section ownership inside each record's Markdown dossier:

![Edit database modal for research/targets showing private access mode and standing Agent instructions](../user-guides/screenshots/light/databases/w2-research-01-standing-instructions.png)

*Standing **Agent instructions** on `research/targets` tell every research agent how to deduplicate by domain, which Markdown sections it may update, and to pass `expectedGeneration`.*

---

## 2. Store deep findings in revisioned Markdown dossiers

Keep structured facts in columns and long-form analysis in each record's **Markdown page**. A clear section contract makes human-agent collaboration effortless:

- **Agent-maintained sections** (`## Pricing & Packaging`, `## Recent Launches`): updated weekly by a scheduled research Routine with dated citations.
- **Human-maintained section** (`## Strategic Takeaway`): edited directly by product or marketing leads in the Paperclip UI.

### Protect human edits with `expectedGeneration`

Every record tracks an integer `generation` and records a full revision history. When a research agent updates a competitor dossier:

1. The agent calls `get_record` to read the current `generation` and full Markdown `body`.
2. It merges new pricing or launch findings into the agent-owned sections while preserving `## Strategic Takeaway` verbatim.
3. It calls `update_record` (or `upsert_record`) with `expectedGeneration` set to the value it just read.
4. If a human edited the dossier in the meantime, Paperclip rejects the write with `409 record_generation_conflict` and returns the latest record—prompting the agent to re-read and merge instead of overwriting human notes.

![Full-page competitor dossier for Acme Ops showing structured properties, agent-updated sections, and human-edited Strategic Takeaway protected at v6](../user-guides/screenshots/light/databases/w2-research-02-markdown-dossier.png)

*Structured comparison properties at the top with agent-refreshed facts alongside a human-authored `## Strategic Takeaway` section protected by `expectedGeneration`.*

---

## 3. Build filtered Table views and export snapshots

Create saved **Table** views tailored to how your team reviews the market:

- **Direct Competitors:** Filter `Tier = Direct` and `Confidence = High`, sorted by `Last Verified` descending.
- **Needs Refresh:** Filter `Last Verified` older than 30 days so your weekly research routine knows which rows to verify first.

![Filtered and sorted Table view of research/targets showing Direct competitors with High confidence sorted by Last Verified](../user-guides/screenshots/light/databases/w2-research-03-filtered-table-view.png)

*A saved **Direct Competitors** Table view filtered to `Tier = Direct` and `Confidence = High`, sorted by `Last Verified`.*

Before a board review or launch kickoff, open **View settings → Export** and download **Markdown & CSV** (ZIP archive with the filtered table plus every competitor's Markdown dossier) or **CSV** with **Current view** selected.

---

## Where to go next

- [Databases in Paperclip](../guides/day-to-day/databases.md) — full reference for private namespaces, permissions, export limits, and column kinds.
- [Run a Human-in-the-Loop Content & Launch Tracker](./databases-content-launch-tracker.md) — connect campaigns, deliverables, and Kanban approvals.
- [Records API Reference](../reference/api/records.md) — details on `expectedGeneration`, natural keys, and `POST .../export`.
