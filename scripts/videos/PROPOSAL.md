# Five ways to make video tutorials

Each format below has one finished sample, in light and dark, made from the current Paperclip release. All ten
files come out of one command. Nobody records a screen, edits a timeline or exports a file.

| | Format | Sample | Best for | Length |
| --- | --- | --- | --- | --- |
| 1 | Guided walkthrough (default) | Give an agent its first task | First-time users, one job from start to finish | about 17 s |
| 2 | Concept explainer | How work moves through Paperclip | Ideas a screen cannot show, the home page | about 40 s |
| 3 | Terminal and board | Run your board from the terminal | Developers, CLI and API guides | about 35 s |
| 4 | Docs page as video | Approvals: staying in control | Covering many guides quickly | about 70 s |
| 5 | Quick tip | Jump anywhere with one shortcut | Social posts, changelogs, one feature | about 25 s |

## What keeps each one current

| | Updates by itself when | Stops and asks when | Work per new video |
| --- | --- | --- | --- |
| 1 | the product's look or wording changes in a new release | a button in the script has moved or been renamed | a script of about 30 lines |
| 2 | the brand or design files change | a docs sentence a scene rests on is reworded or removed | a drawn scene per idea, the most work |
| 3 | the product's look or a command's output changes | a command fails or prints something unexpected | a script of about 30 lines |
| 4 | the page's text or screenshots change | the page has too few illustrated sections | 8 lines: a title and a page |
| 5 | the product's look or wording changes in a new release | the shortcut or the result is gone | a script of about 20 lines |

Fully hands-off has one limit. When the product changes how a task is done, the script for that task has to
change too. The run then names the tutorial and the step, and keeps the last good video. That repair is a small
text edit, so the agent that syncs the docs can propose it the same way it proposes page edits.

## How it works

1. Install the Paperclip release from npm and start it with the demo companies the docs screenshots use.
2. Play each script in a real browser and photograph every step twice, in light and in dark.
3. Compare the text on screen with the last run. Skip tutorials where nothing changed.
4. Draw the rest: camera, pointer, captions, title and end card, on brand. Both themes share one timing, so a
   player can swap them mid-play.
5. Replace a video only when both themes rendered without errors.

## Recommendation

All five formats have a place. The guided walkthrough is the default, so use it unless another one fits better:

- **Format 1 for anything a reader does in the product.** Start with the getting-started path: five or six videos,
  one per step from install to the first approval.
- **Format 4 for guides that have no walkthrough yet.** It is the cheapest, and the docs sync already keeps its
  source true.
- **Format 5 for reach.** One per release, cut from whatever is new.

Keep format 3 for the CLI pages. Make format 2 only once or twice, because each scene is drawn by hand.

## Decisions to make

1. **Voice.** The samples are silent with captions on screen, which also suits embeds that play muted. The caption
   file is already a timed script, so a synthetic voice can be added to the same run. It needs a voice service and
   a key, and it makes each caption last as long as its spoken line.
2. **Hosting.** Videos that re-render on every release should not live in git. Object storage or a video service
   fits better. Until that is chosen the workflow keeps its results as a build artifact and publishes nothing.
3. **Player.** The docs site needs a small embed that follows the site's light and dark switch.

## Brand

Type, colour, motion, status chips and the agent capsule follow paperclip.ing/brand v1.1, with its lockup files and
fonts in `brand/`. The docs site itself still uses the older warm palette, so the videos look cooler than the pages
around them until the site moves to v1.1.
