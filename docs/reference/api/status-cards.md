---
paperclip_version: v2026.1117.0
seo_title: Status Cards API Removed
seo_description: Check which Status Cards API routes were removed from Paperclip, and what happens to the status cards and card updates already in your database.
---

# Status Cards

The Status Cards API is no longer part of Paperclip. These routes were removed along with the Status Cards experiment:

- `/api/companies/:companyId/status-cards`
- `/api/status-cards/*`

Status cards and card updates already saved in your instance's database are kept.

For the rest of the API, start with the [API Overview](./overview.md).
