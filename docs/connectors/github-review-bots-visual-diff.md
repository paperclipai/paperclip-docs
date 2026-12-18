---
paperclip_version: v2026.1216.0
seo_title: Make a Visual Diff Review Bot
seo_description: Build a Paperclip GitHub Review Bot that captures before/after UI screenshots and publishes static HTML visual diff reports to GitHub PR Artifacts.
---

# Make a visual diff code review bot with Paperclip

![Visual Diff Review Bot — Cliptoon agent publishing a Before/After HTML visual diff report to GitHub PR Artifacts](../user-guides/screenshots/light/heroes/github-review-bots-visual-diff-hero.png)

GitHub Pull Request Artifacts let review bots attach rich Markdown or self-contained HTML reports directly to a pull request's **Artifacts** tab, pinned to the exact commit being reviewed. That makes Paperclip a natural fit for a **visual diff code review bot**: on every UI pull request, your agent checks out `base` and `head`, captures real browser screenshots across desktop and mobile viewports, builds a clean Before/After comparison report, publishes it as a GitHub PR Artifact, and links straight to it from a scored `1–5` review comment.

Best of all, you don't need a custom GitHub Action, third-party visual testing SaaS, or raw `gh` tokens. Paperclip's GitHub Review Bots already include built-in `publish_artifact` and `read_artifacts` tools backed by the bot's dedicated GitHub App—you literally just ask your agent to upload the artifact.

This tutorial walks through four steps: configuring a visual diff review agent, writing instructions that produce crisp static HTML reports without broken base64 or `<script>` errors, connecting the dedicated GitHub App, and watching a real mobile regression fail at `3/5` and pass at `5/5` with an updated artifact.

## Prerequisites

- **No experimental flag or extra GitHub permissions required:** GitHub Review Bots are generally available on Paperclip Cloud and self-hosted instances, and `publish_artifact` / `read_artifacts` reuse the App's existing `Pull requests: write` permission automatically.
- An agent runtime with an isolated sandbox, repository access, Node.js, and a headless browser (such as **Playwright** or **Chromium**) that can render your app or Storybook build.
- Familiarity with [Understanding GitHub PR review bots](understanding-github-review-bots.md) and the base walkthrough in [Set up a GitHub review bot](github-review-bot-setup.md).

## 1. Why put visual diffs in GitHub PR Artifacts?

Posting screenshots directly inside PR comments quickly turns into wall-of-images noise—external image hosts expire, diffs lose commit context when new pushes arrive, and long markdown comments bury actual review findings.

Publishing a GitHub PR Artifact solves all three:

- **Dedicated Artifacts tab, pinned to the commit:** Every artifact is bound to the exact 40-character PR head SHA (`reviewedCommit`), so reviewers always know which commit produced the screenshots.
- **Interactive HTML + CSS without comment clutter:** Render side-by-side desktop and mobile comparisons with CSS-only tabs and expandable diff details inside GitHub's embedded HTML viewer, while keeping the PR conversation concise.
- **Zero-corruption screenshot uploads via `attachmentId`:** Instead of making the LLM transcribe tens of thousands of base64 characters into a tool argument, the agent writes `visual-diff-report.html` locally, attaches it to its Paperclip task, and passes that attachment's ID as `attachmentId` to `publish_artifact`, so Paperclip reads the file itself.

## 2. Create your Visual Diff Reviewer agent and instructions

Create a dedicated Paperclip agent (for example, **Visual Diff Bot**) on your preferred harness (Claude Code, Codex, OpenCode, or Antigravity) and enable the [Low-trust review](../administration/trust-and-low-trust-review.md) preset with an isolated sandbox.

Open **Plugins → GitHub Code Review Bot**, choose **Visual Diff Bot**, and connect its dedicated GitHub App (for example, `acme-visual-diff-bot`) on your UI repository. Under **Settings → When to run**, enable **Run automatically** for **New pull request** and **Updated commits** (or keep mentions-only while testing).

Then paste a plain-English visual diff prompt into **Settings → Instructions**:

```markdown
You are a visual diff reviewer for UI pull requests.

When a PR changes UI components, styles, or pages:
1. Read the PR metadata and changed files (`read_pull_request`). If no UI files changed, submit a concise 5/5 review without uploading an artifact.
2. Build or start the app (or Storybook) at the PR's base commit and capture screenshots at 1440px (desktop), 768px (tablet), and 375px (mobile) for the affected routes or stories.
3. Repeat for the exact PR head commit (`reviewedCommit`).
4. Generate a single self-contained HTML file (`visual-diff-report.html`) embedding the before/after PNGs as `data:image/png;base64,...` URIs.
   - Important: GitHub's `embedded_html` viewer does not execute `<script>` tags. Use pure HTML + CSS (`<input type="radio">` + `:checked` tabs and `<details>/<summary>` sections) for switching between Side-by-Side, Before, After, and Mobile views.
5. Attach `visual-diff-report.html` to this Paperclip task to get its `attachmentId`, then call `publish_artifact` with:
   - `name`: `"visual-diff-report"`
   - `format`: `"html"`
   - `attachmentId`: `<the task attachment UUID>`
   - `reviewedCommit`: `<exact 40-char PR head SHA>`
   - `idempotencyKey`: `<a stable key, such as "visual-diff-<head SHA>">`
6. Inspect the screenshots for layout regressions (wrapping CTAs, clipped text, overlapping elements, broken contrast, or horizontal overflow).
7. Call `submit_review` with your structured 1–5 score, concrete findings, and a link to the published `visual-diff-report` artifact in the summary.
```

