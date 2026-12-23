---
paperclip_version: v2026.1221.0
seo_title: CLI Record Database Commands
seo_description: Create Record Databases from your terminal, add and evolve their columns, and create, upsert, filter, link, and attach files to records with paperclipai records.
---

# Record Database Commands

Use `paperclipai records` when you want to work with a company's [Record Databases](../../experimental/record-databases.md) from a terminal or a script: define a database and its columns, fill it with records, filter and sort them, link them to tasks, and attach files. `paperclipai records db` manages the databases themselves; every other `records` subcommand works on the records inside them.

These are Paperclip's structured company tables, not an application SQL database. The routes behind every command are documented in the [Records API](../api/records.md).

> **Experimental.** Record Databases is an experimental feature, and these commands may change between releases. The **Record Databases** switch under **Settings → Experimental** only hides the web UI; as its footnote says, CLI commands and existing data stay active while it's off.

---

## Before you start

The `records` commands are board commands. They take the [shared board flags](./board.md#shared-flags) (`--api-base`, `--api-key`, `--company`, `-C, --company-id`, `--as`, `-c, --config`, `-d, --data-dir`, `--context`, `-q, --quiet`, `--json`) and pick the company, server, and key the same way the [headless board commands](./board.md#which-company-a-command-uses) do. They also run under the `pc` binary, so `pc records list …` and `paperclipai records list …` are the same command.

Most commands name a database, a record, or both:

- **A database** is its slash-path (`competitors`, `aeo/search-queries`) or its UUID.
- **A record** is either `<database> <record-key-or-id>` (two arguments) or the record's UUID on its own (one argument). A single argument that isn't a UUID fails; `get`, for example, stops with *Single-argument record lookup requires a record UUID; pass "&lt;database-path&gt; &lt;record-key-or-id&gt;"*.

On failure a command exits `1` and prints the error the way the [board commands](./board.md#output-errors-and-exit-codes) do.

---

## A first database

```sh
# Create a database with three columns, keyed on the title for upserts
paperclipai records db create aeo/search-queries \
  --column "intent:select=informational,commercial,transactional" \
  --column "volume:number=integer" \
  --column "status:status=idea,drafting,published" \
  --natural-key title

# Add a record, or update it if one with the same title is already there
paperclipai records upsert aeo/search-queries \
  --key best-crm --title "best crm for startups" --set intent=commercial --set volume=1900

# High-volume queries first
paperclipai records list aeo/search-queries --where "volume>=1000" --sort -volume
```

---

## Databases (`records db`)

### List databases

```sh
paperclipai records db [prefix]
paperclipai records db list [prefix]
```

Both forms list the databases, with a folder summary and record and column counts.

| Argument / Flag | Use |
|---|---|
| `[prefix]` | Optional folder slash-prefix filter (e.g. `aeo/`). |
| `--prefix <prefix>` | The same filter as a flag. It wins over the argument when you pass both. |
| `--include-archived` | Include archived databases. |

With `-q` it prints one database path per line.

### Create a database

```sh
paperclipai records db create <path> [flags]
```

| Argument / Flag | Use |
|---|---|
| `<path>` | Database slash-path, for example `competitors` or `aeo/search-queries`. Folders in the path don't need to exist first. |
| `--name <name>` | Display name. Defaults to the last path segment, humanized (`search-queries` becomes `Search Queries`). |
| `--singular-name <name>` | Singular noun for one record. |
| `--description <text>` | Database description. |
| `--instructions <text>` | Standing instructions for agents that maintain this database. |
| `--icon <icon>` | Semantic icon key. |
| `--column <spec>` | Repeatable. A [column spec](#column-specs). |
| `--natural-key <cols>` | Natural key for upserts: `title` and/or comma-separated column keys. |
| `--access-mode <mode>` | `company_open` or `restricted`. Anything else fails with *Invalid --access-mode*. |

It prints `Created record database <path> (<name>, <n> columns)`, or just the path with `-q`.

### Inspect a database

```sh
paperclipai records db get <path-or-id>
paperclipai records db inspect <path-or-id> --schema
```

`get` (alias `inspect`) shows a database's columns, views, natural key, and instructions.

| Flag | Use |
|---|---|
| `--schema` | Print only the database's derived JSON Schema (Draft 2020-12), as JSON. |
| `--include-archived-columns` | Include archived columns. |

### Update a database

```sh
paperclipai records db update <path-or-id> [flags]
```

| Flag | Use |
|---|---|
| `--path <new-path>` | Move or rename the database to a new slash-path. |
| `--name <name>` | Display name. |
| `--singular-name <name>` | Singular noun. |
| `--description <text>` | Database description. |
| `--instructions <text>` | Standing agent instructions. |
| `--natural-key <cols>` | `title`, comma-separated column keys, or `none` to clear the natural key. |
| `--access-mode <mode>` | `company_open` or `restricted`. |
| `--archive` | Archive the database. |
| `--unarchive` | Restore an archived database. You can't combine it with `--archive`. |

### Rename a folder

```sh
paperclipai records db rename-folder <from-prefix> <to-prefix>

paperclipai records db rename-folder aeo growth
```

Moves every database under `<from-prefix>` to `<to-prefix>` in one step, and prints how many it moved.

### Add a column

```sh
paperclipai records db add-column <db-path-or-id> <column-spec> [flags]

# A files column for screenshots
paperclipai records db add-column aeo/search-queries "screenshots:files=multiple,images"

# Relate an existing aeo/blog-posts database to the search queries, with a reverse column
paperclipai records db add-column aeo/blog-posts "queries:relation=aeo/search-queries:many" \
  --reverse-name "Blog posts" --reverse-key blog_posts
```

| Argument / Flag | Use |
|---|---|
| `<column-spec>` | A [column spec](#column-specs), for example `target_rank:number`. |
| `--name <name>` | Column header. Defaults to the key, humanized. |
| `--description <text>` | Field-level description. |
| `--required` | Mark the column as required. |
| `--reverse-name <name>` | For a relation: display name of the paired reverse column. |
| `--reverse-key <key>` | For a relation: column key of the paired reverse column. |
| `--reverse-cardinality <card>` | For a relation: `one` or `many` for the reverse column. |

When the server adds a paired reverse column, the output names it.

### Update a column

```sh
paperclipai records db update-column <db-path-or-id> <col-key-or-id> [flags]

paperclipai records db update-column aeo/search-queries status --add-option "archived@cancelled"
```

| Flag | Use |
|---|---|
| `--key <new-key>` | Rename the column key. |
| `--name <new-name>` | Rename the column header. |
| `--description <text>` | Column description. |
| `--required` / `--no-required` | Mark the column required or optional. Leave both out to keep it as it is. |
| `--archive` | Soft-archive the column. |
| `--restore` | Restore an archived column. You can't combine it with `--archive`. |
| `--add-option <opt>` | Repeatable. Append options to a `select`, `multi_select`, or `status` column, in the same [option format](#column-specs) as a column spec. Options whose key the column already has are skipped. On any other column kind it fails with *--add-option is only valid on select, multi_select, or status columns*. |

### Share a database

```sh
paperclipai records db permissions <db-path-or-id> [flags]

paperclipai records db permissions competitors --access-mode restricted --grant agent:<agent-id>:edit
```

Without flags, it shows the access mode and each grant with its level. With any of the flags below, it changes them.

| Flag | Use |
|---|---|
| `--access-mode <mode>` | `company_open` or `restricted`. |
| `--grant <spec>` | Repeatable. `<user\|agent\|role>:<principal-id>[:view\|edit\|manage]`. The level defaults to `edit`. |
| `--revoke <spec>` | Repeatable. `<user\|agent\|role>:<principal-id>`. |
| `--clear-grants` | Remove all existing grants before applying `--grant`. |

Grants you don't mention stay as they are, unless you pass `--clear-grants`. The levels map to the API's permission flags like this:

| Level | `canRead` | `canCreate`, `canUpdate`, `canDelete` | `canManageSchema` |
|---|---|---|---|
| `view` | yes | no | no |
| `edit` | yes | yes | no |
| `manage` | yes | yes | yes |

What each mode and flag allows is explained under [Who can call](../api/records.md#who-can-call).

---

## Column specs

`db create --column`, `db add-column`, and `db update-column --add-option` describe columns in one string:

```txt
<key>[!]:<kind>[=<modifier>]
```

- `<key>` becomes the column key, slugified (`Target Rank` becomes `target_rank`). The header defaults to the key, humanized.
- `<kind>` is one of `text`, `number`, `boolean`, `select`, `multi_select`, `status`, `date`, `url`, `email`, `user`, `agent`, `files`, `relation`, or `json`. Leave out `:<kind>` and the column is `text`.
- A `!` after the key or the kind marks the column required (`title_tag!:text`).

The modifier after `=` depends on the kind:

| Kind | Modifier | Example |
|---|---|---|
| `select`, `multi_select`, `status` | Required. Comma-separated options. | `intent:select=informational,commercial` |
| `relation` | Required. The target database, then optionally `:one` or `:many` (default `many`). | `posts:relation=aeo/blog-posts:many` |
| `number` | `plain`, `integer`, `percent`, or `currency`, with an optional currency code after `currency:`. | `price:number=currency:USD` |
| `text` | `multiline` | `notes:text=multiline` |
| `date` | `datetime` (or `time`, `includetime`) to include a time. | `due:date=datetime` |
| `user`, `agent` | `multiple` (or `many`) to allow more than one. | `owners:user=multiple` |
| `files` | Comma-separated: `single` or `multiple`, and `all`, `images`, `videos`, or `documents`. | `shots:files=multiple,images` |

Any other kind takes no modifier.

Each option is a key, optionally followed by `|` and a label (`smb|Small business`). Without a label, the CLI keeps what you typed as the label when it has capitals or spaces, and humanizes it otherwise. On a `status` column an option can end in `@<group>`, one of `not_started`, `active`, `done`, or `cancelled` (`shipped@done`); without one, the CLI picks a group from the option's name. The CLI makes the first option of a new `status` column its default.

---

## Records

### List and filter records

```sh
paperclipai records list <db-path-or-id> [flags]
paperclipai records query <db-path-or-id> [flags]
```

`list` (alias `query`) prints the records in a database.

| Flag | Use |
|---|---|
| `--where <expr>` | Repeatable filter. See below. |
| `--sort <field>` | Repeatable sort. `-volume` sorts descending, `volume` or `+volume` ascending; `volume:desc` and `volume:asc` work too, and one flag can hold several, comma-separated. |
| `--search <query>` | Full-text / title search. |
| `-n, --limit <n>` | Max records to return (1..200). |
| `--cursor <cursor>` | Pagination cursor from the previous page. |
| `--include-body` | Include each record's Markdown page. |
| `--include-archived` | Include archived records. |

A `--where` expression is `<field><op><value>`, with `=`, `!=`, `>=`, `<=`, `>`, `<`, `~=` (contains), or `!~=` (doesn't contain). `field:empty` and `field:not_empty` test for a missing value, and so do `field=` and `field!=` with nothing after them. Values `true` and `false` become booleans and numbers become numbers; wrap a value in quotes to keep it as text. Fields are the ones the [query route](../api/records.md#list-and-query) accepts.

With `-q` it prints each record's key, or its UUID when it has no key.

### Get a record

```sh
paperclipai records get <db-or-record-id> [record-key-or-id]

paperclipai records get aeo/search-queries best-crm
```

`get` (alias `inspect`) shows one record. Add `--include-archived` to read an archived one.

### Create a record

```sh
paperclipai records create <db-path-or-id> --title <title> [flags]
```

| Flag | Use |
|---|---|
| `--title <title>` | Primary record title. Required: without it the command fails with *--title &lt;title&gt; is required when creating a record*. |
| `--key <record-key>` | Optional unique `recordKey` of your own. |
| `--set <col=val>` | Repeatable property assignment. See [Setting values](#setting-values). |
| `--props-json <json>` | JSON object of column properties. |
| `--body <markdown>` | Inline Markdown page. |
| `--body-file <path>` | Read the Markdown page from a file, or from stdin with `-`. It wins over `--body`. |
| `--external-ref <spec>` | External identity: `<provider>:<type>:<id>[@<url>]`, for example `github:issue:42@https://github.com/acme/app/issues/42`. |
| `--task <issue>` | Repeatable task ID or identifier (e.g. `PAP-142`) to link. |

It prints `Created record <key-or-id>  <title>  (v<generation>)`.

### Upsert a record

```sh
paperclipai records upsert <db-path-or-id> --title <title> [flags]
```

`upsert` creates the record, or updates the one that already matches it. It takes every `create` flag, `--title` still required, plus:

| Flag | Use |
|---|---|
| `--id <uuid>` | Explicit record UUID to match. |
| `--expected-generation <n>` | Only write if the record is still at this generation. See [Concurrency](../api/records.md#concurrency). |

How Paperclip finds the matching record is described under [Upsert a record](../api/records.md#upsert-a-record). The output starts with `Created` or `Updated` to tell you which happened.

### Update a record

```sh
paperclipai records update <db-or-record-id> [record-key-or-id] [flags]

paperclipai records update aeo/search-queries best-crm --set status=published
paperclipai records update aeo/search-queries best-crm --archive
```

| Flag | Use |
|---|---|
| `--title <title>` | New record title. |
| `--key <record-key>` | Change the `recordKey`; pass `''` to clear it. |
| `--set <col=val>`, `--props-json <json>` | Property changes, as for `create`. |
| `--body <markdown>`, `--body-file <path>` | New Markdown page, as for `create`. |
| `--external-ref <spec>` | External identity. |
| `--expected-generation <n>` | Only write if the record is still at this generation. |
| `--archive` | Archive the record. |
| `--restore` | Restore an archived record. `--unarchive` is an alias. You can't combine either with `--archive`. |

### Setting values

`--set` takes `<column>=<value>`, where `<column>` is a column key or UUID. When you use it, the CLI reads the database's columns first and converts each value for a column it finds to that column's type:

| Column kind | Value |
|---|---|
| `number` | A number. |
| `boolean` | `true`, `1`, `yes` or `false`, `0`, `no`. |
| `multi_select`, `relation` (unless its cardinality is `one`), `user` and `agent` columns that allow multiple, `files` (unless set to single) | Comma-separated, or a JSON array. |
| `json` | JSON. |
| Any other kind | Text. |

An empty value or `null` sets the property to `null`. When you pass both, `--set` values are applied over `--props-json`.

### Link and unlink

```sh
paperclipai records link <db-or-record-id> [record-key-or-id] [flags]
paperclipai records unlink <db-or-record-id> [record-key-or-id] [flags]

paperclipai records link aeo/search-queries best-crm --task PAP-142 --relationship work
paperclipai records link aeo/blog-posts <post-key> --relation queries=best-crm
```

`link` connects a record to tasks and to other records; `unlink` removes those connections. Give at least one `--task` or `--relation`.

| Flag | Use |
|---|---|
| `--task <issue>` | Repeatable task ID or identifier (e.g. `PAP-142`). |
| `--relation <col=targets>` | Repeatable. `<column>=<target1,target2>`, or a JSON array after the `=`. |
| `--expected-generation <n>` | Generation check for the relation changes. |
| `--relationship <kind>` | `link` only. `related`, `work`, `origin`, or `output`. The server uses `related` when you leave it out. |
| `--note <text>` | `link` only. A note on the task link. |

### Attach and remove files

```sh
paperclipai records upload <db-path> <record-key-or-id> <file-path> [flags]
paperclipai records upload <record-uuid> <file-path> [flags]

paperclipai records upload aeo/search-queries best-crm ./serp.png --column screenshots
```

| Flag | Use |
|---|---|
| `--column <col>` | A `files` column key or UUID. Leave it out to attach the file to the record's Markdown page. |
| `--content-type <mime>` | Set the MIME type. Without it, the CLI picks one from common file extensions and falls back to `application/octet-stream`. |
| `--expected-generation <n>` | Generation check. |

It prints `Uploaded <filename> -> <content path>  (assetId=<asset-id>)`; with `-q`, just the asset ID.

```sh
paperclipai records remove-attachment <db-path> <record-key-or-id> <asset-id> [flags]
paperclipai records remove-attachment <record-uuid> <asset-id> [flags]
```

`remove-attachment` takes `--column <col>` (the `files` column to remove it from) and `--expected-generation <n>`.

### Records linked to a task

```sh
paperclipai records for-task <issue-id-or-identifier>

paperclipai records for-task PAP-142
```

Lists each linked record as `<database-path>:<record-key>` (or the start of its UUID when it has no key), with its link relationship and title.

---

## See also

- [Record Databases](../../experimental/record-databases.md) — turning the feature on, the web UI, and sharing
- [Records API](../api/records.md) — the routes these commands call, permissions, and error codes
- [Headless Board Commands](./board.md) — shared flags, company resolution, and the `pc` binary
- [Output and Scripting](./output-and-scripting.md) — working with `--json` output
