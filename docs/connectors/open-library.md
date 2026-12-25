---
paperclip_version: v2026.1221.0
seo_title: Open Library Connector
seo_description: Books, authors, works, and subjects, plus ISBN lookup. Connect with no credentials required and set per-action permissions in Paperclip.
---

# Open Library

Books, authors, works, and subjects, plus ISBN lookup.

## Before you connect

- No Open Library account or API key is required. This connector reads from Open Library's public API.

## Connect Open Library

1. Open **Plugins**, select **Open Library**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Connect** to enable the connector without signing in.

Open Library provides a free, public read-only REST API at `https://openlibrary.org` with no account or API key required. Click Connect to enable book, author, subject, and ISBN lookups for your agents.

Paperclip connects to `https://openlibrary.org`.

## What agents can do

Paperclip classifies Open Library's tools by risk level:

- **Read** — `open_library_get_author`, `open_library_get_subject`, `open_library_get_work`, `open_library_list_author_works`, `open_library_lookup_isbn`, `open_library_search_authors`, and `open_library_search_books`.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

This connector reads public data from Open Library and does not access a private account. You can still restrict which agents may use it or toggle individual actions on the **Permissions** tab. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Open Library, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/open-library/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Open Library documentation](https://openlibrary.org/developers/api)
