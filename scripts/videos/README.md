# Video tutorials

Records the published Paperclip release and renders each tutorial in light and dark. [PROPOSAL.md](PROPOSAL.md)
explains the five formats, and [TUTORIALS.md](TUTORIALS.md) lists the walkthroughs in the series, made and to come.

```sh
npm run videos:render                     # render what changed since the last run
npm run videos:check                      # report what a new release changed, render nothing
npm run videos:render -- --only 1,5 --all # render the named tutorials, changed or not
```

Output goes to `out/` (not in git): `<tutorial>/{light,dark}.mp4`, a poster `.jpg` for each, `captions.vtt`, and
`manifest.json`, which the next run compares against. A run exits 1 if a tutorial failed. `videos:check` also exits
1 if anything changed.

## Requirements

- Node 24.11 or newer, `ffmpeg` with libx264, `bash` and `jq`.
- Playwright's Chromium, set up as for the [screenshot pipeline](../screenshots/README.md).
- A normal user account. The demo's Postgres does not start as root.
- A start time between 09:40 and 24:00 UTC, because the demo company's story is pinned to 09:40 UTC.

The release is installed from npm into `~/.cache/paperclip-docs/videos` (`PAPERCLIP_VIDEO_CACHE` moves it). No
Paperclip checkout is needed. `--at <version>` records a specific release. Two seed steps fail on purpose, because
bundled plugins are not in the npm package. No tutorial shows one.

## What counts as a change

- A new Paperclip release, for the tutorials that film the product.
- The text on screen, leaving out dates, numbers and IDs.
- The tutorial's own file, or anything in `stage/`.
- For a page video, the page's text and screenshots.

## Adding a tutorial

Add a file to `tutorials/`. The export has `id`, `format`, `size`, `eyebrow`, `title`, `end` and `url`, plus:

| Format | Needs |
| --- | --- |
| `walkthrough`, `split`, `tip` | `viewport` and `record(rec, { cli, api, db })` |
| `page` | `page`, a docs file with at least three illustrated sections |
| `explainer` | `scenes`, each naming the docs sentence it rests on, and a drawing in `stage/explainer.js` |

`rec` has `open`, `show`, `click`, `point`, `type`, `press` and `terminal`. Each takes a `caption` and a `focus` for
the camera. `show` also takes a `mark`, which gets an outline. Captions time themselves from their length, and
`pace: "brisk"` (see `PACE` in `lib/timing.mjs`) moves everything faster. Walkthroughs use it, with lines of ten words
or fewer. `api(method, path, body)`
calls the demo's API, to set up the screen a tutorial starts from. `db(fn)` runs SQL on the demo, for what only an agent
can do, such as handing in a plan.

Tutorials can run in any order, so each must leave the demo as it found it. Delete what you create, or set
`changes: true` for something that cannot be undone, such as an approval. The run then puts the seeded demo back before
the next tutorial, which takes about 10 seconds. With `--attach` it does not, because that demo is yours.

The demo has no internet and no accounts. `lib/stand-in.mjs` answers for the outside services that tutorials connect to
(a Claude API key and Notion). It stops the run if the product code it hooks into has changed.

## When a run fails

The message names the tutorial and the step. Usually a label changed: open the tutorial file, fix the locator and
the caption, then run `npm run videos:render -- --only <id>`. The previous video stays in place until that works.
