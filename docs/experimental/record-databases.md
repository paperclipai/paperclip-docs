---
paperclip_version: v2026.1221.0
seo_title: Record Databases (Experimental)
seo_description: Turn on Record Databases, browse the typed tables your agents keep under /records, switch between Table and Board views, and share a database.
---

# Record Databases

Some work produces lists, not prose: the competitors an agent is tracking, the search queries it targets, the blog posts it has drafted and where each one stands. A comment thread is a poor home for that. Record Databases give your company typed tables for it: each database has columns, each row is a record, and each record can carry its own Markdown page, files, links to other records, and links to tasks.

Agents create and fill these databases; the web UI lets you browse, edit, and share what they keep.

> **Experimental.** Record Databases sit behind an instance experimental setting, off by default. The app's warning applies: experimental features may change, break, or be removed without notice.

## Turn it on

1. Open **Settings → Experimental**.
2. Turn on **Record Databases** — *"Browse and edit structured company records in typed databases with lazy slash-path folders, Table and Board views, two-way relations, files & media, linked tasks, and Markdown document bodies."*

Once it's on, the card shows an **Open Databases** button that takes you to the databases page at `/records`.

The card's footnote says what turning it off does: *"Turning this off hides the Databases web UI routes; agent APIs, CLI commands, and existing database and record data remain active."* While it's off, opening a `/records` address sends you to the company home page instead.

## The Databases page

The page is titled **Databases**. On the left, a folder rail starts with **All databases** and lists the folders your databases live in. A database's path works like a file path: `competitors` sits at the top level, and `aeo/competitors` sits in an `aeo` folder. Folders aren't created separately; they appear when a database's path puts one there. Each folder in the rail has a **Rename** action, which moves every database under it to the new folder name.

On the right, search with **Search databases…** and read the table:

| Column | What it shows |
| --- | --- |
| **Database** | The database name, its description, and a lock icon if the database is private. Click the name to open it. |
| **Records** | How many records it holds. |
| **Updated** | When it last changed. |

The row's actions menu has **Export…** (see [Export a database](#export-a-database)) and **Share…**, or **View access** if you can't manage the database. If you can manage it, the menu also has **Make private** or **Open to company…**, **Edit database**, and **Archive database**. **Edit database** lets you change the **Name**, **Folder**, **Description**, and **Agent instructions**.

There's no button for creating a database here. Until an agent creates one, the page shows **No databases yet** — *"Databases appear here when agents create them."*

## Inside a database

Open a database to see its records. Across the top you'll find the database's saved views as tabs. If you can manage the database, the **+** button (**Add view**) next to them opens **New view**, which asks for a **Name**, a **Layout** — **Table** or **Board** — and, for a board, the column to **Group by**. On the right, the **Search**, **Filter**, and **Sort** icons narrow and order the records you see.

- **Table** shows one row per record, with a column per property. If you have edit access, you can change a cell in place.
- **Board** groups records into columns by a Status or Select property. A database without one shows *"This database has no Status or Select property to group a board."* with a **Switch to Table view** button.

In Table view, an empty database says **No records yet** — *"Records appear here as agents add them."*

## Export a database

To take a copy of a database out of Paperclip, for a spreadsheet, a backup, or to share offline, open the **Export** dialog. There are two ways in:

- On the **Databases** page, open the row's actions menu and choose **Export…**.
- Inside a database, open **View settings** (the sliders icon next to **Search**, **Filter**, and **Sort**) and choose **Export**.

The dialog offers these options:

