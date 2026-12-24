---
paperclip_version: v2026.1221.0
seo_title: Database Configuration
seo_description: Paperclip runs PostgreSQL through Drizzle ORM. One schema across every supported mode — what differs is where Postgres runs and how it is reached.
---

# Database

Paperclip uses PostgreSQL through Drizzle ORM. The same schema works across the supported database modes; the difference is where PostgreSQL is running and how Paperclip connects to it.

Use this page when you are choosing between embedded, local Docker, or hosted PostgreSQL.

---

## Database Modes

| Mode | Best for | Setup cost |
|---|---|---|
| Embedded PostgreSQL | Local development, one-command installs | Zero config |
| Local PostgreSQL in Docker | A local prod-like database | Low |
| Hosted PostgreSQL | Production and shared deployments | Higher |

> **Note:** The app logic does not change across modes. Only `DATABASE_URL` and the storage location change.

---

## Embedded PostgreSQL

This is the default mode when `DATABASE_URL` is not set.

```sh
pnpm dev
```

On first start, Paperclip:

1. creates `~/.paperclip/instances/default/db/`
2. ensures the `paperclip` database exists
3. runs migrations for an empty database
4. starts serving requests

Data persists across restarts in that directory.

Use this mode when you want the simplest possible local setup.

Reset the local database by deleting the data directory:

```sh
rm -rf ~/.paperclip/instances/default/db
```

The Docker quickstart uses embedded PostgreSQL by default too. See [Docker](./docker.md) for the container setup.

---

## Local PostgreSQL In Docker

Use this if you want a standard PostgreSQL server locally instead of the embedded runtime.

Start the database:

```sh
docker compose up -d
```

This starts PostgreSQL 17 on `localhost:5432`.

Set the connection string in your environment:

```sh
cp .env.example .env
# DATABASE_URL=postgres://paperclip:paperclip@localhost:5432/paperclip
```

Then push the schema:

```sh
DATABASE_URL=postgres://paperclip:paperclip@localhost:5432/paperclip \
  npx drizzle-kit push
```

Use this mode when you want to mirror a normal PostgreSQL deployment more closely while still staying local.

### Connecting over a Unix socket

If your PostgreSQL server accepts connections on a Unix socket, put the socket directory in a `host` query parameter on `DATABASE_URL`:

```sh
DATABASE_URL=postgresql://paperclip@localhost:5432/paperclip?host=/run/postgresql
```

Paperclip then connects through the socket directory named in `host` instead of the hostname in the URL. The same form works in `DATABASE_MIGRATION_URL`.

---

## Hosted PostgreSQL

