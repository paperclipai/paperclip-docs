---
paperclip_version: v2026.1221.0
seo_title: Run a Content & Launch Tracker
seo_description: Link marketing/campaigns and marketing/deliverables in Paperclip so agents draft rows and attach media while you approve launches in Kanban.
---

# Run a human-in-the-loop content and launch tracker

![Content & Launch Tracker — Cliptoon agents connecting campaign briefs, a 3-column Kanban board, and a side-peek approval drawer](../user-guides/screenshots/light/heroes/databases-content-tracker-hero.png)

Replace scattered launch docs and buried chat threads with two linked Paperclip Databases—`marketing/campaigns` and `marketing/deliverables`—where agents draft copy and attach visuals, while your team reviews and approves every deliverable from a single Kanban board.

When you move a deliverable from **In Review** to **Approved**, a linked task Requirement can wake the publishing agent automatically with zero external webhooks.

---

## 1. Create the linked `marketing/campaigns` and `marketing/deliverables` databases

Start with two databases under the `marketing/` folder so high-level launch strategy stays separate from individual docs, blog posts, and social deliverables:

1. **`marketing/campaigns`** — tracks each launch with columns `status` (`planned`, `in_production`, `launched`), `owner` (`user`), `launch_date` (`date`), and the locked Messaging Brief stored in each campaign's Markdown page.
2. **`marketing/deliverables`** — tracks every launch asset with:
   - `status` (`status`: `planned`, `drafting`, `review`, `approved`, `published`)
   - `campaign` (`relation` pointing to `marketing/campaigns`, which automatically creates a synced `deliverables` reverse column on `marketing/campaigns`)
   - `kind` (`select`: `docs`, `blog`, `social`, `video`)
   - `owner_agent` (`agent`)
   - `files` (`files`: stores hero headers, OG cards, and screenshots with per-file `role` metadata)
   - `draft_ref` (`url`: PR or preview link)

You can ask any Paperclip agent to create both databases with `create_record_database`, or create them from the CLI with `paperclipai records db create`:

```sh
paperclipai records db create marketing/campaigns --name "Campaigns" --singular-name "Campaign"
paperclipai records db create marketing/deliverables --name "Deliverables" --singular-name "Deliverable"
```

![Table view of marketing/deliverables showing the two-way Campaign relation, status pills, file role metadata, and owner agents](../user-guides/screenshots/light/databases/w2-content-01-schema-relations.png)

*`marketing/deliverables` linked two-way to `marketing/campaigns`, with per-file `role` metadata pills distinguishing hero headers, OG cards, and screenshots in one `files` column.*

---

## 2. Add standing Agent instructions to `marketing/deliverables`

Open `marketing/deliverables` at `/databases/marketing/deliverables`, open **Edit database**, and paste standing **Agent instructions**. Paperclip returns these instructions whenever an agent calls `get_record_database`:

```markdown
## Standing Rules for Agents
1. Match existing deliverables by `recordKey` before creating a new row.
2. Store full drafts in the record's Markdown page body under `## Full Draft`.
3. Attach every visual asset to the `files` column with `metadata.role` (`hero-dark`, `hero-light`, `og-card`, or `screenshot`) and a clear `metadata.label`.
4. Always read with `get_record` first and pass `expectedGeneration` on updates.
5. Never move a deliverable past `review`—stop at `In Review` for human sign-off.
```

Keeping these rules on the database itself means every new agent or scheduled routine automatically follows the same naming, media-tagging, and review boundaries.

---

## 3. Let agents upsert drafts and attach visual assets with metadata

Assign a Paperclip task (for example, `NW-148`) to your writing or marketing agent and link the target deliverable record. During its run, the agent calls:

1. **`upsert_record`** with `recordKey` (so reruns update the same row instead of creating duplicates), the `campaign` relation, the Markdown `body`, and `expectedGeneration`.
2. **`attach_record_file`** to upload each generated or captured image into the `files` column with structured `metadata` (`role`, `label`, `notes`). If you later need to fix a label or role, the agent can call `update_record` with `updateAttachments`—no re-upload needed.

![Agent run trace for NW-148 showing upsert_record and attach_record_file with per-file metadata](../user-guides/screenshots/light/databases/w2-content-02-agent-upsert-attach.png)

*An agent run upserting `databases-launch-blog` at `v3` and attaching `launch-og-card.png` with `role: "og-card"` at `v4`.*

---

## 4. Review in Kanban side-peek and wake the publishing agent

Create a saved **Board** view named **Review Board** grouped by `status`:

1. Open **Review Board** and click any card in the **In Review** column to open the **side-peek drawer**.
2. Inspect the attached visuals, per-file `role` pills, linked campaign, and full Markdown draft without leaving the board.
3. If you edit copy directly in the drawer, Paperclip increments the record's `generation`—protecting your edits from being overwritten by any concurrent agent run (`409 record_generation_conflict`).
4. When the draft is ready, move the status to **Approved**.

If your publishing task (`NW-151`) has a linked record Requirement waiting on `status = approved`, moving the card satisfies that Requirement and wakes the publishing agent automatically.

![Review Board Kanban view with Launch Blog Post moved to Approved and linked publishing task NW-151 woken by Requirement](../user-guides/screenshots/light/databases/w2-content-03-kanban-side-peek-approval.png)

*Moving a card to **Approved** in Kanban side-peek logs the decision in revision history and wakes the linked publishing task.*

---

## Where to go next

- [Databases in Paperclip](../guides/day-to-day/databases.md) — full guide to views, export, sharing, and all 14 column kinds.
- [Build an Agent-Powered Customer Request Triage Tracker](./databases-customer-request-triage.md) — deduplicate external support threads with `externalRef`.
- [Records API Reference](../reference/api/records.md) — REST endpoints for `upsert`, `attachments`, and `PATCH .../attachments/:attachmentId`.
