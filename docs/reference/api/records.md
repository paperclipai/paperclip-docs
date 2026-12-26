---
paperclip_version: v2026.1221.0
seo_title: Records API
seo_description: Create record databases, evolve their columns, and create, upsert, query, and link records over the Paperclip REST API, with concurrency checks.
---

# Records

A **record database** is a typed table that belongs to a company. It has a slash-path (`competitors`, `aeo/search-queries`), a set of columns, saved views, and its own sharing rules. A **record** is one row in it: a title, property values keyed by column, and optionally a Markdown page, file attachments, relations to other records, and links to tasks.

The `paperclipai records` CLI and the [Record Databases](../../experimental/record-databases.md) web UI both work through these routes. If you are new to the API, read the [API Overview](./overview.md) first for base URL, authentication, and error conventions.

> **Experimental.** Record Databases is an experimental feature. The `enableRecords` setting only shows or hides the web UI; the routes on this page answer whether it is on or off. Treat the shapes below as subject to change between releases.

---

## At a glance

| Route | What it does | Needs |
|---|---|---|
| `GET /api/companies/:companyId/record-databases` | List databases and their folders | read (per database) |
| `POST /api/companies/:companyId/record-databases` | Create a database | company access, not a viewer |
| `POST /api/companies/:companyId/record-databases/folders/rename` | Move every active database under a folder prefix | `manage_schema` on each one moved |
| `GET /api/companies/:companyId/record-databases/:dbRef` | Read a database with its columns and views | `read` |
| `PATCH /api/companies/:companyId/record-databases/:dbRef` | Update or archive a database | `manage_schema` |
| `POST /api/companies/:companyId/record-databases/:dbRef/export` | Download a database as a ZIP, CSV, or JSON file | `read` |
| `POST /api/companies/:companyId/record-databases/:dbRef/columns` | Add a column | `manage_schema` |
| `PATCH /api/companies/:companyId/record-databases/:dbRef/columns/:colRef` | Change or archive a column | `manage_schema` |
| `GET`, `POST /api/companies/:companyId/record-databases/:dbRef/views` | List or create saved views | `read` / `manage_schema` |
| `PATCH`, `DELETE /api/companies/:companyId/record-databases/:dbRef/views/:viewId` | Change or delete a view | `manage_schema` |
| `GET`, `PUT /api/companies/:companyId/record-databases/:dbRef/permissions` | Read or replace sharing | `read` / `manage_schema` |
| `GET /api/companies/:companyId/record-databases/:dbRef/records` | List records | `read` |
| `POST /api/companies/:companyId/record-databases/:dbRef/records/query` | Filter and sort records | `read` |
| `POST /api/companies/:companyId/record-databases/:dbRef/records` | Create a record | `create` |
| `POST /api/companies/:companyId/record-databases/:dbRef/records/upsert` | Create or update a matching record | `create` or `update` |
| `GET /api/companies/:companyId/record-databases/:dbRef/records/:recordRef` | Read a record by key or id | `read` |
| `GET`, `PATCH /api/companies/:companyId/records/:recordId` | Read or update a record by id | `read` / `update` (`delete` to archive or restore) |
| `POST /api/companies/:companyId/records/:recordId/promote` | Promote a quarantined record by id | `update`, and not a low-trust agent or an unverified run |
| `POST /api/companies/:companyId/record-databases/:dbRef/records/:recordRef/promote` | Promote a quarantined record by id, or by key for board users | `update`, and not a low-trust agent or an unverified run |
| `PUT /api/companies/:companyId/records/:recordId/document` | Replace the record's Markdown page | `update` |
| `POST`, `DELETE /api/companies/:companyId/records/:recordId/relations` | Link or unlink related records | `update` |
| `POST /api/companies/:companyId/records/:recordId/issues` | Link a task | `update` |
| `DELETE /api/companies/:companyId/records/:recordId/issues/:issueId` | Unlink a task | `update` |
| `POST /api/companies/:companyId/records/:recordId/attachments` | Upload a file | `update` |
| `DELETE /api/companies/:companyId/records/:recordId/attachments/:assetId` | Remove a file | `update` |
| `GET /api/issues/:issueId/records` | List records linked to a task | issue read access |

