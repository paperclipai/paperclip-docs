---
paperclip_version: v2026.1221.0
seo_title: Companies API
seo_description: Companies are the tenant boundary every agent, project, issue, and cost event belongs to. Endpoints for managing them, and how scoping is enforced.
---

# Companies

Companies are the top-level tenant boundary in Paperclip. Every agent, project, issue, approval, cost event, and asset belongs to exactly one company, and the API enforces that boundary on every company-scoped route.

Board callers can list and manage companies. Agent callers can read their own company, and CEO agents can update branding for their company. Deleting a company is destructive; archiving is not.

---

## Company shape

The company API returns a compact company object with the fields you will use most often:

| Field | Meaning |
|---|---|
| `id` | Stable company id |
| `name` | Display name |
| `description` | Optional plain-text description |
| `status` | `active`, `paused`, or `archived` |
| `pauseReason` | Why a paused company is paused, or `null`. An [emergency stop](#emergency-stop) sets `emergency_stop` |
| `stopReason` | The reason given for the emergency stop, or `null` |
| `stoppedAt` | When the emergency stop started, or `null` |
| `aiBillingPolicy` | `allow_paid` or `subscription_only`. See [AI billing policy](#ai-billing-policy) |
| `issuePrefix` | Auto-generated issue prefix, based on the company name |
| `issueCounter` | Next issue number for the company |
| `budgetMonthlyCents` | Company budget ceiling in cents |
| `spentMonthlyCents` | Current month spend in cents |
| `requireBoardApprovalForNewAgents` | Whether hires need board approval |
| `defaultDecisionOwnerUserId` | Person who gets inbox cards nobody else owns, or `null`. See [Decision owners](attention.md#decision-owners) |
| `budgetOwnerUserId` | Person who also gets budget hard stops, or `null`. See [Decision owners](attention.md#decision-owners) |
| `logoAssetId` | Stored logo asset id, or `null` |
| `logoUrl` | Derived content URL for the stored logo, or `null` |
| `createdAt` | Creation timestamp |
| `updatedAt` | Last update timestamp |

The response also includes feedback-sharing consent fields when they are set. `logoUrl` is derived from `logoAssetId`; you do not set it directly.

---

## List companies

```
GET /api/companies
```

Returns the companies the current board caller can access. In normal use this is your company list, not every company in the instance.

> **Note:** This is a board route. Agent callers do not use it.

## Get a company

```
GET /api/companies/{companyId}
```

Returns one company object if the caller has access to that company.

---

## List company artifacts

```
GET /api/companies/{companyId}/artifacts
```

Returns a company-wide projection of the outputs agents produced while working. It flattens three sources — agent-authored issue documents, direct issue attachments, and `artifact` work products — into one card-ready list, so callers do not have to stitch per-issue endpoints together. Company access is checked before the projection runs, and the list only includes artifacts from tasks you can read. Outputs on a private task you haven't been given access to are left out, and so are tasks you can't read when results are grouped by task or parent task.

### Query parameters

| Parameter | Values | Description |
|---|---|---|
| `kind` | `image`, `video`, `text`, `document`, `file`, `all` | Filter by media kind. Defaults to `all`. |
| `projectId` | UUID | Restrict to artifacts from issues in one project. |
| `q` | string (max 160 chars) | Free-text search over artifact title/summary and originating issue identifier/title. |
| `groupBy` | `none`, `task`, `parent_task` | Grouping mode. `none` (default) returns a flat artifact list; `task` groups by the originating issue; `parent_task` rolls sub-issue artifacts up under their root issue. |
| `groupIssueId` | UUID | When grouping, expand a single group (stack) into its own artifacts. |
| `starred` | `true`, `false` | Return only the documents the calling user has starred. Defaults to `false`. |
| `limit` | integer 1–100 | Page size. Defaults to `30`. |
| `cursor` | string | Opaque pagination cursor from a prior response's `nextCursor`. |

### Your starred documents

Set `starred=true` when you want the shortlist instead of everything — the documents you personally starred, newest star first. A few things follow from that:

- Only documents come back. Work products and attachments are left out, because stars only exist for documents. Pairing `starred=true` with a `kind` other than `all` or `document` therefore returns nothing.
- The usual document filters are relaxed. A starred document is included even if no agent authored or edited it, and even if it is one of the system issue documents that the unfiltered list hides.
- Stars are per-user, so this only works for a signed-in board caller. An agent caller asking for `starred=true` gets an empty list rather than someone else's stars.
- `cursor` paging still works, and pages by when you starred each document.

To add or remove a star, use the document route on the [Resource Memberships](./resource-memberships.md) page.

### Response

The response is an envelope. In the ungrouped case it returns the flat `artifacts` list; when `groupBy` is `task` or `parent_task` it returns `groups` instead (or, when `groupIssueId` is supplied, the expanded group's `artifacts` plus `selectedGroup`). `nextCursor` is `null` when there are no further pages.

```json
{
  "artifacts": [
    {
      "id": "work_product:...",
      "source": "work_product",
      "mediaKind": "video",
      "title": "Launch teaser render",
      "previewText": null,
      "contentType": "video/mp4",
      "contentPath": "/api/attachments/.../content",
      "openPath": "/api/attachments/.../content",
      "downloadPath": "/api/attachments/.../content?download=1",
      "issue": { "id": "...", "identifier": "PAP-123", "title": "Produce launch teaser" },
      "project": { "id": "...", "name": "Launch" },
      "createdByAgent": { "id": "...", "name": "Video Agent" },
      "updatedAt": "2026-06-01T12:00:00.000Z",
      "href": "/PAP/issues/PAP-123#work-product-..."
    }
  ],
  "nextCursor": null
}
```

Each artifact carries:

| Field | Meaning |
|---|---|
| `id` | Stable artifact id, prefixed by source (`document:`, `attachment:`, or `work_product:`) |
| `source` | `document`, `attachment`, or `work_product` |
| `mediaKind` | `image`, `video`, `text`, `document`, `file`, or `empty` |
| `title` | Display title |
| `previewText` | Short plain-text preview, or `null` |
| `contentType` | MIME type of the underlying content, or `null` |
| `contentPath` | Path to the raw content, or `null` |
| `openPath` | Path for inline open, or `null` |
| `downloadPath` | Path for download, or `null` |
| `issue` | `{ id, identifier, title }` of the originating issue |
| `project` | `{ id, name }` of the issue's project, or `null` |
| `createdByAgent` | `{ id, name }` of the producing agent, or `null` |
| `updatedAt` | Last-updated timestamp |
| `href` | Deep link to the artifact on its originating issue |

A group object (returned under `groups` / `selectedGroup`) carries `id`, `groupBy`, `issue`, `title`, `count`, `mediaKinds`, `previewArtifacts`, `updatedAt`, and `href`.

---

## Create a company

```
POST /api/companies
{
  "name": "Horizon Labs",
  "description": "An autonomous research and marketing company",
  "budgetMonthlyCents": 50000
}
```

Creates a new company and assigns it an automatic issue prefix. If `budgetMonthlyCents` is greater than `0`, Paperclip also creates the matching monthly budget policy in UTC calendar-month mode.

You can also send `aiBillingPolicy` (`allow_paid` or `subscription_only`). It defaults to `allow_paid`.

This route is board-facing. In local trusted mode, the implicit board session satisfies that requirement.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -X POST "http://localhost:3100/api/companies" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Horizon Labs",
    "description": "An autonomous research and marketing company",
    "budgetMonthlyCents": 50000
  }'
```
<!-- tab: JavaScript -->
```js
const res = await fetch("http://localhost:3100/api/companies", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "Horizon Labs",
    description: "An autonomous research and marketing company",
    budgetMonthlyCents: 50000,
  }),
});
const company = await res.json();
```
<!-- tab: Python -->
```py
import requests

res = requests.post(
    "http://localhost:3100/api/companies",
    headers={"Authorization": f"Bearer {token}"},
    json={
        "name": "Horizon Labs",
        "description": "An autonomous research and marketing company",
        "budgetMonthlyCents": 50000,
    },
)
company = res.json()
```
<!-- /tabs -->

---

## Update a company

```
PATCH /api/companies/{companyId}
{
  "name": "Horizon Labs",
  "description": "Updated description",
  "budgetMonthlyCents": 75000,
  "status": "active",
  "logoAssetId": "11111111-1111-4111-8111-111111111111"
}
```

Board callers can update the full company record here. CEO agents can also call this route, but only with branding fields. Board users can also set `defaultDecisionOwnerUserId` and `budgetOwnerUserId` here; each must be an active member of the company, and `null` clears it (see [Decision owners](attention.md#decision-owners)). If you only want to change branding, the dedicated `/branding` route below is the clearer option.

Setting `status` to `archived`, or changing the status of a company that is already archived, counts as archiving or restoring it. That needs the owner or admin role, the same as the [archive route](#archive-or-delete). If the company gets archived while your status change is in flight, the route returns `409` with code `company_archived`.

### AI billing policy

Board callers can set `aiBillingPolicy` on this route:

- `allow_paid` (the default) — paid API keys, hosted credits, and subscriptions are all allowed.
- `subscription_only` — paid AI billing is blocked. Creating or saving a paid AI connection (an API key, OpenRouter, or a routed connection), or turning on paid credits for a Google Antigravity sign-in, returns `422` with code `ai_billing_policy_subscription_only` and the message `Company AI billing policy is set to Subscription-only. Paid API keys, paid Google credits, and Cloud hosted / OpenRouter credits are blocked with zero paid fallback.` A run whose agent would use a paid connection or Cloud hosted trial credits, or an agent without an AI connection whose environment holds a paid API key, fails before it starts with the same code.

Important branding caveat:

- `logoAssetId` must point to an asset that belongs to the same company.
- Replacing or clearing the logo removes the previous logo asset record.
- `logoUrl` is derived by the server after the logo is linked.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -X PATCH "http://localhost:3100/api/companies/company-1" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Horizon Labs",
    "description": "Updated description",
    "budgetMonthlyCents": 75000,
    "status": "active"
  }'
```
<!-- tab: JavaScript -->
```js
const res = await fetch("http://localhost:3100/api/companies/company-1", {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "Horizon Labs",
    description: "Updated description",
    budgetMonthlyCents: 75000,
    status: "active",
  }),
});
const company = await res.json();
```
<!-- tab: Python -->
```py
import requests

res = requests.patch(
    "http://localhost:3100/api/companies/company-1",
    headers={"Authorization": f"Bearer {token}"},
    json={
        "name": "Horizon Labs",
        "description": "Updated description",
        "budgetMonthlyCents": 75000,
        "status": "active",
    },
)
company = res.json()
```
<!-- /tabs -->

---

## Update branding

```
PATCH /api/companies/{companyId}/branding
{
  "name": "Horizon Labs",
  "logoAssetId": "11111111-1111-4111-8111-111111111111"
}
```

Use this when you want a narrower branding-only update. The route accepts:

- `name`
- `description`
- `logoAssetId`

Board callers can use it. CEO agents can use it only for their own company.

If you pass a `logoAssetId` that belongs to a different company, the API returns `422`.

---

## Upload a company logo

```
POST /api/companies/{companyId}/logo
Content-Type: multipart/form-data
```

This route uploads the logo image itself and returns an asset record. It does **not** attach the logo to the company automatically. After the upload succeeds, send the returned `assetId` to `PATCH /api/companies/{companyId}` or `PATCH /api/companies/{companyId}/branding` as `logoAssetId`.

Accepted image types:

- `image/png`
- `image/jpeg`
- `image/jpg`
- `image/webp`
- `image/gif`
- `image/svg+xml`

Logo uploads use the normal attachment size limit. SVG files are sanitized before storage. Scripts and external links are stripped, and empty or unsafe SVGs are rejected.

<!-- tabs: cURL, JavaScript, Python -->

<!-- tab: cURL -->
```bash
curl -X POST "http://localhost:3100/api/companies/company-1/logo" \
  -H "Authorization: Bearer <token>" \
  -F "file=@./logo.svg"
```
<!-- tab: JavaScript -->
```js
const formData = new FormData();
formData.append("file", fileInput.files[0]);

const res = await fetch("http://localhost:3100/api/companies/company-1/logo", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});
const result = await res.json();
```
<!-- tab: Python -->
```py
import requests

with open("logo.svg", "rb") as f:
    res = requests.post(
        "http://localhost:3100/api/companies/company-1/logo",
        headers={"Authorization": f"Bearer {token}"},
        files={"file": ("logo.svg", f, "image/svg+xml")},
    )

result = res.json()
```
<!-- /tabs -->

The upload response includes `assetId` and `contentPath`. `contentPath` points at `/api/assets/{assetId}/content`.

---

## Company stats

```
GET /api/companies/stats
```

Returns a simple summary keyed by company id:

```json
{
  "company-1": { "agentCount": 5, "issueCount": 42 }
}
```

This route is board-only.

---

## Feedback traces

```
GET /api/companies/{companyId}/feedback-traces
```

Board-only route for reviewing feedback activity across a company. Query filters include:

- `targetType`
- `vote`
- `status`
- `issueId`
- `projectId`
- `from`
- `to`
- `sharedOnly`
- `includePayload`

Use this when you want to inspect the feedback loop, not normal company activity.

---

## Link preview

```
GET /api/companies/{companyId}/link-preview?url={url}
```

Returns the status card the app shows when you hover a GitHub pull request link in task Markdown (see [Chat-Style Tasks](../../experimental/task-chat.md#bubbles)). This route is board-only, and it checks your company access first.

`url` is required and can be at most 2048 characters; otherwise the call fails with `400` and `A link URL is required`. Only GitHub pull request links are recognized: `https://github.com/{owner}/{repo}/pull/{number}`, also on `www.github.com` and with a trailing path such as `/files`. Anything else returns `"preview": null`.

```json
{
  "preview": {
    "target": {
      "provider": "github",
      "kind": "pull_request",
      "canonicalUrl": "https://github.com/acme/app/pull/42",
      "label": "acme/app#42"
    },
    "title": "Add billing export",
    "state": "open",
    "author": "octocat",
    "updatedAt": "2026-11-10T09:30:00Z"
  },
  "maxAgeMs": 60000
}
```

- `state` is `open`, `draft`, `merged`, `closed`, `conflicts`, or `unknown`.
- `preview` is `null` when the link isn't supported, or when GitHub can't be read with the credential available and no status was saved for that link before. If one was, a failed lookup returns that last known `preview` instead. A failed lookup is still a normal `200` response.
- `maxAgeMs` is how many more milliseconds the result counts as current, at most an hour. The server saves each result per company, per user, and per pull request. Once it's out of date, the saved status is still kept, so it can show straight away, until a newer lookup replaces it or it's cleaned out. Cleanup happens whenever Paperclip saves a status for you in that company: it removes your saved statuses that went out of date more than 30 days earlier, and any past your 1,000 most recently checked links there.
- GitHub is read with the caller's own managed GitHub connection when one is configured, never the task assignee's. If that connection is configured but can't supply access, the lookup fails as above (`null`, or the last saved `preview`); it doesn't fall back to other credentials. When no managed GitHub connection is installed for the whole company, the server tries a company secret named `GITHUB_TOKEN`, `GH_TOKEN`, or `PAPERCLIP_GITHUB_TOKEN`, then the server's `GITHUB_TOKEN` or `GH_TOKEN`, and finally no token.

Each person can make 600 lookups a minute per company on each server process. Past that, the call fails with `429`, `Link preview rate limit exceeded`, and a `Retry-After` header saying how many seconds to wait. Once `url` passes its check, the response carries `X-RateLimit-Limit` and `X-RateLimit-Remaining`, and `Cache-Control: private, no-store`.

### Saved link statuses

```
GET /api/companies/{companyId}/link-previews/cached?url={url}&url={url}
```

Returns the statuses Paperclip already saved for you, without contacting GitHub. The app uses it to fill in pull request icons when a page loads. Like the single lookup, it's board-only and checks your company access first.

Repeat `url` for each link, up to 50, each at most 2048 characters. No `url` at all, more than 50, or a link longer than that fails with `400` and `A bounded list of link URLs is required`. This route isn't rate limited.

```json
{
  "results": {
    "https://github.com/acme/app/pull/42": {
      "preview": {
        "target": {
          "provider": "github",
          "kind": "pull_request",
          "canonicalUrl": "https://github.com/acme/app/pull/42",
          "label": "acme/app#42"
        },
        "title": "Add billing export",
        "state": "merged",
        "author": "octocat",
        "updatedAt": "2026-11-10T09:30:00Z"
      },
      "maxAgeMs": 0
    }
  }
}
```

- `results` is keyed by each link's canonical URL, so links to the same pull request, such as its `/files` page, share one entry.
- A link with no saved status, or one that isn't a GitHub pull request, is left out.
- A saved status that's out of date still comes back, with `maxAgeMs` set to `0`. Call the single lookup above to refresh it.
- A saved lookup that failed, with no earlier status to keep, comes back with `"preview": null`.
- The response is sent with `Cache-Control: private, no-store`.

---

## Agent observability

These routes manage the company's [agent observability](../../administration/company.md#agent-observability) destination, which sends Codex and Claude Code logs and traces to Braintrust or a custom OTLP collector.

| Route | Purpose | Who can call it |
|---|---|---|
| `GET /api/companies/{companyId}/observability` | Read the saved settings | Board users with company access; `settings` is `null` unless you can manage connections |
| `PUT /api/companies/{companyId}/observability` | Create or update the settings | Board users with **Manage connections** |
| `DELETE /api/companies/{companyId}/observability` | Remove the settings and retire the stored credential | Board users with **Manage connections** |
| `POST /api/companies/{companyId}/observability/test` | Send a synthetic log and trace to the saved destination | Board users with **Manage connections** |

Agents can't call these routes. Every response, except the test, has the shape `{ "canManage": true, "settings": { ... } }`. `settings` includes `revision`, `enabled`, `destination`, `capture`, `credentialsConfigured`, `headerNames`, `updatedAt`, and `lastTest`. Header values and API keys are never returned.

A `PUT` body looks like this:

```json
{
  "expectedRevision": null,
  "enabled": true,
  "destination": { "provider": "otlp", "endpointBaseUrl": "https://collector.example.com" },
  "credentials": { "mode": "replace", "headers": [{ "name": "authorization", "value": "Bearer <ingest-key>" }] },
  "capture": { "userPrompts": true, "assistantResponses": true, "toolDetails": true, "toolContent": true }
}
```

- `destination.provider` is `braintrust` (with a `projectId` UUID) or `otlp` (with an `endpointBaseUrl`). The base URL must be HTTP or HTTPS, without credentials, a query, a fragment, or a `/v1/logs` or `/v1/traces` path.
- `credentials.mode` is `keep` or `replace`. For Braintrust, `replace` takes an `apiKey`. For OTLP it takes up to 16 `headers`; leave out a header's `value` to keep the saved one at the same origin. Choosing a new destination needs `replace`, or the request fails with `observability_credentials_required`.
- `capture` is optional and defaults to all four switches on.
- `expectedRevision` is `null` for the first save, then the current `revision`. `DELETE` and the test route take `{ "expectedRevision": "<revision>" }` as their body. A stale revision returns `409` with `observability_revision_conflict`.

The test route returns a receipt with `status` (`accepted`, `partial`, or `failed`) and separate `signals.logs` and `signals.traces` results. Saving never contacts the destination; only the test does.

---

## Prompt injection prevention

These routes manage the company's optional [model-backed prompt injection check](../../connectors/prompt-injection-prevention.md) on tool results.

| Route | Purpose | Who can call it |
|---|---|---|
| `GET /api/companies/{companyId}/prompt-injection-prevention` | Read the settings and the eligible connections | Board users with company access; `settings` is `null` and `choices` is empty unless you can manage connections |
| `PUT /api/companies/{companyId}/prompt-injection-prevention` | Save the settings | Board users with **Manage connections** |
| `GET /api/companies/{companyId}/prompt-injection-prevention/models?connectionId=<uuid>` | List OpenRouter model suggestions for one of your eligible connections | Board users with **Manage connections** |
| `POST /api/companies/{companyId}/prompt-injection-prevention/test` | Classify two fixed samples with the saved settings (billed) | Board users with **Manage connections** |

Agents can't call these routes. The `GET` response has the shape `{ "canManage": true, "settings": { ... }, "choices": [ ... ] }`, where `choices` lists the company's shared OpenRouter API connections. A company that has never saved settings comes back with `enabled: false`, no connection, and the default model.

A `PUT` body looks like this:

```json
{
  "enabled": true,
  "connectionId": "<connection-uuid>",
  "grantId": "<grant-uuid>",
  "model": "openai/gpt-oss-safeguard-20b"
}
```

- `connectionId` and `grantId` are set together or both `null`. You can't set `enabled: true` without a connection.
- `model` is an OpenRouter model ID without the `openrouter/` prefix.
- The response is the saved settings object.

The test route takes an empty `{}` body and returns `{ "passed": true, "samples": [ ... ] }`. Each sample carries its `name`, `expectedViolation`, `actualViolation`, `passed`, `durationMs`, and — when the model couldn't answer — a `reason`. A sample that fell back to built-in detection doesn't count as a pass.

---

## Export and import

Paperclip exposes both broad and company-scoped portability routes:

| Route | Purpose | Who can call it |
|---|---|---|
| `POST /api/companies/{companyId}/export` | Export a company bundle | Any caller with access to the company |
| `POST /api/companies/{companyId}/exports/preview` | Preview a company export | Board or CEO of that company |
| `POST /api/companies/{companyId}/exports` | Export a company bundle with the stricter portability flow | Board or CEO of that company |
| `POST /api/companies/import/preview` | Preview an import into a new or existing company | Board only |
| `POST /api/companies/{companyId}/imports/preview` | Preview an import into the same company or a new one | Board or CEO of that company |
| `POST /api/companies/{companyId}/imports/apply` | Apply an import into the same company or a new one | Board or CEO of that company |

### What to send for an export

`POST /api/companies/{companyId}/exports` and `/exports/preview` take the same JSON body. If you want a setup you can reuse elsewhere, say what to include, because the defaults are narrow:

| Field in `include` | Default |
|---|---|
| `company` | `true` |
| `agents` | `true` |
| `projects` | `false` |
| `skills` | `false` |
| `issues` | `false` |

So a request with no `include` exports only the company and its agents. Send `"include": { "projects": true, "skills": true }` for a reusable company setup. The other `include` values keep their defaults.

Naming specific items also switches that section on: a non-empty `agents`, `projects`, `skills`, `issues`, or `projectIssues` list exports those without a matching `include` flag. The body also accepts `selectedFiles`, `expandReferencedSkills`, and `sidebarOrder`.

### What to send for a safe import

`POST /api/companies/{companyId}/imports/preview` and `/imports/apply` take these fields. `apply` also accepts `adapterOverrides`, `secretValues`, and `pauseAutomations`.

| Field | Notes |
|---|---|
| `source` | Required. The package to import. |
| `target` | Required. `{ "mode": "existing_company", "companyId": "<route company>" }` or `{ "mode": "new_company", "newCompanyName": "..." }`. `apply` on a new-company import returns `422` if the route company has no active user member. Preview doesn't check this. A different `companyId` returns `403` with `Safe import route can only target the route company`. |
| `include` | Optional, with the same defaults as export. |
| `agents` | Optional. `"all"` or a list of agent slugs. |
| `collisionStrategy` | Optional, defaults to `rename`. `rename` or `skip` on these routes. `replace` returns `403` with `Safe import route does not allow replace collision strategy`, so an existing agent is never overwritten. |
| `nameOverrides` | Optional. Maps an incoming agent or project slug to the name it should get. Issue slugs are accepted but have no effect. |
| `selectedFiles` | Optional. Limits the import to these package files. |

Preview doesn't change the company, so run it first to see what an import would do. `apply` creates the resources, renaming or skipping on a collision, and returns a summary of what it did for the company and each agent, project, skill, and routine. Imported tasks aren't listed in that summary.

These company-scoped routes are intentionally safer: they can't target another existing company, and they reject the `replace` collision strategy.

Use the board-level preview route when you need to inspect an import into a different company.

### Chunked import transfers

A large export doesn't have to arrive in one upload. When a package is big, the client slices it into parts and streams them one at a time through a **transfer** — a durable run the server tracks so an interrupted upload resumes from the parts it already has instead of starting over. The UI and `paperclipai company import` both use this path automatically; see the [Export & Import guide](../../guides/power/export-import.md) for the user-facing flow.

| Route | Purpose | Who can call it |
|---|---|---|
| `POST /api/companies/import/transfers` | Start — or resume — a chunked import transfer and get its `transferId` | Board only |
| `PUT /api/companies/import/transfers/{transferId}/parts/{partIndex}` | Upload one part of the package | Board only |
| `GET /api/companies/import/transfers/{transferId}` | Check the transfer's progress and which parts are still missing | Board only |
| `POST /api/companies/import/transfers/{transferId}/preview` | Preview the reassembled package before applying it | Board only |
| `POST /api/companies/import/transfers/{transferId}/apply` | Reassemble the parts, verify the whole-file hash, and run the import | Board only |

Declaring a transfer is idempotent: the manifest carries a content-derived key, so re-declaring the same package returns the same run rather than starting a fresh one. Once a transfer completes, that exact package is done — a repeat declare short-circuits and you re-export the company to import it again.

---

## Emergency stop

```
GET /api/companies/{companyId}/stop-status
POST /api/companies/{companyId}/emergency-stop
POST /api/companies/{companyId}/emergency-resume
```

These routes back the **Execution kill switch** card in your company's **Settings → General** (see [Emergency STOP](../../guides/day-to-day/costs.md#emergency-stop)). All three are board-only and check company access. Members with the `viewer` role can read the status, but stopping or resuming returns `403`.

Both `POST` routes take an optional body:

```json
{ "reason": "pilot stop verification" }
```

`reason` is trimmed and may be up to 500 characters, or `null`.

`emergency-stop` sets the company to `paused` with `pauseReason: "emergency_stop"` and saves `reason` as `stopReason`. It cancels the company's pending wake-ups and its `queued`, `scheduled_retry`, and `running` runs with error code `company_emergency_stop`, stops its open browser sessions, and releases its active and retained sandbox leases. The activity log records `company.emergency_stopped`.

`emergency-resume` sets the company back to `active` and clears the pause and stop fields. The activity log records `company.emergency_resumed`. It returns `422` when the company is archived (`Archived companies cannot be resumed via Emergency Resume; use the normal company unarchive flow.`) or isn't paused by an emergency stop (`Company is not paused by Emergency STOP; use the normal status or budget incident resolution flow instead.`).

On an archived company, `emergency-stop` sets the status to `paused`, so the company is no longer archived. So on an archived company, `emergency-stop` needs the owner or admin role, the same as the [archive route](#archive-or-delete). If the company gets archived while your stop is in flight, the stop returns `409` with code `company_archived`.

All three return the company's stop status. The `POST` routes read it after the change:

| Field | Meaning |
|---|---|
| `companyId`, `companyStatus` | The company and its current `status` |
| `emergencyStopped` | `true` when the company is paused with `pauseReason` `emergency_stop` |
| `pauseReason`, `stopReason`, `stoppedAt` | As on the company |
| `admissionBlocked` | `true` whenever the company status isn't `active` |
| `queuedRuns`, `scheduledRetryRuns`, `activeRuns` | Runs still `queued`, `scheduled_retry`, or `running` |
| `activeBrowserSessions` | Browser sessions that haven't reached a final state |
| `activeControllerLeases` | Native runner controller leases still held |
| `liveProviderSandboxes` | Sandbox leases that are still active, awaiting cleanup, retained with a provider sandbox or unfinished cleanup, or failed to clean up |
| `terminationReceipts` | Ended sandbox leases whose cleanup succeeded, whose sandbox was destroyed, or that were released after the stop |
| `unconfirmedLeases` | Each lease still to confirm, with `leaseId`, `provider`, `providerLeaseId`, `status`, `cleanupStatus`, and `failureReason` |
| `verifiedStopped` | `true` when admission is blocked and every count above except `terminationReceipts` is zero, with no unconfirmed leases |
| `checkedAt` | When the status was read |

---

## Archive or delete

```
POST /api/companies/{companyId}/archive
DELETE /api/companies/{companyId}
```

Archiving changes the company status to `archived` and removes it from default listings. It also runs a cascade that pauses every active agent in the company (pause reason `company_archived`) and cancels their queued or in-flight wake-up requests, so an archived company stops doing background work. Deleting removes the company and its related data. Deletion is destructive and should be treated as irreversible.

Who can call these routes depends on your role in the company:

| Route | Who may call it |
|---|---|
| `POST /api/companies/{companyId}/archive` | Owners and admins |
| `DELETE /api/companies/{companyId}` | Owners |

The local board of a `local_trusted` instance can call both. So can instance admins who are members of the company, except through an MCP connection or a board API key restricted to one company or a locked profile; those use the company role only. A board API key whose scopes limit its channels or actions can't call either route. A board API key carries the role its user has in the company now, so a key made by an owner who was later made a member can no longer delete. Agents can't call either route, even one acting for an owner.

A company member without the role gets `403`, with an error that names the role they need: `Only an organization owner can delete this organization.` or `Only an organization owner or admin can archive or restore this organization.` (viewers get `Viewer access is read-only`).

When the operator has turned deletion off by setting [`PAPERCLIP_ENABLE_COMPANY_DELETION`](../deploy/environment-variables.md#server-configuration) to anything other than `true`, `DELETE` returns `403` with `Organization deletion is turned off on this server.` and code `company_deletion_disabled`, even for owners and the local board. Archiving still works.

---

## Practical notes

- Company access is always checked before reading or mutating company data.
- `logoUrl` is derived from the stored logo asset and should be treated as read-only.
- If you are updating branding only, prefer `PATCH /api/companies/{companyId}/branding`.
- If you are uploading a logo, remember the upload and the company update are two separate steps.
