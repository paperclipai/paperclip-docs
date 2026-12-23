---
paperclip_version: v2026.1221.0
seo_title: Review PRs With Open Models on OpenRouter
seo_description: Connect Paperclip GitHub Review Bots backed by DeepSeek and GLM through OpenRouter with full run traces, custom skills, and per-PR cost visibility.
---

# Review your PRs with open models on OpenRouter

![OpenRouter Review Bots — DeepSeek and GLM Cliptoon specialist agents reviewing PRs side by side via OpenRouter](../user-guides/screenshots/light/heroes/github-review-bots-open-models-hero.png)

You can review GitHub pull requests with open models—including **DeepSeek** and **GLM** routed through **OpenRouter**—using the exact same dedicated GitHub App, structured `1–5` scoring, and run-trace visibility as any frontier-model bot. Because Paperclip separates the GitHub Review Bot connector from the underlying model and harness, you can point a review agent at an OpenRouter model in minutes, run it standalone or alongside your existing review tools, and swap models whenever a stronger or cheaper open checkpoint ships.

This tutorial covers four steps: why open models on OpenRouter are a natural fit for PR reviews, how to configure an OpenRouter connection in Paperclip, how to run specialized DeepSeek and GLM bots on the same repository, and how to compare their findings, traces, and per-PR costs in Paperclip.

## Prerequisites

- **No experimental flag required:** GitHub review bots are a standard feature on every Paperclip instance—self-hosted and Paperclip Cloud alike—and work whether **Chat connectors** is on or off.
- An **OpenRouter** account with credit or billing configured and an API key (added under **Plugins → OpenRouter** in Paperclip; see [OpenRouter](openrouter.md)).
- **Harness compatibility:** Routed OpenRouter connections work across Paperclip's **OpenCode**, **Claude**, **Codex**, and **Hermes** adapters (and Paperclip Runner's Codex, OpenCode, and ACP Claude providers), and you can also use **Pi** (`pi_local` or Runner Pi with `OPENROUTER_API_KEY`). OpenCode uses the `openrouter/` model prefix (such as `openrouter/deepseek/...` or `openrouter/z-ai/glm-...`), while routed Claude, Codex, and Hermes connections use the raw upstream OpenRouter model ID. On self-hosted instances, remote native ACPX (including Claude) and OpenCode require an operator-supplied, build-owned provider pack via `PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH`; native Codex does not.
- Familiarity with the three independent bot decisions covered in [Understanding GitHub PR review bots](understanding-github-review-bots.md) and the base walkthrough in [Set up a GitHub review bot](github-review-bot-setup.md).

## 1. Why open models fit high-volume PR review

Black-box AI review vendors choose the model for you and bundle opaque per-seat pricing. Running open models through OpenRouter inside Paperclip changes the trade-off:

- **Pick the best open model for each job:** Run **DeepSeek** for sharp bug hunting and security checks, **GLM** for architecture and repository-rule compliance, or swap in newer open models from OpenRouter's live catalog without touching GitHub.
- **Pennies per PR with real receipts:** Every review runs as an ordinary Paperclip task showing exact tool calls, token counts, and per-PR cost (plus OpenRouter key credit caps if you want a hard spend ceiling).
- **Additive, never all-or-nothing:** Run your open-model bots standalone or right alongside existing review tools—each bot has its own GitHub App and stays advisory until you opt into a GitHub Ruleset.

## 2. Connect OpenRouter and create your review agents

1. In Paperclip, open **Plugins → OpenRouter**, select **Connect**, and paste your OpenRouter API key. When you leave **Model IDs (comma separated)** empty, Paperclip discovers choices from OpenRouter's public model catalog automatically.
2. Create one or two focused review agents using a supported harness (for example, **OpenCode**, **Codex**, **Claude**, or **Pi**) and select your OpenRouter account in the agent's **Connection** selector:

| Agent | OpenRouter Model Family | Focus | Suggested Finding Categories |
| --- | --- | --- | --- |
| **Bug & Security Reviewer** (`deepseek-bug-bot`) | DeepSeek (`deepseek/...`, or `openrouter/deepseek/...` on OpenCode) | Auth checks, timing bugs, error handling, edge cases | `correctness`, `security`, `reliability` |
| **Architecture Reviewer** (`glm-arch-bot`) | GLM (`z-ai/glm-...`, or `openrouter/z-ai/glm-...` on OpenCode) | Module boundaries, contract sync, repo rules | `correctness`, `maintainability` |

Keep each agent's instructions concise and attach your repository's `/` skills directly in the bot's **Settings → Instructions**.

![Paperclip OpenRouter connection with DeepSeek Bug & Security and GLM Architecture GitHub review bots comparing per-PR findings and exact costs](../user-guides/screenshots/light/github-review/openrouter-models.png)

*Running DeepSeek and GLM review bots side by side through OpenRouter with live model discovery, finding categories, and per-PR cost receipts.*

## 3. Connect each bot as its own dedicated GitHub App

1. Open **Plugins → GitHub Code Review Bot** and choose your DeepSeek agent.
2. Click **Change `<agent>` to a low trust agent** if prompted (this saves the `low_trust_review` policy preset; see [Trust and low-trust review](../administration/trust-and-low-trust-review.md)). On self-hosted setups, configure sandbox isolation separately before reviewing untrusted external PRs.
3. Name the App (for example, `acme-deepseek-review`), click **Continue to GitHub**, and install it on your target repositories.
4. Repeat steps 1–3 for your GLM agent (`acme-glm-review`) on the same repository if you want two specialists running in parallel.
5. In each bot's **Settings → When to run**, enable **Run automatically** on **New pull request** and **Updated commits** (or keep mentions-only with `@app-slug`).
6. On each bot's **Settings** tab, under **Review results**, give it its own **Check name** (for example, `DeepSeek Review` and `GLM Review`). Left blank, both bots publish their checks as **Paperclip Review**.

## 4. Inspect findings, traces, and per-PR costs in Paperclip

Open a pull request on your enabled repository:

- **On GitHub:** Each open-model bot publishes through its own App: a summary comment and inline findings when **Post a review summary** and **Post inline findings** are on (inline findings are keyed to prevent duplicates), and a commit-bound check run under its **Check name**.
- **In Paperclip:** Click **Details** on either check to open the backing Paperclip task and inspect every file read, tool call, score rationale, and exact dollar cost side by side.
- **Swap models anytime:** When the next DeepSeek, GLM, or Qwen checkpoint lands on OpenRouter, update the model on your Paperclip agent—GitHub keeps sending webhooks to the same App with zero re-installation and zero Actions YAML.

![Paperclip Agent Run Trace showing exact input, output, and cached token counts, dollar cost receipt, tool calls, and final review summary](../user-guides/screenshots/light/github-review/run-trace.png)

*Clicking **Details** on any check opens the Paperclip run trace with every tool call, token count, and exact dollar cost.*

## Related guides

- [Set up a GitHub review bot](github-review-bot-setup.md)
- [Understanding GitHub PR review bots](understanding-github-review-bots.md)
- [Make a visual diff code review bot with Paperclip](github-review-bots-visual-diff.md)
- [Gate merges on 5/5 Paperclip reviews with GitHub Rulesets](github-review-bots-required-checks.md)
- [Own your agentic code reviews on Paperclip Cloud](github-review-bots-cloud.md)
- [OpenRouter connector](openrouter.md)