`:dbRef` is a database UUID or its path. Encode a nested path as one segment, for example `aeo%2Fsearch-queries`. `:recordRef` is a record UUID or its `recordKey`.

---

## Who can call

Every company route starts with company access: board users and agents of that company can call them. Agent keys with a non-standard key scope are refused with `403` and `code: "record_scope_denied"`.

After that, each database decides what you can do. Its `accessMode` is one of:

| `accessMode` | Meaning |
|---|---|
| `company_open` | The default. Everyone with company access can read and write, unless a grant on the database says otherwise. |
| `restricted` | Private. Only principals with a grant can use it. Company owners, instance admins, the local trusted board, and the user who created the database keep full access. |

A grant (`PUT …/permissions`) names a `principalType` (`user`, `agent`, or `role`) and a `principalId`, with five flags: `canRead`, `canCreate`, `canUpdate`, `canDelete`, and `canManageSchema`. Company members with the `viewer` role are held to read-only whatever their grant says, unless they are an instance admin.

A missing permission returns `403` with `code: "record_database_permission_denied"` and the message *Permission denied: missing "&lt;action&gt;" permission on record database "&lt;path&gt;"*. A viewer creating a database gets *"Permission denied: company viewers cannot create record databases"*.

Database detail and list responses include `effectivePermissions`, which says which of `read`, `create`, `update`, `delete`, and `manage_schema` you hold on that database.

### Low-trust agents

An agent working under the [`low_trust_review`](../../administration/trust-and-low-trust-review.md) preset can call these routes too, but only on databases that grant that agent by name: a grant with `principalType: "agent"` and its agent id. A `company_open` database or a `role` grant gives it nothing, and it never holds `manage_schema`. Listing databases shows it only the ones where its grant has `canRead`. Creating a database returns `403` with `code: "record_database_permission_denied"` and *"Permission denied: low-trust agents cannot create record databases"*.

Records a low-trust agent creates or updates are marked quarantined in their `sourceTrust`. When an agent that isn't itself running under `low_trust_review` reads a quarantined record, the `title` and any values in `text`, `url`, `email`, and `json` columns come back as a placeholder, the Markdown page body does too, and `files` columns, `attachments`, `recordKey`, and `externalRef` come back empty. That agent also can't find the record by its `recordKey`, and its upserts don't match the record by `recordKey`, `externalRef`, or natural key. Board users see the full record. To release the content, [promote the record](#promote-a-quarantined-record).

---

## Databases

### List databases

`GET /api/companies/:companyId/record-databases`

| Query | Notes |
|---|---|
| `prefix` | Folder filter. `aeo` matches `aeo` and everything under it; `aeo/` matches only databases nested under it. |
| `search` | Matches path, name, singular name, or description. |
| `includeArchived` | `true` to include archived databases. Default `false`. |

Returns `{ databases, folders }`. Only databases you can read are listed. `folders` is a tree derived from the paths, with `databaseCount` and `recordCount` rolled up per folder.

### Create a database

`POST /api/companies/:companyId/record-databases` returns `201` with the database detail.

