# Paperclip Docs

Source for the [Paperclip](https://github.com/paperclipai/paperclip) documentation site — user guides, API and CLI reference, adapter docs, and deployment notes.

**Read the docs:** https://docs.paperclip.ing/

## What's inside

- **Guides** — Getting started, core concepts, and day-to-day usage.
- **API reference** — Control-plane endpoints and payload schemas.
- **CLI reference** — `paperclip` command surface.
- **Adapters** — Plugin authoring and the integrations catalogue.
- **Deploy** — Self-hosting, upgrades, and operational guidance.

The site is a single static shell that renders the Markdown files in `docs/` directly — no framework, no build step required to read the raw pages.

## Build and deployment

Build a release bundle locally with:

```sh
npm run docs:build
```

Cloudflare Pages is connected directly to `paperclipai/paperclip-docs` through GitHub. There is no normal Wrangler publish step for this repo:

- Pushes to `main` deploy production at `https://docs.paperclip.ing/`.
- Pushes to other branches create Cloudflare Pages preview/canary deployments.
- Canary URLs are created by Cloudflare for each deployment, for example `https://92b9a99c.paperclip-docs-74t.pages.dev`. Use the URL shown in the Cloudflare Pages deployment row or GitHub deployment/check for the pushed branch and commit.

That auto-deploy is not guaranteed — it has silently failed to fire on a push to `main` before. After anything reader-facing lands, check the live site rather than the merge, and republish by hand if it's stale:

```sh
npm run docs:build
npx wrangler pages deploy .site --project-name paperclip-docs --branch main
node scripts/ping-indexnow.mjs
```

### IndexNow

A production deploy of `main` tells IndexNow (Bing and partner engines; not Google) about the sitemap URLs and the legacy redirect sources. `site/build-release.mjs` sends that ping only when Cloudflare Pages sets `CF_PAGES=1` and `CF_PAGES_BRANCH=main`. Preview branches, pull requests, and a local `npm run docs:build` do not ping.

The verification file is `site/2448bd8ce3ff800337f23df7b82191f0.txt`. IndexNow keys are public; there is no secret to add in Cloudflare or GitHub. The build copies that file to the site root. After a manual production republish, run `node scripts/ping-indexnow.mjs` once the new files are live, because a local build does not set `CF_PAGES`. `node scripts/ping-indexnow.mjs --dry-run` prints the payload and does not call the API.

Preview and deploy hosts on `pages.dev` are marked `noindex` by `functions/_middleware.js`. That file has to stay at the repository root: Cloudflare compiles Pages Functions from there, not from the static output. The rule checks the request hostname, so `docs.paperclip.ing` is not affected. `_headers` cannot do that; a path rule would apply on every host.

## Contributing

Spotted a typo, a broken link, or something that could be clearer? There are two easy paths, both linked from the footer of every docs page:

- **Suggest an edit** — opens the underlying Markdown file in GitHub's web editor. Make the change and submit a PR without leaving the browser.
- **Report an issue** — opens a prefilled [Docs feedback](.github/ISSUE_TEMPLATE/03-docs-feedback.yml) issue with the page URL already attached.

For larger changes, fork the repo and open a PR against `main`. Screenshots live under `docs/user-guides/screenshots/{light,dark}/` and should be provided in both themes when replacing UI captures.

### Writing pages

- **Prompts for the reader to copy.** Put text the reader should paste into an agent or assistant in a fenced block tagged `prompt`. It renders as a prompt box with a **Copy prompt** button:

  ````markdown
  ```prompt
  File a task on Saltmarsh Studio's Paperclip asking them to book the Family Plans sponsor slot in their next newsletter issue.
  ```
  ````

- **Images open in a gallery.** Every image on a page opens a full-screen gallery when clicked: arrow keys or buttons move between the page's images, Esc closes, and **Download** saves the full-resolution file. The image's alt text is the gallery caption, so write alt text as a sentence that describes what the screenshot shows.

## Community

- [Discord](https://discord.gg/m4HZY7xNG3)
- [GitHub Discussions](https://github.com/paperclipai/paperclip/discussions)

## License

Copyright (c) 2026 Paperclip Community.

The Paperclip **software** is open source — see the main [paperclip](https://github.com/paperclipai/paperclip) repository for its license.

The **documentation in this repository** is licensed under [Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International (CC BY-NC-ND 4.0)](https://creativecommons.org/licenses/by-nc-nd/4.0/). You may read and share it for non-commercial purposes with attribution. Commercial use of any kind requires prior written permission from the copyright holders. See [`LICENSE`](LICENSE) for the full text.

### Unlisted hosted beta guide

`docs/hosted-beta.md` is built at `/hosted-beta/` by `site/build-release.mjs`.
It reuses the full docs shell and initializes page tools without adding the page to the navigation/search manifest.
Keep it out of `site/content.json`: it is deliberately absent from navigation,
search, homepage listings, previous/next links, and the sitemap. It has a
`noindex` meta tag; this is a public page, not an access-controlled document.

Run `node scripts/verify-unlisted-beta.mjs` to verify root/subpath builds and
exclusion from discovery. Preview with `npm run docs:build` and `npm run docs:serve`.