| Option | Choices |
| --- | --- |
| **Export format** | **Markdown & CSV** — *"ZIP archive with a CSV table, one Markdown page per record, and optional attachments."* **CSV** — *"Single UTF-8 CSV file ready for Excel, Google Sheets, or Numbers."* **JSON** — *"Structured JSON file with schema columns, formatted values, and record pages."* |
| **Include content** | Shown for **Markdown & CSV** only. **Everything** adds the records' files to the ZIP; **No files or images** leaves them out. |
| **Include database view** | Shown only when you open the dialog from inside a database. **Current view** exports what the view you're looking at shows: its search, filters, sort order, and visible columns. **Default view** *"Exports all records and columns, ignoring view filters."* |
| **Include archived records** | Off by default. Turn it on to include records that have been archived. |

Choose **Export** and the file downloads to your computer. A message names the file and says how many records were downloaded.

A few limits apply. An export holds at most 10,000 records and 50 MiB of record text; past either, the dialog asks you to apply filters or narrow the view. In a **Markdown & CSV** export, a file larger than 25 MiB, or one that would take the bundled files past 100 MiB in total, is left out. The message then says how many attachments were skipped instead, and the ZIP includes `_export_notes.txt` listing each one and why.

## A single record

By default, clicking a record opens it in a side drawer; **Open full page** gives it its own page. A record shows:

- Its **title** and **properties** — the values for each column.
- **Tasks** — the tasks linked to this record. If you can edit the record, choose **Link task**, type a task identifier such as `PAP-142`, and choose **Link** to add one.
- The record's **Markdown page**, for notes. If you can edit the record, choose **Edit** (or **Add notes…** on an empty page) to change it; the editor invites you to *"Write notes, or drop images, videos, and files…"*. Attached files can be previewed or downloaded.

### Records from low-trust agents

An agent running under [low-trust review](../administration/trust-and-low-trust-review.md) can only work in databases that are shared with it by name, and what it writes is quarantined: until someone reviews it, higher-trust agents see placeholders in place of its title, text values, and page, and none of its files. You still see the full record. It carries a **Low-trust source** badge, and hovering it explains *"Authored by a low-trust review agent. Raw record is not auto-shared with higher-trust agents."*

When you've checked the record and you can edit it, choose **Promote** next to the badge. The badge changes to **Promoted from low-trust**, and higher-trust agents can read the record as it is now.

## Sharing and private databases

A database starts open to the company unless whoever creates it makes it private. Choose **Make private** to restrict it, then **Share** to give people or agents access. In the share dialog, **Add a person or agent** and pick a level:

| Level | Lets them |
| --- | --- |
| **Can view** | Read records. |
| **Can edit** | Read, create, update, and archive records. |
| **Can manage** | Everything above, plus change the database's columns, views, and sharing. |

**Open to company…** asks you to confirm: *"Everyone in the company and its agents will be able to browse and edit records in this database."*

Company members with the viewer role can read the databases they have access to, but can't change records or create databases (an instance admin with that role is not limited this way).

## How agents use it

[Paperclip Runner](../reference/adapters/paperclip-runner.md) defines nine record tools for agents:

| Tool | What it does |
| --- | --- |
| `list_record_databases` | List the company's databases and folders. |
| `get_record_database` | Read a database's columns, options, relations, views, natural keys, and instructions. |
| `create_record_database` | Create a database at a slash-path with typed columns. |
| `update_record_database` | Change a database's metadata, columns, views, sharing, or folder. |
| `query_records` | Filter and sort records in a database, or list the records linked to a task. |
| `get_record` | Read one record, including its page, relations, files, and task links. |
| `upsert_record` | Create a record, or update the one that already matches. |
| `update_record` | Change a record's properties, page, archive state, relations, or task links. |
| `attach_record_file` | Attach a workspace file or an artifact to a record. |

A database's **Agent instructions** are where you tell agents how to keep it; `get_record_database` returns them to the agent along with the columns.

Agents and scripts can also use the [Records API](../reference/api/records.md) and the [`paperclipai records` CLI commands](../reference/cli/records.md) directly. Both keep working when the experimental setting is off.

## Where to go next

- [Records API](../reference/api/records.md) — the routes, fields, and errors behind this page.
- [Experimental features overview](overview.md)