| Field | Required | Notes |
|---|---|---|
| `path` | yes | Lowercase segments of letters, digits, `-`, and `_`, each starting with a letter or digit, separated by `/`. At most 4 segments. The root segment `item` is reserved. |
| `name` | yes | 1–200 characters. |
| `singularName` | no | What one record is called. |
| `description` | no | Up to 4,000 characters. |
| `icon` | no | Icon key. |
| `instructions` | no | Standing instructions for agents that maintain the database. Up to 20,000 characters. |
| `columns` | no | Up to 200 column definitions (see [Columns](#columns)). |
| `useTitleInNaturalKey`, `naturalKeyColumns`, `naturalKeyColumnIds` | no | The natural key that [upsert](#upsert-a-record) matches on. |
| `accessMode` | no | `company_open` (default) or `restricted`. |

A path can't equal another active database's path, and one can't sit inside another: `aeo` and `aeo/competitors` can't both exist. Either case returns `409` with `code: "record_database_path_collision"`.

### Read, update, and archive

`GET …/record-databases/:dbRef` returns the database with `columns`, `views`, `recordCount`, and `derivedJsonSchema` (a JSON Schema for its record properties). Pass `includeArchivedColumns=true` to see archived columns too.

`PATCH …/record-databases/:dbRef` takes any of the create fields except `columns`, plus `archived: true` or `false`. Send at least one field.

### Export a database

`POST …/record-databases/:dbRef/export` downloads the database as a file. This is what the **Export** dialog in the web UI calls. You need `read` on the database. Every body field is optional, and unknown fields are rejected:

| Field | Notes |
|---|---|
| `format` | `markdown_csv` (default), `csv`, or `json`. |
| `includeContent` | `everything` (default) or `no_files`. With `markdown_csv` and `everything`, the records' files are bundled into the ZIP. |
| `viewScope` | `all` (default) exports every active column and ignores `search`, `filters`, `sorts`, and `visibleColumnIds`. `current_view` applies them. |
| `includeArchived` | `true` to include archived records. Default `false`. |
| `search` | Up to 500 characters. Used with `current_view`. |
| `filters`, `sorts` | As in [List and query](#list-and-query): up to 50 filters and 20 sorts. Used with `current_view`; without sorts, records come in their manual order. |
| `visibleColumnIds` | Up to 200 column UUIDs, or `null`. With `current_view`, only these columns are exported, in this order. |

The response is `200` with the file as the body and a `Content-Disposition: attachment` header naming it after the database:

| `format` | `Content-Type` | What you get |
|---|---|---|
| `markdown_csv` | `application/zip` | A ZIP with `<Database>.csv` at the root, a Markdown page per record in a `<Database>/` folder, named after the record's title and the first 8 characters of its id, the bundled files in a folder per record, and `_export_notes.txt` when any file was skipped. |
| `csv` | `text/csv; charset=utf-8` | One CSV table. |
| `json` | `application/json; charset=utf-8` | A `database` object with the exported `columns`, and `records`, each with formatted `properties`, stored `rawProperties`, and its Markdown `body`. |

Two headers report on the result: `X-Export-Record-Count` (records exported) and `X-Export-Skipped-Attachments` (files skipped because of a limit or a storage problem). Reasons a file is skipped include being over 25 MiB, taking the bundled files past 100 MiB, and the server having no file storage; `_export_notes.txt` gives the reason for each one.

| Status | When |
|---|---|
| `403` | `code: "record_database_permission_denied"`: you don't hold `read` on the database. On a restricted database owned by a team, you get `404` instead, unless you're a low-trust agent. |
| `413` | *"Export exceeds the 10,000 record limit. Apply filters or narrow the view and try again."*, or *"Export exceeds the 50 MiB record text limit. Apply filters or narrow the view and try again."* |
| `429` | *"Too many concurrent database exports in progress. Please wait for an existing export to finish."*: you already have two exports running in this company. |

### Rename a folder

`POST …/record-databases/folders/rename` with `{ "fromPrefix": "aeo", "toPrefix": "growth" }` moves every active database under the prefix. The two prefixes must differ. The response lists `fromPrefix`, `toPrefix`, `movedCount`, and the moved `databases`.

---

## Columns

`POST …/record-databases/:dbRef/columns` returns `201` with `{ column, pairedColumn, database }`.

| Field | Required | Notes |
|---|---|---|
| `name` | yes | 1–120 characters. |
| `kind` | yes | `text`, `number`, `boolean`, `select`, `multi_select`, `status`, `date`, `url`, `email`, `user`, `agent`, `files`, `relation`, or `json`. |
| `key` | no | Starts with a lowercase letter; lowercase letters, digits, and `_`; at most 64 characters. Derived from `name` when omitted. |
| `description` | no | Up to 2,000 characters. |
| `config` | no | Kind-specific settings, such as `options` for select and status columns, `format` and `currencyCode` for numbers, `includeTime` for dates, `accept` for files, and `cardinality` (`one` or `many`) for relations. |
| `required` | no | Boolean. |
| `position` | no | Column order. |
| `relationTargetDatabase` or `relationTargetDatabaseId` | for `relation` | The database the relation points at. |
| `reverseColumnName`, `reverseColumnKey`, `reverseCardinality` | no | The paired column in the target database. `reverseCardinality` defaults to `many`. |

A `relation` column is two-way: adding one also adds the paired reverse column in the target database, returned as `pairedColumn`. When the target is a different database, you need `manage_schema` on it too. The relation fields are rejected on any other kind.

`PATCH …/columns/:colRef` (column key or UUID) takes `key`, `name`, `description`, `config`, `required`, `position`, and `archived`. Send at least one.

---

## Records

### The record object

| Field | Meaning |
|---|---|
| `id`, `companyId`, `databaseId`, `databasePath` | Identity. |
| `title` | The record's title. |
| `properties` | Values keyed by column `key`. |
| `rawValues` | Stored values keyed by column id. |
| `recordKey` | Your own unique key within the database, or `null`. |
| `externalRef` | `{ provider, objectType, externalId, url, syncedAt }` for a record mirrored from another system, or `null`. |
| `generation` | The record's version number. Use it for [concurrency checks](#concurrency). |
| `position` | Manual order. |
| `archivedAt` | Set when archived. |
| `sourceTrust` | Source-trust metadata with a `disposition` of `quarantined` or `promoted` when a low-trust agent, or an agent on an unverified run, wrote the record, or `null`. |

The detail routes add `body`, `document`, `linkedIssues`, and `attachments`.

### List and query

`GET …/:dbRef/records` takes `search` (or `q`), `status`, `includeBody`, `includeArchived`, `limit` (1–200, default 50), and `cursor`. `status` filters on the database's status column, and fails with `400` if it has none.

`POST …/:dbRef/records/query` takes a JSON body:

| Field | Notes |
|---|---|
| `search` | Text search. |
| `filters` | Up to 50 `{ field, operator, value }` clauses. |
| `sorts` | Up to 20 `{ field, direction }` clauses; `direction` is `asc` (default) or `desc`. |
| `includeBody`, `includeArchived` | Booleans, default `false`. |
| `limit`, `cursor` | As above. |

In a filter, `field` is a column key or id, or one of `title`, `recordKey`, `createdAt`, `updatedAt`, and `hasLinkedTasks`. Operators are `eq`, `neq`, `in`, `not_in`, `contains`, `not_contains`, `gt`, `gte`, `lt`, `lte`, `is_empty`, and `is_not_empty`. Every operator except `is_empty` and `is_not_empty` needs a `value`, and `in` and `not_in` need an array.

Both return `{ records, nextCursor, totalCount }`. Pass `nextCursor` back as `cursor` for the next page.

### Create a record

`POST …/:dbRef/records` returns `201` with the record detail.

| Field | Required | Notes |
|---|---|---|
| `title` | yes | 1–500 characters. |
| `properties` | no | Values keyed by column key. |
| `recordKey` | no | Unique within the database. |
| `body` | no | Markdown page, up to 500,000 characters. |
| `externalRef` | no | `provider` and `externalId` required; `url` must be HTTP(S). |
| `position` | no | Integer. |
| `issueIds` | no | Up to 50 task ids or identifiers to link. |

A duplicate `recordKey`, `externalRef`, or natural key returns `409` with `record_key_conflict`, `record_external_ref_conflict`, or `record_natural_key_conflict`.

### Upsert a record

`POST …/:dbRef/records/upsert` takes the create fields plus optional `id` and `expectedGeneration`. It looks for an existing active record in this order:

1. `id` — if you pass one and it doesn't exist, the call fails with `404`.
2. `recordKey`.
3. `externalRef`.
4. The database's natural key, computed from the title and properties you send.

If it finds one, it updates it and answers `200`; otherwise it creates one and answers `201`. Either way the body is `{ record, created }`.

### Update a record

`PATCH /api/companies/:companyId/records/:recordId` takes `title`, `properties`, `recordKey`, `body`, `externalRef`, `position`, `archived`, and `expectedGeneration`. Send at least one field besides `expectedGeneration`. Archiving or restoring needs `delete`; changing anything else needs `update`.

`PUT …/records/:recordId/document` replaces the Markdown page with `{ body, changeSummary?, expectedGeneration? }` and returns `{ record, document }`.

### Relations and task links

`POST` and `DELETE …/records/:recordId/relations` take `{ column, targetRecords, expectedGeneration? }`, where `targetRecords` lists 1–200 target records.

`POST …/records/:recordId/issues` links a task: `{ issueId, relationship?, note? }`, where `relationship` is `related` (default), `work`, `origin`, or `output`. `DELETE …/records/:recordId/issues/:issueId` removes the link.

`GET /api/issues/:issueId/records` lists the records linked to a task you can read, as `{ records }`. `:issueId` is a task UUID or identifier such as `PAP-142`. A task you can't see returns `404` *"Issue not found"*.

### Files

`POST …/records/:recordId/attachments` takes a `multipart/form-data` upload with the file in the `file` field. Add `column` to put it in a `files` column (omit it to attach it to the record's page), and `expectedGeneration` if you want a concurrency check. It returns `201` with `{ attachment, record }`.

| Status | When |
|---|---|
| `400` | *"Missing file field 'file'"*. |
| `422` | The file is too large, empty, of an unsupported type, or an SVG that can't be sanitized, the `column` isn't a `files` column, or the server has no file storage configured. |

`DELETE …/records/:recordId/attachments/:assetId` removes a file. `column` and `expectedGeneration` can go in the query string or the body.

### Promote a quarantined record

When you've reviewed a record a low-trust agent wrote, you can promote it out of quarantine. Call `POST /api/companies/:companyId/records/:recordId/promote`, or `POST …/record-databases/:dbRef/records/:recordRef/promote` to name it by key (board users only; agents pass the id), with the record's current generation:

```json
{ "expectedGeneration": 4 }
```

`expectedGeneration` is required and is the only field allowed. The record is promoted in place: its `sourceTrust.disposition` becomes `promoted`, with `promotedFrom.artifactKind: "record"` and who promoted it and when, and its `generation` goes up by one. If its Markdown page is quarantined too, the page is promoted with it. You get `200` with the record detail.

| Status | When |
|---|---|
| `403` | `code: "record_promotion_denied"`, *"Low-trust or unverified actors cannot promote quarantined records"*: the caller is a low-trust agent, or an agent whose run id doesn't belong to it. |
| `403` | `code: "record_database_permission_denied"`: you don't hold `update` on the database. |
| `409` | `record_generation_conflict`: `expectedGeneration` isn't the record's current generation. See [Concurrency](#concurrency). |
| `422` | `code: "record_not_quarantined"`, *"Record is not quarantined low-trust output"*. |

---

## Concurrency

Send `expectedGeneration` on an update, upsert, page write, relation change, or file change, and Paperclip refuses the write if the record's current `generation` is different:

```json
{ "error": "record_generation_conflict", "code": "record_generation_conflict", "record": { "...": "the current record" } }
```

returned as `409 Conflict`. Re-read `record`, apply your change to it, and try again.

---

## Errors

| Status | Body | When |
|---|---|---|
| `400` | `{ "error": "Validation error", "details": [...] }` | The body or query failed validation. |
| `400` | `{ "error": "invalid_record_properties", "code": "invalid_record_properties", "message", "errors" }` | A property value doesn't fit its column. |
| `403` | `code: "record_scope_denied"` or `"record_database_permission_denied"` | See [Who can call](#who-can-call). |
| `403` | `code: "record_promotion_denied"` | See [Promote a quarantined record](#promote-a-quarantined-record). |
| `409` | `record_generation_conflict`, `record_database_path_collision`, `record_key_conflict`, and other conflict codes | See above. |

Changes made through these routes are written to the company's activity log.

---

## From the CLI

The `paperclipai records` command wraps these routes. Its subcommands are `list`, `get`, `create`, `upsert`, `update`, `link`, `unlink`, `upload`, `remove-attachment`, and `for-task`, and `paperclipai records db` manages databases with `list`, `create`, `get`, `update`, `rename-folder`, `add-column`, `update-column`, and `permissions`. The [Record Database Commands](../cli/records.md) reference lists every argument and flag.

## Where to go next

- [Record Databases](../../experimental/record-databases.md) — the web UI, sharing, and the agent tools.
- [API Overview](./overview.md)