![Paperclip GitHub Code Review Bot Settings showing plain-English Review Instructions for publishing a static HTML visual diff artifact and the built-in read_artifacts and publish_artifact tools](../user-guides/screenshots/light/github-review/pr-artifacts-prompt-instructions.png)

*Configuring **Visual Diff Bot** in **Settings → Instructions**—`read_artifacts` and `publish_artifact` are built into the bot's governed GitHub App tools with no extra YAML or tokens.*

> **Tip — start even simpler:** You don't need a multi-step prompt to test PR Artifacts. On any PR where your bot is installed, just comment `@your-bot upload a Markdown summary artifact for this PR` and the agent will call `publish_artifact` with `format: "markdown"` right away.

## 3. Keep HTML artifacts fast, clean, and script-free

GitHub renders HTML PR artifacts (`format: "html"`, stored as `embedded_html`) inside a sandboxed viewer that **does not execute `<script>` tags**. Three small habits make your visual diff reports rock-solid:

- **Use CSS-only interactivity:** Pair hidden `<input type="radio" name="view">` controls with `:checked` selectors for `Side-by-Side` / `Before` / `After` view switching, and `<details><summary>` for viewport metadata or pixel-diff stats.
- **Always pass `attachmentId` for embedded images:** Inline `body` works well for short Markdown or text-only HTML, but large base64 images should always be saved to a file, attached to the Paperclip task, and passed via `attachmentId`. Paperclip checks that the file still matches its SHA-256 checksum, enforces the 2,500,000-character HTML limit, and redacts any accidental secrets while keeping base64 `data:image/*` images before it publishes the HTML.
- **Reuse the same artifact `name` across commits:** Calling `publish_artifact` with `name: "visual-diff-report"` on a new push updates the bot's artifact in place for the new head commit rather than cluttering the **Artifacts** tab with duplicates. (An artifact's `format` cannot change once created, so keep `"html"` consistent for that name.)

## 4. Test the bot on a UI pull request

Open a pull request that adjusts spacing or typography on a responsive component—for example, a checkout summary card whose CTA button wraps onto two lines at `375px` mobile width.

1. **Inspect the Artifacts tab on GitHub:** Once the bot finishes, open the PR's **Artifacts** tab and select `visual-diff-report`. You'll see the commit-pinned Before/After comparison with CSS-only viewport toggles and callouts highlighting the layout regression.

![GitHub Pull Request Artifacts tab displaying the commit-pinned visual-diff-report HTML artifact with side-by-side Before and After checkout cards and a mobile CTA wrap callout](../user-guides/screenshots/light/github-review/pr-artifacts-tab-github.png)

*The self-contained HTML `visual-diff-report` rendered directly inside GitHub's **Artifacts** tab, pinned to commit `e8c41a9`.*

2. **Check the PR summary comment and check run:** Switch back to **Conversation**. Because `publish_artifact` is independent of `submit_review`, the bot pairs its artifact with a concise `3/5` review comment linking straight to the **Artifacts** tab, an inline `Must fix` finding pointing to `CheckoutSummary.tsx`, and a failing `Paperclip Review` check run.

![GitHub Pull Request Conversation showing visual-diff-bot posting a 3/5 Paperclip Review comment with a direct link to the visual-diff-report PR Artifact and a failing Paperclip Review check](../user-guides/screenshots/light/github-review/visual-diff-review-comment.png)

*The PR comment stays clean and scannable while linking reviewers directly to the interactive visual diff in the **Artifacts** tab.*

3. **Push a fix commit and verify `5/5`:** Fix the wrapping button (`whitespace-nowrap`), push a new commit to the PR, and let **Updated commits** trigger a fresh run. The bot captures new screenshots, replaces `visual-diff-report` pinned to the new head SHA, and updates its single main PR comment and `Paperclip Review` check to `5/5 · Passed`.

## 5. Inspect the run trace, attachment, and cost in Paperclip

Click **Open Paperclip task** in the PR comment footer (or **Details** on the `Paperclip Review` check) to inspect every step of the run in Paperclip:

- The PR metadata read (`github_bot:read_pull_request`)
- The Playwright capture commands and generated `visual-diff-report.html` task attachment
- The exact `github_bot:publish_artifact` call with `attachmentId`, and the receipt with the artifact's `url`
- The final `github_bot:submit_review` call, token counts, and exact per-PR dollar cost

![Paperclip Agent Run Trace showing Visual Diff Bot capturing Playwright screenshots, attaching visual-diff-report.html, calling github_bot:publish_artifact with attachmentId, and submitting the 3/5 review](../user-guides/screenshots/light/github-review/visual-diff-run-trace-artifact.png)

*Full run visibility in Paperclip: every Playwright capture, task attachment, `publish_artifact` receipt, and exact dollar cost is auditable in one timeline.*

## Related guides

- [Set up a GitHub review bot](github-review-bot-setup.md) — full walkthrough including built-in PR Artifacts instructions
- [Understanding GitHub PR review bots](understanding-github-review-bots.md) — how apps, triggers, checks, and PR artifacts fit together
- [Gate merges on 5/5 Paperclip reviews with GitHub Rulesets](github-review-bots-required-checks.md) — require your visual diff bot's `Paperclip Review` check before merging
- [Review your PRs with open models on OpenRouter](github-review-bots-open-models.md) — pair specialized review bots across DeepSeek, GLM, and frontier models
- [Own your agentic code reviews on Paperclip Cloud](github-review-bots-cloud.md) — run review bots with managed webhooks and isolated sandboxes
