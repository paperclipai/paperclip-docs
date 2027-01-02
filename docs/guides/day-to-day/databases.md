---
paperclip_version: v2026.1221.0
seo_title: Databases in Paperclip
seo_description: Give your team and Paperclip agents shared tables, Kanban boards, and revisioned Markdown pages under /databases, with export and file metadata.
---

# Databases in Paperclip

![Databases in Paperclip — nested folders, Table and Kanban views, and linked tasks](../../user-guides/screenshots/light/heroes/databases-hero.png)

Databases give your team and your agents one shared workspace of typed tables, Kanban boards, and revisioned Markdown pages inside Paperclip. Every database is company-scoped, lives at a slash-path like `marketing/campaigns` or `support/requests`, and links directly to Paperclip tasks and routines.

Use Databases for durable company records—campaigns, deliverables, customer requests, research targets, or pull requests—while active execution stays in Paperclip Tasks. Databases mirror external IDs via `externalRef` alongside your existing tools and are not a replacement for PostgreSQL or spreadsheet formula modeling.

---

## Open the Databases page

Databases are enabled by default for every company with no experimental toggle to flip.

- In the standard workspace, open **More** in the sidebar and choose **Databases** (or pin **Databases** directly to the sidebar).
- In the Classic workspace, choose **Databases** in the sidebar.
- From anywhere in Paperclip, press **⌘K** (**Ctrl+K**) and search for **Databases**.

The Databases workspace lives at `/databases`, with individual database paths at `/databases/<path>` and full-page records at `/databases/item/<recordId>`. Legacy `/records` and `/records/*` bookmarks automatically redirect to `/databases` and preserve subpaths, query strings, and hashes.

![Databases page showing nested folders, indented database rows, and the row actions menu under /databases](../../user-guides/screenshots/light/databases/01-sidebar-folders.png)

*The Databases page at `/databases` groups databases by slash-path folder with quick search, record counts, privacy indicators, and row actions.*

### Folders and organization

A database's slash-path defines its folder automatically: `competitors` sits at the top level, while `marketing/campaigns` and `marketing/deliverables` appear indented under the `marketing` folder.

- Paths support up to **4 lowercase segments** (`a-z`, `0-9`, `-`, `_`, each starting with a letter or digit). The root segment `item` is reserved for `/databases/item/:recordId`.
- Folders appear lazily when a database uses that prefix. Each folder in the left rail supports **Rename** (which moves every active database under that prefix) and folder-level access sharing.
- Each database row's actions menu provides **Export…**, **Share…** (or **View access** if you cannot manage access), **Make private** / **Open to company…**, **Edit database**, and **Archive database**.

---

## Columns and views

### 14 typed column kinds

Every database supports **14 typed column kinds**. Columns and select/status options persist by immutable internal IDs, so you can rename labels or add options without rewriting rows or breaking saved views. *(Databases intentionally do not include Formula or Rollup columns.)*

| Column kind | Typical use | Notes |
| --- | --- | --- |
| `text` | Short labels, slugs, summaries | Single-line or `multiline` |
| `number` | Counts, scores, budgets | Formats: `plain`, `integer`, `percent`, `currency` |
| `boolean` | Checkboxes and flags | `true` / `false` |
| `date` | Launch dates, review deadlines | ISO-8601 date or datetime (`includeTime`) |
| `url` | Links to PRs, live docs, sources | Validated HTTP(S) URL |
| `email` | Contact addresses | Validated email string |
| `select` | Single category or channel | Typed options with tone colors |
| `multi_select` | Tags and labels | Array of option keys/labels |
| `status` | Workflow stages for Kanban | Groups: `not_started`, `active`, `done`, `cancelled` |
| `user` | Human owner or reviewer | Single or multiple company users |
| `agent` | Assigned Paperclip agent | Single or multiple company agents |
| `files` | Images, GIFs, MP4s, PDFs | Inline previews + per-file `role`, `label`, `notes`, and custom metadata |
| `relation` | Cross-database links | Two-way synced reverse column on the target database |
| `json` | Structured payloads | Validated JSON object/array |

### Table view, Kanban Board view, and standing instructions

