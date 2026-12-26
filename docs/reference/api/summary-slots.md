---
paperclip_version: v2026.1221.0
seo_title: Summary Slots API Removed
seo_description: Check which Summary Slots API routes were removed from Paperclip with the Summaries experiment, and what happens to summaries already in your database.
---

# Summary Slots

The Summary Slots API is no longer part of Paperclip. These routes were removed along with the Summaries experiment and the built-in Summarizer agent:

- `/api/companies/:companyId/summary-slots/*`

Summary slots already saved in your instance's database are kept.

For the rest of the API, start with the [API Overview](./overview.md).