For production, use a hosted PostgreSQL provider such as [Supabase](https://supabase.com/).

Typical setup:

1. create a project at [database.new](https://database.new)
2. copy the connection string from the database settings
3. set `DATABASE_URL` in your deployment environment

Supabase exposes two useful connection styles:

- direct connection on port `5432` for migrations and one-off scripts
- pooled connection on port `6543` for the running application

If you use the pooled connection in transaction mode and your pooler doesn't support named prepared statements, switch them off with an environment variable. You don't need to edit any code:

```sh
DATABASE_PREPARED_STATEMENTS=false
```

The variable has three settings:

| Value | What happens |
|---|---|
| Unset | Paperclip keeps its normal behavior. Leave it unset unless you have a reason to change it. |
| `false` | Paperclip never prepares statements. Use this behind a pooler that doesn't support them. |
| `true` | Paperclip also prepares its ordinary queries, including the ones inside transactions. Only use this on a direct connection or a pooler that supports named prepared statements, so check your provider's settings first. Preparing caches statement metadata on the connection, never query results. |

With `true`, a database client stops preparing new statements once it holds 1,000 of them, and never prepares a query whose text is longer than 8,192 characters. If PostgreSQL rejects a statement's prepared copy as missing or outdated, Paperclip stops preparing that statement. Outside a transaction it retries the statement once without preparing it; if the failure hits a transaction's first statement, it restarts the transaction and runs it unprepared. Later in a transaction, the error reaches the caller.

> **Warning:** Use the direct connection for schema changes. Pointing migrations at the pooled endpoint is a common way to get avoidable connection errors.

---

## Connection Pool Settings

Paperclip keeps a pool of open connections to PostgreSQL and reuses them across requests. The defaults suit most installs, so you only need these settings when you're sharing a database with other apps, running several server processes, or chasing connection limits on a hosted plan. Each one is an optional environment variable, and they apply in every database mode.

| Variable | Default | What it does |
|---|---|---|
| `DATABASE_POOL_MAX` | `25`, or `10` when `PAPERCLIP_PROCESS_ROLE` is `web` or `worker` or `PAPERCLIP_WORKER_COUNT` is above `1` | The most connections the main pool opens at once, unless `PAPERCLIP_CONTAINER_DB_POOL_MAX` or `PAPERCLIP_PROCESS_DB_POOL_MAX` is set. With several server processes, a value you set is a total that's split among them. |
| `DATABASE_IDLE_TIMEOUT_SECONDS` | `60` | Closes a connection after it has sat idle this long, so a quiet server gives its connections back. `0` keeps idle connections open indefinitely. |
| `DATABASE_CONNECT_TIMEOUT_SECONDS` | `30` | How long to wait for a new connection before giving up. |
| `DATABASE_MAX_LIFETIME_SECONDS` | a random 30–60 minutes | Replaces a pooled connection with a fresh one once it's this old. |
| `DATABASE_APPLICATION_NAME` | `paperclip:<boot id>` (main pool) | The name Paperclip's connections show in PostgreSQL's `pg_stat_activity` view, so you can tell them apart from other clients. See below for what the boot id is. |
| `DATABASE_DEDICATED_CONNECTION_MAX` | `24` | How many dedicated lock connections (see below) one server process uses at once. Past that, new requests for one wait in line. Work that already holds one, or is inside a database transaction, doesn't wait. |
| `DATABASE_DEDICATED_CONNECTION_WAIT_MS` | `30000` | How long, in milliseconds, a request waits in that line. After that it gets a dedicated connection anyway, over the limit, so nothing stalls indefinitely. |
| `DATABASE_PREPARED_STATEMENTS` | unset | Prepared statements. See [Hosted PostgreSQL](#hosted-postgresql). |

Values are checked when the server starts, and a bad one stops startup with an error that names the variable instead of being quietly ignored. The number settings take whole numbers of `1` or more, except `DATABASE_IDLE_TIMEOUT_SECONDS`, which also accepts `0`. `DATABASE_PREPARED_STATEMENTS` takes `true` or `false` (`1` and `0` work too).

To see Paperclip's connections, run this against your database:

```sql
SELECT * FROM pg_stat_activity WHERE application_name LIKE 'paperclip%';
```

The server's main pool reports `paperclip:` followed by a boot id, a random id each server process picks when it starts. After a restart, or with several server processes, that tells you which process each session belongs to. The second pool you get with `DATABASE_MIGRATION_URL` reports plain `paperclip`. If you've set `DATABASE_APPLICATION_NAME`, both use your name instead, so search for that too. The private pools and dedicated lock connections below keep their own names.

**When runs seem stuck on the database.** Paperclip watches the work of taking in a run's events: receiving them from the Runner, writing them to the database, and recording the identity of the process a run started (its process id and start time). If any of that stays unfinished for 30 seconds, the server logs a warning: *runner event intake stalled; pending run writes, database sessions and lock waits*. It lists up to 20 stalled operations and the 20 runs with the oldest pending work, the pool's size, how many database sessions each application name has in each state (the 40 largest groups), and up to 50 sessions worth a look: ones waiting on a lock or holding one that others wait for, ones idle in a transaction, and ones whose transaction has been open longer than 30 seconds. Their query text is cut to 160 characters, with literal values left out. It also records how far the server's event loop is lagging. Each stalled run is reported once while it stays stalled, and the server logs at most one of these warnings every 30 seconds. When a reported operation finally finishes, an info line, *runner event intake stall cleared*, says how long it was pending. Nothing is checked while no run-intake work is outstanding, and this watch queries `pg_stat_activity` only to build a stall warning.

**Sizing `max_connections`.** Each server process can use more than `DATABASE_POOL_MAX` connections. When you set PostgreSQL's `max_connections`, budget for these per server process, plus your other clients:

- the main pool, up to `DATABASE_POOL_MAX`
- a second pool of the same size when `DATABASE_MIGRATION_URL` is set
- 11 connections in small private pools: lease renewals that keep agent runs alive (`paperclip-controller-lease`, `paperclip-legacy-controller-lease`, `paperclip-controller-instance-lease`), Runner checkpoints (`paperclip-runner-checkpoint`), file storage (`paperclip-file-storage`), and health checks (`paperclip-health`)
- 2 connections that listen for database notifications: one under the main pool's name, and one named `paperclip-deployment-notifications`
- dedicated lock connections named `paperclip-workspace-finalization-lock`, for work that holds a database lock. `DATABASE_DEDICATED_CONNECTION_MAX` is how many can be in use before new work waits for one; nested work, skill package cache work, and work that waits too long still go over it. A dedicated connection whose work succeeds goes back to an idle set instead of closing, as long as fewer than 4 are already idle or the idle and in-use count together is within `DATABASE_DEDICATED_CONNECTION_MAX`; otherwise it's closed. Idle ones are subject to the same `DATABASE_IDLE_TIMEOUT_SECONDS` limit as the main pool. Budget 2 × `DATABASE_DEDICATED_CONNECTION_MAX` + 4 of them (52 at the default of 24)

Added up at the defaults, that's 90 connections per server process: 25 main pool, 11 private, 2 listener, and 52 dedicated lock connections. If that doesn't fit your plan's `max_connections`, lower `DATABASE_DEDICATED_CONNECTION_MAX`.

Paperclip closes its pools when the server shuts down, and when startup fails after a pool has opened, so restarts don't leave idle connections behind.

---

## Switching Modes

| `DATABASE_URL` | Result |
|---|---|
| Not set | Embedded PostgreSQL |
| `postgres://...localhost...` | Local Docker PostgreSQL |
| `postgres://...supabase.com...` | Hosted PostgreSQL |

The Drizzle schema under `packages/db/src/schema/` stays the same in every case.

## Upgrading

Upgrading to v2026.1106.0 can take longer on instances with large run histories, because migration `0343` backfills who created each agent from the activity log, and `0345` and `0369` build indexes on large tables. Those index builds run `CONCURRENTLY`, outside a transaction, and are safe to rerun if interrupted.

Upgrading to v2026.1214.0 can also take longer on instances with a lot of history, because migrations `0516`, `0517`, `0519`, and `0520` build new indexes on tables such as `heartbeat_runs`, `issues`, `issue_comments`, `activity_log`, `agent_wakeup_requests`, and `chat_actions`. Those index builds run `CONCURRENTLY`.

Upgrading to v2026.1221.0 can take longer for the same reason: migrations `0521`, `0522`, `0524`, `0531`, and `0532` build new indexes on `heartbeat_run_events`, `activity_log`, `issue_comments`, `issues`, `heartbeat_runs`, and `native_run_results`. Those index builds run `CONCURRENTLY` too.

## What a database backup preserves

A normal instance database backup includes encrypted [agent identities](../../guides/org/agent-identity.md) and locally stored [agent complaints and suggestions](../../administration/agent-commentary.md). Restoring identities also requires the matching secrets encryption key: preserve `PAPERCLIP_SECRETS_MASTER_KEY` or the instance's configured master-key file separately.

The database does not contain the bytes of persistent agent files or locally stored uploads. Back up those filesystem directories or your configured asset storage as well; see [Storage](storage.md#persistent-agent-files).

A portable company export creates new identities when imported. A database restore preserves the identities of the original instance, so reserve disaster-recovery backups for recovering that instance rather than making independent agent copies.

> **Tip:** If your deployment feels healthy but the data keeps disappearing, check whether you are still on embedded PostgreSQL. That mode is intentionally local and persistent only inside the instance directory.
