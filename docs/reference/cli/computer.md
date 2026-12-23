---
paperclip_version: v2026.1221.0
seo_title: CLI Computer Upload Command
seo_description: Copy a large local file from your terminal onto an agent's Paperclip Computer, with optional gzip compression and a switch to replace an existing file.
---

# Computer Commands

Use `paperclipai computer upload` when you want a file from your own machine to land on an agent's Paperclip Computer. The CLI hashes the file, opens an upload session on the server, sends the bytes, and then commits the session so Paperclip delivers the file into the agent's `$HOME`.

The command accepts the [common client options](./common-options.md) (`--data-dir`, `--api-base`, `--api-key`, `--context`, `--profile`, `--json`) and `-C, --company-id <id>`. The routes it calls are documented in [Computer Transfers](../api/computer-transfers.md).

---

## Upload a file

```sh
paperclipai computer upload <agent> <local-path> <remote-path>

# Compress on the way, and replace the file if it is already there
paperclipai computer upload <agent-id> ./dump.sql backups/dump.sql --gzip --overwrite
```

| Argument / Flag | Use |
|---|---|
| `<agent>` | The agent's ID, or its urlKey/slug. A slug needs a company: without one the server refuses it with `Agent shortname lookup requires companyId query parameter`, so pass `--company-id` or use the agent's UUID. |
| `<local-path>` | The file to upload. It must be a regular file and must not be empty. |
| `<remote-path>` | Where the file goes, relative to `$HOME` on the agent's computer (for example `data/archive.sqlite` or `~/data/archive.sqlite`). Absolute paths and `..` segments are refused. Folders on the way that don't exist yet are created. |
| `--gzip` | Compress the file with gzip for the transfer. Paperclip still checks the size and SHA-256 of the uncompressed file when it lands on the agent's computer. |
| `--overwrite` | Replace the destination file if it already exists. Without it, the upload fails with `remote_path_exists` when the file is there. |
| `-C, --company-id <id>` | The company the agent belongs to. Falls back to `PAPERCLIP_COMPANY_ID`, then your context profile. |

When it finishes, the command prints:

```txt
Uploaded <remote-path> (<size> bytes, sha256=<hash>)
```

With `--json` it prints the commit response instead: `status`, `transferId`, `remotePath`, `sizeBytes`, and `sha256`.

---

## Before you upload

- **Sign in as a user.** The upload routes accept user credentials only. An agent API key is refused with `User access required`.
- **The agent needs a Paperclip Computer.** Paperclip delivers the file into the agent's default environment, or the instance's default environment when the agent has none. If that environment can't take the file, the command stops with the server's error; the [error list](../api/computer-transfers.md#errors) explains each one.
- **Mind the size limit.** The server refuses files above `PAPERCLIP_COMPUTER_UPLOAD_MAX_BYTES`, which defaults to 10 GiB.

> **Note:** When the server hands back a presigned storage URL, the CLI sends the bytes there without your Paperclip credential. It attaches your credential only when the upload URL points back at the Paperclip server.

---

## See also

- [Computer Transfers API](../api/computer-transfers.md) — the session, upload, and commit routes this command calls
- [Common Options](./common-options.md) — shared flags, including `--company-id` and API base resolution
- [Output and Scripting](./output-and-scripting.md) — working with `--json` output
- [Asset Commands](./asset.md) — uploading images and logos to a company
