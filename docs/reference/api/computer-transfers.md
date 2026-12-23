---
paperclip_version: v2026.1221.0
seo_title: Computer Transfers API
seo_description: Send a large file to an agent's Paperclip Computer over the API: open an upload session, upload the bytes, then commit so the file lands in the agent's home.
---

# Computer Transfers

To put a large file on an agent's Paperclip Computer, you go through three calls: create an upload session, upload the bytes to the URL the session gives you, then commit. The commit is when Paperclip delivers the file into the agent's `$HOME`. The [`paperclipai computer upload`](../cli/computer.md) command makes all three calls for you.

If you are new to the API, read the [API Overview](./overview.md) first for base URL, authentication, and error conventions.

---

## Who can call these routes

The session, upload, and commit routes take **user credentials only**:

- In authenticated mode, no credential returns `401 Unauthorized`.
- An agent API key returns `403 Forbidden` with the error `User access required` and the code `board_access_required`.
- A user without access to the agent's company gets `404 Not Found` with `{ "error": "Agent not found" }` from the session and commit routes.

The agent also needs somewhere to put the file. Paperclip uses the agent's default environment, or the instance's default environment when the agent has none, and checks it when you create a session and again when you commit. See [Errors](#errors) for what comes back when that environment can't take the file.

---

## Create an Upload Session

```
POST /api/agents/{agentId}/computer/files/upload-sessions
```

Request body:

| Field | Required | Notes |
|---|---|---|
| `remotePath` | yes | Destination, 1–4096 characters, relative to `$HOME` on the agent's computer. A leading `~/` or `./` is allowed. Absolute paths, URIs, backslashes, control characters, a trailing `/`, and `.`, `..`, or empty segments after that are refused. |
| `sizeBytes` | yes | Size of the uncompressed file in bytes. Positive integer. |
| `transferSizeBytes` | no | Size of the bytes you will actually upload, for example after gzip. Positive integer. Defaults to `sizeBytes`. |
| `sha256` | yes | SHA-256 of the uncompressed file, as 64 hex characters. |
| `contentEncoding` | no | `identity` (default) or `gzip`. |
| `overwrite` | no | `true` to replace an existing file at `remotePath`. Defaults to `false`. |

Responds `201 Created`:

| Field | Meaning |
|---|---|
| `transferId` | ID of the session. You need it to commit. |
| `uploadUrl` | Where to send the bytes. |
| `uploadMethod` | Always `PUT`. |
| `uploadHeaders` | Headers to send with the upload. |
| `uploadTarget` | `s3_presigned` or `local_stream` (see below). |
| `remotePath` | The destination after Paperclip normalized it (a leading `~/` or `./` removed). |
| `sizeBytes`, `sha256`, `contentEncoding`, `overwrite` | What you asked for. |
| `expiresAt` | When the session expires. Upload and commit before then. |

`uploadTarget` tells you where the bytes go:

- **`s3_presigned`** — `uploadUrl` is a presigned URL on the storage bucket. `PUT` the bytes there with the `uploadHeaders` it came with. Don't send your Paperclip credential to that URL.
- **`local_stream`** — `uploadUrl` is `/api/computer-transfers/{transferId}/content` on the Paperclip server. See [Upload the Content](#upload-the-content).

### Limits

- `sizeBytes` or `transferSizeBytes` above the server's maximum returns `413` with code `file_too_large`. The maximum is `PAPERCLIP_COMPUTER_UPLOAD_MAX_BYTES`, or 10 GiB (`10737418240` bytes) when that is unset or not a positive integer.
- A company can have 16 sessions in progress at once. One more returns `429` with code `upload_session_quota_exceeded`.
- The `transferSizeBytes` of a company's sessions in progress can add up to twice the maximum. Going over returns `429` with code `upload_byte_quota_exceeded`.

A body that fails validation returns `400` with `{ "error": "Validation error", "details": [...] }`.

### Example

```bash
curl -sS -X POST \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  "https://paperclip.example.com/api/agents/{agentId}/computer/files/upload-sessions" \
  -d '{
    "remotePath": "data/archive.sqlite",
    "sizeBytes": 734003200,
    "sha256": "{sha256-of-the-file}"
  }'
```

---

## Upload the Content

```
PUT /api/computer-transfers/{transferId}/content
```

Use this route when the session's `uploadTarget` is `local_stream`. Send the raw file bytes as the request body, not JSON, with the session's `uploadHeaders` (`content-type: application/octet-stream`). The same user credential and company access rules apply.

Responds `200 OK`:

```json
{ "ok": true, "transferId": "…", "byteSize": 734003200 }
```

Things that can go wrong:

- An unknown session, or one in a company you can't access, returns `404` with `{ "error": "Upload transfer session not found" }`.
- A session whose `uploadTarget` is `s3_presigned` returns `400` with `{ "error": "This upload session expects direct S3 upload, not local streaming" }`.
- A session that is committing, committed, or failed returns `409` with `{ "error": "Upload session is no longer accepting content" }`.
- More bytes than the session's `transferSizeBytes` returns `413` with code `file_too_large`.
- An empty body returns `422` with code `empty_upload`.

---

## Commit the Upload

```
POST /api/agents/{agentId}/computer/files/upload-sessions/{transferId}/commit
```

Send this once the bytes are uploaded. No request body is needed. Paperclip hands the staged file to the agent's computer, which writes it to `remotePath`, creates missing folders on the way, and checks the size and SHA-256 against the session.

Responds `200 OK`:

```json
{
  "status": "committed",
  "transferId": "…",
  "remotePath": "data/archive.sqlite",
  "sizeBytes": 734003200,
  "sha256": "…"
}
```

If you send the commit again for a session that already committed, and the session hasn't expired, you get the same response back. The first successful commit records an `agent.computer_file_uploaded` activity entry on the agent.

Once a commit has found the staged upload, Paperclip deletes it, whether delivery succeeds or not. A commit that fails after that point needs a new session.

---

## Errors

Errors come back with an `error` message, and most also carry a `code`.

**Session and commit state**

| Status | Code | When |
|---|---|---|
| `400` | `staged_object_missing` | You committed before uploading the bytes. Upload, then commit again. |
| `403` | — | `Upload transfer session does not belong to this agent or company`. |
| `404` | — | `Upload transfer session not found`. |
| `409` | `transfer_already_committing` | Another commit for this session is still running. |
| `409` | `transfer_failed` | An earlier commit failed. Create a new session. |
| `413` | `file_too_large` | The file is above the server's maximum. |

**The agent's environment** (on create and on commit)

| Status | Code | Error |
|---|---|---|
| `422` | `computer_environment_required` | `Agent does not have a Paperclip Computer environment configured.` |
| `422` | `computer_environment_unavailable` | `Agent's Paperclip Computer environment is not active.` |
| `403` | `environment_company_mismatch` | `The agent's computer environment belongs to another company.` |
| `422` | `computer_environment_unsupported` | `Large-file computer uploads require a Paperclip Computer (persistent agent) environment.` |
| `422` | `computer_worker_unavailable` | `The Paperclip Computer plugin worker is not currently running.` |
| `422` | `computer_driver_unsupported` | The environment driver does not support file delivery. |

**Delivery to the computer** (on commit)

| Status | Code | When |
|---|---|---|
| `400` | `invalid_remote_path` | A folder on the path is a symlink or not a real directory, or the path resolves outside `$HOME`. |
| `409` | `remote_path_exists` | A file is already there and `overwrite` is `false`. |
| `409` | `remote_path_is_directory` | The destination is a directory. |
| `422` | `checksum_mismatch` | The delivered file's SHA-256 doesn't match `sha256`. |
| `422` | `size_mismatch` | The delivered file's size doesn't match `sizeBytes`. |
| `422` | `invalid_gzip_stream` | `contentEncoding` is `gzip` but the bytes could not be decompressed. |
| `502` | `staging_download_failed` | The computer's download of the staged file returned an error status. |
| `502` | `computer_delivery_failed`, `computer_delivery_invalid_response` | Delivery failed on the computer, or it didn't confirm the file. |
| `504` | `computer_delivery_timeout` | `Timed out delivering file to agent computer`. |

---

## How the Computer Fetches the File

```
GET /api/computer-transfers/{transferId}/content
```

When the server's storage can't presign download URLs, the agent's computer fetches the staged file from this route during a commit. It only accepts the short-lived bearer grant Paperclip gives the computer for that commit, and answers `404` to any other request. You don't call it yourself.

---

## See also

- [Computer Commands](../cli/computer.md) — `paperclipai computer upload`
- [Agents](./agents.md) — finding an agent's ID
- [Activity](./activity.md) — where the `agent.computer_file_uploaded` entry shows up
