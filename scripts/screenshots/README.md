# Screenshot pipeline

Light and dark screenshots of the Paperclip UI at 1440×900 @2x, taken from a demo company seeded into a
throw-away local instance. PNGs land in `docs/user-guides/screenshots/{light,dark}/` and go to review in a PR;
nothing is pushed automatically.

There are two demo companies:

- **Saltmarsh Studio**, a company on its first day: one agent ("CEO"), photographed at five points as it
  grows (`saltmarsh-empty`, `saltmarsh-ceo`, `saltmarsh-strategy`, `saltmarsh-tasks`, `saltmarsh-working`).
  It is seeded first, so it is the instance's first company.
- **Larkspoon**, a family grocery-list app run by a small team of agents and three people, with three weeks
  of history. Most targets show Larkspoon after its last phase.

The story is pinned to one day ("D0", "now" is 09:40 UTC), so every relative time in a shot ("2h ago",
"Yesterday") is the same on every run.

## Prerequisites

1. **A Paperclip checkout at the commit you want to show.** Pass `--at <tag or commit>` and the pipeline keeps
   its own (`lib/checkout.mjs`): it clones once into `~/.cache/paperclip-sync/screenshots-checkout`
   (`PAPERCLIP_SCREENSHOT_CHECKOUT` to move it), checks out that commit, runs `pnpm install --frozen-lockfile`
   when the lockfile changed, and builds the plugin SDK and the two bundled plugins the seed installs. It needs
   `git` and `pnpm` on `PATH`. To capture from a checkout of your own instead, leave `--at` out and point
   `PAPERCLIP_REPO` at it, with dependencies installed and `@paperclipai/plugin-llm-wiki` and
   `@paperclipai/plugin-file-browser-example` built (a missing `dist/` fails the surfaces phase and names the
   command to run). The pipeline runs the server from source (`cli/src/index.ts` through the server's `tsx`).
2. **Node 24.11 or newer** for the server. The scripts use the Node that runs them unless
   `PAPERCLIP_SCREENSHOT_NODE` names another binary; an older version stops the run with a clear message.
3. **Playwright Chromium.** `npx playwright install chromium` once, or set `PAPERCLIP_SCREENSHOT_CHROMIUM` to a
   Chromium executable. A missing browser fails the run with both fixes named (`lib/browser.mjs`).

**Settings for this machine** go in `~/.config/paperclip-docs/screenshots.env` (or the file
`PAPERCLIP_SCREENSHOT_ENV` names), one `KEY=VALUE` per line. Every pipeline script reads it
(`lib/local-env.mjs`), so an unattended run needs no shell profile. Only the pipeline's own variables are taken
from it, and one already set in the environment wins:

```sh
PAPERCLIP_SCREENSHOT_NODE=/path/to/node-24/bin/node
PAPERCLIP_SCREENSHOT_CHROMIUM=/path/to/chromium
```

## One command

```sh
npm run screenshots:refresh -- --at v2026.1214.0 --all     # every image, from that release
npm run screenshots:peer -- --at v2026.1214.0              # the six two-instance images, afterwards
```

**Capture window: run between 09:40 and 24:00 UTC, ideally right after 09:40.** Only the browser clock is
pinned to the story's "now"; the server uses the real clock. The 14-day charts end on the server's date and
status cards count today's usage by it, so outside the story's day they are off by a day; `run.mjs` refuses to
start a full run then (`--any-time` overrides; `--serve` only warns). Inside the window the only drift is in
server-counted runtimes of live runs (a task's "including sub-tasks" runtime), which run ahead by the minutes
past 09:40; the run warns after 60 minutes. Live runs are kept "producing output" (their last-output time is
set to the server's time before each shot), so no shot shows an "Output silence" warning. The work timeline
ends its window at the server's "now" and counts live runs up to it, so its two targets pin the window's end
to the story's "now" (`TIMELINE_NOW` in `routes.mjs`).

**The capture weekday does not change the data.** Weekday names on screen (a routine's "Every …", the launch
day) follow the capture day, but which run happens when is fixed relative to D0: the run plan's quiet days sit
at fixed offsets, not on calendar weekends. Month-to-date figures are exact on any day; only how a run's cost
splits around the first of the month moves. Wait texts and selectors in `routes.mjs` must therefore never
contain a weekday name or a date.

1. **Isolated instance** (`lib/instance.mjs`). A new home directory (temp dir unless
   `PAPERCLIP_SCREENSHOT_HOME` is set), a config generated with `onboard --yes`, embedded Postgres on a free port
   found by scanning up from 54330 (never the default 54329 a real local instance uses), server on
   `PAPERCLIP_SCREENSHOT_PORT` (default 3197), loopback only.
   - **Offline by construction.** The heartbeat scheduler is off and telemetry is off (env and config).
     `PATH` starts with a stub directory that answers for every agent CLI (claude, codex, cursor `agent`, gemini,
     grok, opencode, …): each stub logs its call to `<home>/cli-stub-calls.log` and exits 127, so no real agent and
     no model provider is ever reached. The run reports how many calls the stubs caught (setup probes only).
   - The child gets a small environment allowlist; your database URL, provider keys and tokens are not passed on.
2. **Seed** (`seed/index.mjs`). Each company is a list of phases; Saltmarsh's are its five snapshots,
   Larkspoon's are `org`, `history`, `features`, `surfaces`, `new-shots`, `finalize`. Phases write through the product's REST API first, so the server applies its own side
   effects, and use SQL only to place rows on the story timeline or to record states the product reaches on its
   own but the seed cannot drive offline (a finished agent run, a cached GitHub pull request). `finalize` always
   runs last: it dates everything onto the story clock and moves setup noise out of Recent Activity.
   Every step is recorded; the seed throws at the end with the full list if any step failed.
3. **Captures between phases.** A phase may declare `capture: "<name>"` (`seed/<company>/`); right after it
   is seeded, the targets with `phase: "<name>"` are shot. Saltmarsh's day-one screens use this. Targets with
   `phase: "pre-seed"` are shot before any company exists; `phase: "classic"` targets are shot last (see
   `classic` below).
4. **Capture** (`capture.mjs`). Each target is shot in both themes with the browser's `Date` frozen at the
   story's "now" plus 45 s (timers keep running, so a slow load cannot shift "5m ago" in one theme only),
   locale en-US, timezone UTC and reduced motion. Scrollbars are hidden in both themes (only the dark theme
   gives them width, which made light and dark crops differ by 8 px). Before each shot the engine clears
   focus from buttons and links and moves the pointer to the corner, so no focus ring or hover state is left
   from the steps. Opening a task would record it in the user's Recents and
   reorder the sidebar for the next shot, so that call is answered locally; the seeded Recents stay put. A target fails, and keeps its old PNG, if the page stays
   blank, its `readyText` never appears, a step fails, or a clip element is missing. Right before every shot,
   in both themes, the engine also checks that the page is in the requested theme, the app shell (`<main>`)
   holds real text, and the paperclip loading splash, the startup-error panel, skeletons and "Loading…"
   placeholders are gone (lazy route chunks can bring the splash back after an earlier check passed). The
   written image is then checked too: a near-uniform image (under 1% of pixels away from the dominant colour,
   which is what a splash or blank page looks like) fails the target. Each PNG is written to a temp file
   outside the repo and moved into place only on success.
5. **Registry and text fingerprint.** `sync-registry.mjs` merges routes and `dependsOn` into `registry.json`;
   captured entries are stamped with the checkout's commit. The text a reader can see in each shot is written to
   `baseline-text.json`, with dates, numbers and ids replaced by placeholders (see "Dry capture" below).
6. **Teardown.** The server and Postgres stop on success, on error and on Ctrl-C; the home is removed unless
   `--keep`. The exit code is 1 when anything failed, with a summary of every failure.

Timings on a laptop: first boot about 80-130 s (519 migrations), seed about 4 min, then roughly 20-60 s per
target while the dev server compiles each page for the first time.

## Flags

`npm run screenshots:refresh -- <flags>` (`run.mjs`):

| Flag | Effect |
|---|---|
| `--only a,b` | Only targets whose name contains `a` or `b`. |
| `--theme light\|dark\|both` | Themes to shoot (default both). |
| `--all` | Re-shoot every target. Default: only stale ones (no PNG yet, or shot against a different checkout commit). |
| `--stale f1,f2` | Only these registry files. |
| `--keep` | Keep the instance home after the run (inspect it, or reuse it). |
| `--any-time` | Run outside the capture window (see above). |
| `--at <ref>` | Capture from the pipeline's own checkout of this product tag or commit (see "Prerequisites"). |
| `--out <dir>` | Dry run: images, `text.json` and `result.json` go to `<dir>`; the docs images, the registry and the text baseline are not touched, and a failed seed phase does not stop the run. `screenshots:check` uses it. |
| `--serve` | Boot and seed, then stay up for iterating; Ctrl-C stops it. |
| `--reuse` | Start on an existing `PAPERCLIP_SCREENSHOT_HOME` instead of a new one (with `--skip-seed` to skip seeding). |

`npm run screenshots:refresh:all` is `--all`; `npm run screenshots:serve` is `--serve`.

## Other scripts

| npm script | File | Use |
|---|---|---|
| `screenshots:seed` | `seed/index.mjs` | Seed a running instance (`--company`, `--from`, `--until`, `--only <step>`). Writes `.seed-ids.json` (gitignored) for route tokens. |
| `screenshots:capture` | `capture.mjs` | Capture against a running, seeded instance. Same `--all`/`--only`/`--theme`/`--stale` flags. |
| `screenshots:sync-registry` | `sync-registry.mjs` | Sync routes and `dependsOn` from `routes.mjs` into `registry.json`. |
| `screenshots:peer` | `peer.mjs`, `peer-flow.mjs` | The six `connectors/paperclip-peer-*` images (connect two instances). Boots two instances, Saltmarsh Studio on `localhost:3201` (restarted in authenticated mode, owned by Nora Lindqvist through the board-claim link) and Larkspoon on `localhost:3202`, connects them through the UI, sends SAL-6 through a gateway client token, shoots light and dark, stops both. About 10 min. `--serve` to keep both up, `--keep` to keep the homes, `--at <ref>` and `--out <dir>` as for `run.mjs`. Their names are `PEER_SHOTS` in `routes.mjs`. |
| `screenshots:check` | `check.mjs`, `compare.mjs` | The dry capture: `-- --at <ref>` shoots everything against that commit without changing the repo and reports what fails and what no longer matches. See "Dry capture" below. |
| `screenshots:assets` | `assets/make-assets.mjs` | Re-render the demo files the seed uploads (logo, people, ad creatives, PDFs, CSVs) into `assets/out/`. Only needed after editing a template; the outputs are committed. |
| — | `samples.mjs` | `node scripts/screenshots/samples.mjs <outDir> [--only x]`: a fixed review set of representative pages, shot into `outDir` without touching the docs images. |

## Layout

```
run.mjs                 orchestrator (instance → seed phases → captures → registry → teardown)
capture.mjs             Playwright capture engine
check.mjs               the dry capture (checkout → run.mjs --out → peer.mjs --out → compare)
compare.mjs             a dry run against the committed images; the text changes of a real capture (--since)
baseline-text.json      text fingerprint of every committed image (written by a capture, never by hand)
routes.mjs              CAPTURE_TARGETS: name, route, themes, readiness and framing options
samples.mjs             the review set
config.mjs              ports, paths, env vars
lib/instance.mjs        isolated, offline instance (start/stop, stubs, free Postgres port)
lib/checkout.mjs        the pipeline's own product checkout at one commit (--at)
lib/local-env.mjs       this machine's settings file
lib/fingerprint.mjs     text fingerprints: normalizing, comparing, the baseline file
lib/png.mjs             PNG reading and pixel comparison without dependencies
lib/engine.mjs          seed state per home, step recording, loud failure
lib/api.mjs, env.mjs    REST helper, instance paths, database access
lib/story-time.mjs      the story clock (D0; override with PAPERCLIP_SCREENSHOT_D0=YYYY-MM-DD)
lib/agents.mjs, beats.mjs, native-events.mjs, transcripts.mjs
                        agent setup and the run, event and transcript writers used by the history phase
content/larkspoon/      the company as data: people, agents, projects, tasks, threads, runs, features, surfaces
content/saltmarsh/      Saltmarsh Studio's day-one content
seed/index.mjs          company registry and CLI; route-ids.mjs maps seeded ids onto route tokens
seed/saltmarsh/         its five snapshot phases
seed/larkspoon/         the phases (01-org, 02-history, 03-features, 04-surfaces, 05-new-shots, 09-finalize)
assets/                 make-assets.mjs and its committed outputs
github-review-fixture.mjs  browser-only demo responses for the GitHub review-bot guides
```

Content and engine are separate on purpose: to change what Larkspoon says, edit `content/larkspoon/`; to change
how something is written into Paperclip, edit the phase that writes it.

### Adding a target

1. Add an entry to `CAPTURE_TARGETS` in `routes.mjs` (options below). If it needs an id that is not in
   `.seed-ids.json` yet, add it to `seed/route-ids.mjs` (and to `ID_TOKENS` when a route uses it).
2. If the page needs data the seed does not write, add it in a bounded block of the phase that owns that
   kind of data, with its text in `content/<company>/`.
3. With an instance up (`npm run screenshots:serve`), run `npm run screenshots:capture -- --only <name>` and
   open both PNGs. Then `npm run screenshots:sync-registry` to give it a registry entry.

A new image of a Paperclip screen is always a target. `MANUAL_CAPTURES` in `routes.mjs` (hand-made images
no script can refresh) is a closed list: `sync:verify-screenshots -- --base <ref>` and the docs checks on a pull
request fail when a name is added to it. An image of another product's screen (Slack, GitHub) is listed in
`OUTSIDE_PAPERCLIP`.

### Adding a company

Add `content/<company>/` and `seed/<company>/index.mjs` exporting its phases
(`[{ name, run, capture? }]`), then register it in `COMPANIES` in `seed/index.mjs`.

## Target options (routes.mjs and samples.mjs)

- `name`: the PNG path under `{light,dark}/`. `dependsOn`: product files whose changes make the shot stale.
- `route` with tokens such as `{prefix}`, `{issueId}`, `{salPrefix}` from `.seed-ids.json` (the map is
  `seed/route-ids.mjs`). Step selectors can use the same tokens, e.g. `{ hover: { css: '[data-run-id="{handoffRunId}"]' } }`.
- `phase`: when to shoot (default after all seeding; see "Captures between phases").
- `readyText` (must appear before the shot; looked for inside `<main>` so the sidebar's Recents cannot match
  early), `requiredText` (exact text, checked after steps).
- `shell: false` for a page drawn outside the app layout (no `<main>`); the readiness check then only needs
  rendered text anywhere on the page (dialogs render in a portal outside the app root).
- `steps`: `click`, `fill`, `press`, `hover`, `waitFor`, `waitMs`, `scrollTo`, `scrollToTop`,
  `scrollBy`, `scrollXTo`, `alignTop`. A failing step fails the target unless the step has
  `optional: true`. A target with a `hover` step (or `keepFocus: true`) keeps its pointer and focus.
- `scrollXTo: { testid|css|text, fraction, at? }`: scroll a horizontal container so the point at `fraction` of
  its scroll width sits at `at` (0-1, default 0.5) of the visible width; the timeline sample uses it to put
  "now" near the right edge.
- `alignTop: { text, item?, margin?, fitEnd? }`: scroll so the message containing `text` starts at the top of
  its scroll container, below any sticky header. `item` is the block to align (default: a task-thread
  message). When the container cannot scroll that far (the message is near the end), it aligns an earlier
  message instead, so the top edge still falls on a message boundary. `fitEnd: true` grows the viewport (up to
  600 px) until the end of the thread is visible above the composer. Use it instead of pixel scrolling, so no
  card is cut at the top edge.
- `clip: { <selector>, up?, to?, pad?, padTop?, maxWidth?, maxHeight? }` crops to an element: `up` climbs to
  ancestors, `to` (one selector or a list) grows the crop to cover other elements too, `pad` adds room on every
  side and `padTop` overrides it above, `maxWidth`/`maxHeight` keep only the top-left part (half-frame shots
  of `<main>`). Crops anchor on selectors that do not depend on data (roles, aria-labels, `data-slot`).
- `clipContent: { <selector>, exclude?, padding?, padOutside? }` crops to what is drawn inside a container
  (ignoring `exclude`); `padOutside: true` lets the padding reach past the container when content sits flush
  against its edge.
- `classic: true` shoots the page in the Classic shell: the board user's workspace preference is switched for
  that shot only and restored afterwards (these targets run in the last phase, `classic`).
- `minContent` lowers the blank-image threshold (default 0.01) for a page that is empty by design.
- `viewport` for a taller page, `experimental` for per-shot experimental flags (restored afterwards),
  `block` (regex) to answer non-GET requests locally so a shot does not change state (for example marking a
  chat read, or a refresh that would reach an outside service).

## Dry capture: is the set still true?

```sh
npm run screenshots:check -- --at <tag or commit>      # about 50 minutes; --only a,b for a few targets
```

Paperclip changes every day and the images are recaptured only for a release. The dry capture is how the gap
is seen in between: it shoots every target against the given commit into a scratch directory
(`/tmp/paperclip-sync/screenshots-dry/<sha>-<time>/`), changes nothing in the repo, and sorts the targets into:

- **failed**: the target can no longer be shot (a wait text is gone, a selector no longer matches, a seed step
  broke). The next real capture would fail on it too.
- **changed**: the image differs from the committed one in a way the calendar does not explain.
  `text`: labels, headings or copy came or went; `size`: the crop has other dimensions; `pixels`: over 10% of
  the pixels differ with the same text and size (a restyle).
- **unchanged**.

Pixels alone cannot make that call. Two captures of the same product on different days differ in up to about
5% of their pixels (dates on chart axes, weekday names, amounts around the first of the month), measured over
the whole set, while a renamed button changes far fewer. So each shot also records the text a reader can see
in it; `lib/fingerprint.mjs` replaces dates, weekdays, numbers and generated ids with placeholders, and what is
left is compared with `baseline-text.json`. A real capture rewrites the baseline entries of the targets it
shot; `node scripts/screenshots/compare.mjs --since <git ref>` then lists the screenshots whose text changed,
which are the ones to open before committing.

It exits 0 when everything was shot and matches, 1 when something failed or differs, and 2 when it could not
run at all (nothing was measured). It runs from a copy of the pipeline taken at the start, on its own port,
so it can run beside other work in the repo, including a second check with `--only`. Two captures share the
`--at` checkout only at the same commit: one that asks for another commit is refused until the first ends.

The nightly docs sync runs it against its pin and writes the result into `SCREENSHOTS_PENDING.md`
(`skills/sync-docs/nightly.md`); a release recaptures for real and cannot ship otherwise
(`skills/sync-docs/release.md`).

`--only <target> --adopt-new` is for a target that has no image yet: after a clean check its two images are
copied into the docs tree with a registry entry and a fingerprint. It never replaces an existing image.

### Which screens have no screenshot

The docs sync also compares the product's route table (`ui/src/App.tsx`) with the capture targets
(`scripts/sync/lib/ui-routes.mjs`) and lists the pages no image shows, with the ones added since the last run
on top. A page counts as shown when a target's `route` opens it, or, for a page a target reaches by clicking,
when the target names the page's source file in `dependsOn`. So keep `dependsOn` true: it is what marks an
image stale when the code moves, and what tells the sync a screen is covered. Redirects and the product's own
test and design-lab routes (`INTERNAL_ROUTES`) are not counted.

## Rules

- **Never against live data.** The pipeline only talks to its own instance on loopback, with its own Postgres.
  It can run next to a real local Paperclip.
- **No outside calls.** No agent CLI, model provider, connector or GitHub request is made. States that would
  need one (a finished run, a cached pull request) are written the way the product stores them.
- **Only states the product can reach.** When SQL sets a state, it is one the product produces by itself;
  `finalize` only moves timestamps and records what the product would have recorded.
- **The story happens today.** D0 is the capture day and only the browser clock is pinned. The server's own
  sweepers run on the real clock (a decision expires seven days after the story creates it, a monitor comes due at
  its next check), so a `PAPERCLIP_SCREENSHOT_D0` far in the past makes those states go stale. D0 is the UTC day
  of the run (the day before, until 09:40 UTC). When you capture against a kept home (`--reuse`, `samples.mjs`)
  on a later day than it was seeded, set `PAPERCLIP_SCREENSHOT_D0` to the seed day or every relative time shifts.
- **Reads can write.** Some pages write on first read: the Inbox materializes seeded decision queues and logs
  "decision queue item seeded". The seed performs those reads itself (Nora opens her Inbox) and finalize dates
  the rows, so no capture visit leaves a "System … just now" row in Recent Activity. Capture never rewrites API
  responses to hide product state.
- **Both themes, always.**
- **Output goes to a PR.** Open every changed image before asking for review.

## Route map

[`docs/user-guides/screenshots/SCREENSHOTS_TODO.md`](../../docs/user-guides/screenshots/SCREENSHOTS_TODO.md) lists
the screenshots and their `dependsOn` files; `routes.mjs` is the machine-readable version. Keep them in sync.

## GitHub review-bot guides

`npm run screenshots:refresh -- --only github-review` shoots the review-bot setup with browser-only demo API
responses from `github-review-fixture.mjs`; they do not contact GitHub, store credentials, or run an agent.
These images illustrate configuration, not live acceptance.
