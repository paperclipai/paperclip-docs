---
paperclip_version: v2026.1221.0
seo_title: Cases API Removed
seo_description: Check which Cases, case handoff and case workflow API routes were removed from Paperclip, and what happens to case records already in your database.
---

# Cases

The Cases API is no longer part of Paperclip. These routes were removed along with the Cases experiment:

- `/api/companies/:companyId/cases`
- `/api/cases/*`
- `/api/issues/:id/cases`
- `/api/companies/:companyId/case-handoffs`
- `/api/companies/:companyId/workflows`
- `/api/workflows/*`

Case records already saved in your instance's database are kept.

For the rest of the API, start with the [API Overview](./overview.md).