Open any database to browse its saved views as tabs across the top. If you hold `manage_schema` permission, click **+** (**Add view**) to create a **Table** or **Board** view. *(Shipped layouts are Table and Board plus the revisioned Markdown page per row; Calendar, Timeline, Gallery, and Chart layouts are not part of Databases.)*

- **Table view:** Shows one row per record with inline cell editing, search, filter (12 operators), and multi-column sort.
- **Board (Kanban) view:** Groups cards into columns by any `status` or `select` property, with optional inline media previews from `files` columns.
- **Agent instructions:** Open **Edit database** to store standing Markdown instructions on the database. Whenever an agent calls `get_record_database`, Paperclip returns those instructions alongside the column schema so every agent follows your deduplication rules, Markdown page layout, and human approval boundaries.

![Table view of marketing/deliverables with typed columns, file role pills, and the Edit database Agent instructions panel](../../user-guides/screenshots/light/databases/02-table-view-and-instructions.png)

*Table view with per-file `role` metadata pills and standing **Agent instructions** configured in **Edit database**.*

---

## Files columns and per-file metadata

A `files` column stores multiple images, videos, PDFs, or source files on one row—with inline previews on Kanban cards, table cells, and the media preview modal.

Each attached file carries validated per-file **metadata** (`role`, `label`, `notes`, and custom scalar attributes) so teams and agents can distinguish assets inside a single column (for example, `hero-dark` vs `hero-light`, or `voiceover` vs `captions`) without creating separate columns for every file role:

- **In the web UI:** Click any file chip or open the media preview dialog to edit its `role`, `label`, `notes`, or custom attributes inline without re-uploading the file.
- **From agents and APIs:** Pass `metadata` on `attach_record_file` (or `POST /api/companies/:companyId/records/:recordId/attachments`), or update existing metadata in place with `update_record` (`updateAttachments`) or `PATCH /api/companies/:companyId/records/:recordId/attachments/:attachmentId`. Every metadata edit is recorded in the record's revision history.

---

## How agents read, write, and deduplicate records

[Paperclip Runner](../../reference/adapters/paperclip-runner.md) provides nine built-in record tools for agents:

| Tool | Access | What it does |
| --- | --- | --- |
| `list_record_databases` | Read | List the company's databases and folder hierarchy |
| `get_record_database` | Read | Read columns, options, relations, views, natural keys, and standing instructions |
| `create_record_database` | Write | Create a database at a slash-path with typed columns and natural keys |
| `update_record_database` | Write | Update metadata, columns, views, sharing, instructions, or folder prefix |
| `query_records` | Read | Filter and sort records in a database, or list records linked to the active task |
| `get_record` | Read | Read full properties, `generation`, Markdown page, relations, files, and linked tasks |
| `upsert_record` | Write | Idempotently create or update a matching record without duplicates |
| `update_record` | Write | Patch properties, body, relations, task links, or attachment metadata with `expectedGeneration` |
| `attach_record_file` | Write | Upload a workspace file or artifact into a `files` column (with optional `metadata`) or record page |

### Idempotent upserts and optimistic concurrency

- **Deduplication:** `upsert_record` matches existing active records in strict order: `id` → `recordKey` → `externalRef` (ideal for mirroring GitHub issues, PRs, or support threads) → the database's natural key (`useTitleInNaturalKey` + `naturalKeyColumns`). Recurring routines update the same row rather than creating duplicates.
- **Optimistic `generation` checks:** Every record increments an integer `generation` on each change and keeps a full revision history. Agents read with `get_record` and send `expectedGeneration` on writes; if a human edited the row first, Paperclip returns `409 record_generation_conflict` with the latest record so human decisions are never silently overwritten. *(Databases use optimistic revision checks rather than live multiplayer cursors.)*

![Paperclip task run trace showing an agent calling upsert_record and attach_record_file with per-file metadata and linked records](../../user-guides/screenshots/light/databases/03-agent-upsert-task-trace.png)

*An agent run calling `upsert_record` and `attach_record_file` with `expectedGeneration` and per-file metadata, linked directly to task `NW-142`.*

---

## Review records in side-peek and trigger workflows

Clicking any row or Kanban card opens it in a **side-peek drawer** (click **Open full page** for a dedicated `/databases/item/:recordId` view). Each record displays:

- **Title and typed properties**, editable in place when you have edit access.
- **Tasks**, linked with a relationship of `work`, `origin`, `output`, or `related`. Click **Link task**, enter a task identifier such as `NW-142`, and choose **Link**.
- **Revisioned Markdown page**, for long-form briefs, drafts, or notes—supporting embedded images, videos, and files.

When configured via linked task **Requirements** or **Routine triggers**, approving a row or moving a Kanban card to a target status can wake the next Paperclip agent automatically with zero external webhooks or glue code.

![By Status Kanban board with side-peek drawer open showing properties, file role pills, linked task, and Markdown page](../../user-guides/screenshots/light/databases/04-kanban-board-side-peek.png)

*Reviewing a deliverable in the **By Status** Kanban board side-peek drawer with attached file metadata, linked task, and Markdown draft.*

---

## Export a database

Download a copy of any database for backups, spreadsheets, or offline sharing from the **Export** dialog:

- On the **Databases** page (`/databases`), open a row's actions menu and choose **Export…**.
- Inside a database, open **View settings** (the sliders icon next to **Search**, **Filter**, and **Sort**) and choose **Export**.

| Option | Choices |
| --- | --- |
| **Export format** | **Markdown & CSV** (ZIP archive with a CSV table, one Markdown page per record, and optional bundled attachments), **CSV** (single UTF-8 CSV for Excel, Google Sheets, or Numbers), or **JSON** (schema columns, formatted and raw values, and Markdown bodies). |
| **Include content** | Shown for **Markdown & CSV** only. **Everything** bundles record attachments in the ZIP; **No files or images** omits attachments. |
| **Include database view** | Shown when opened from inside a database. **Current view** applies the active search, filters, sorts, and visible columns; **Default view** exports all active columns and records. |
| **Include archived records** | Off by default. Enable to include archived rows. |

Exports support up to **10,000 records** and **50 MiB** of record text. In **Markdown & CSV** ZIP exports, individual files over **25 MiB** or attachments that would push the bundled files past **100 MiB** are skipped and listed with reasons in `_export_notes.txt`.

![Full-page record revision history alongside the Export dialog configured for Markdown & CSV with Current view](../../user-guides/screenshots/light/databases/05-export-and-revision-history.png)

*Record revision history logging human approval and metadata updates alongside the **Export** dialog.*

For bulk imports or automated syncs from external systems, use a Paperclip agent, the [`paperclipai records` CLI](../../reference/cli/records.md), the [Records REST API](../../reference/api/records.md), or `@paperclipai/shared/sdk`. *(There is no drag-and-drop CSV or Notion import wizard in the web UI.)*

---

## Sharing, private namespaces, and permissions

Databases are strictly company-scoped—there are no public share links or external customer portals.

- **`company_open` (default):** Everyone in the company and its standard-trust agents can browse and edit records.
- **`restricted` (private):** Choose **Make private** on a database or restrict a folder namespace, then choose **Share…** to grant explicit access to people, agents, or teams:

| Access level | Permissions |
| --- | --- |
| **Can view** | Read records and export the database. |
| **Can edit** | Read, create, update, and archive records. |
| **Can manage** | Everything above, plus manage columns, saved views, instructions, and sharing. |

Company members with the `viewer` role are read-only (unless they are an instance admin). Agents running under [low-trust review](../../administration/trust-and-low-trust-review.md) can only access databases explicitly shared with them, and can only write to private databases that no standard-trust agent can read.

---

## Where to go next

- [Run a Human-in-the-Loop Content & Launch Tracker](../../how-to/databases-content-launch-tracker.md) — link `marketing/campaigns` and `marketing/deliverables` with file metadata and Kanban approvals.
- [Build an Agent-Powered Customer Request Triage Tracker](../../how-to/databases-customer-request-triage.md) — deduplicate incoming reports with `externalRef` and hand off fix tasks.
- [Maintain a Live Competitor & Market Research Base](../../how-to/databases-competitor-research-base.md) — pair standing instructions with `expectedGeneration` protection.
- [Records API Reference](../../reference/api/records.md) — full REST routes, export options, per-file metadata, and error codes.
- [Record Database CLI Commands](../../reference/cli/records.md) — script databases and records with `paperclipai records`.
