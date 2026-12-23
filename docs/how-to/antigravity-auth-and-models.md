---
paperclip_version: v2026.1221.0
seo_title: Antigravity Sign-In, API Keys & Thinking
seo_description: Compare Google Antigravity sign-in versus Gemini API keys, pick Gemini 4 and Gemini 3 thinking levels, and review experimental /swarm limits.
---

# Choose Google sign-in vs. Gemini API key and thinking levels for Antigravity

![Auth & Thinking Levels — Cliptoon agents comparing Google Sign-In, Gemini API Key, and Gemini thinking levels](../user-guides/screenshots/light/heroes/antigravity-auth-models-hero.png)

When you configure a **Google Antigravity** agent in Paperclip, two choices shape both model access and run cost: **how you authenticate** (**Antigravity sign-in** vs. **Gemini API key**) and **which model family and thinking level** you select. This guide walks through both decisions, plus the boundaries of the optional experimental `/swarm` mode.

---

## 1. Quick comparison: Antigravity sign-in vs. Gemini API key

| Dimension | Antigravity sign-in (Google OAuth) | Gemini API key (`GEMINI_API_KEY`) |
| --- | --- | --- |
| **Best for** | Using your Google subscription and discovering the exact models enabled on that Google account. | Usage-based API billing or environments where you manage credentials via API keys. |
| **Connect flow** | Browser sign-in on self-hosted instances; on remote or Paperclip Cloud deployments you paste the authorization code or callback URL back into Paperclip (`/apps/connect?source=antigravity`). | Paste `GEMINI_API_KEY` into the API key field at `/apps/connect?source=antigravity`. |
| **Model catalog source** | **Live discovery** from the signed-in Google account. | **Static catalog** from the pinned `1.5.19` runtime (suggestions, not a hard allowlist). |
| **Default model suggestion** | Account catalog order. | `gemini-3.1-pro-low` |
| **Gemini 4 availability** | Any Gemini 4 family enabled on the signed-in Google account. | Requires a **paid Gemini API plan with Gemini 4 quota** (labeled `needs a paid Gemini API plan`). |
| **Experimental `/swarm`** | Supported when enabled. | **Refused up front** (not supported with API keys). |
| **Disconnect behavior** | Deletes Paperclip's stored credential only; does **not** revoke your Google token or sign out your local Antigravity app/CLI. | Deletes the stored API key reference in Paperclip. |

---

## 2. Connecting with Antigravity sign-in (Google OAuth)

Use **Antigravity sign-in** when you want Paperclip to query your Google account's live model catalog and run under your Google subscription.

1. Open **New Agent** or `/agents/:id/runtime`, choose **Google Antigravity**, and open `/apps/connect?source=antigravity`.
2. Click **Sign in to Antigravity** and complete Google sign-in in your browser.
   - **Self-hosted (local browser):** Your browser redirects back to Paperclip automatically over local loopback.
   - **Remote self-hosted or Paperclip Cloud:** Copy the authorization code shown after you sign in (or, if a `127.0.0.1` redirect page won't load, the full URL from your browser's address bar), paste it into the box Paperclip shows, and click **Submit**.
3. Paperclip fetches the live model catalog from your signed-in account and lists every model enabled for it — including **Gemini 4 Neon**, **Gemini 4 Hydrogen**, **Gemini 4 Carbon**, **Gemini 4 Argon**, **Gemini 3.8–3.5 Flash**, and **Gemini 3.1 Pro**.

![Google Antigravity agent setup showing the harness selection, Google sign-in connection at /apps/connect?source=antigravity, and Gemini model and thinking-level picker](../user-guides/screenshots/light/adapters/antigravity-setup-connect.png)

*Connecting through `/apps/connect?source=antigravity` and selecting an exact Gemini model and thinking level.*

> **Disconnect scope:** Disconnecting **Antigravity sign-in** removes Paperclip's encrypted copy and logs an activity entry, but **does not call Google's token revoke endpoint**. Your local Antigravity app and CLI stay signed in. To revoke access at Google as well, remove the app under your Google account's third-party connections (which signs that Google account out of Antigravity everywhere).

### Keep working on paid AI credits when included quota runs out

An **Antigravity sign-in** connection can spend your paid Google AI credits once the subscription's included quota runs out. The **Use paid AI credits** toggle decides this. It's on for a new connection, unless your company's AI billing policy is Subscription-only.

1. In **Plugins**, open your Antigravity sign-in connection.
2. Find **Use paid AI credits** (*Spend Google AI credits when included subscription quota runs out.*) and switch it on or off.

Only the account's owner can change a personal connection; a shared connection needs permission to manage connections. While the company's AI billing policy is Subscription-only, Paperclip refuses to turn the toggle on. Turning it on releases runs that were waiting for that account's usage limit to reset, so they check usage again right away.

When Paperclip holds an agent's new work until its account's usage limit resets, the task banner and the run's retry badge read **Provider usage limit**.

---

## 3. Connecting with a Gemini API key (`GEMINI_API_KEY`)

Use a **Gemini API key** when you prefer API-key billing or do not want to link a personal Google OAuth session.

1. Open `/apps/connect?source=antigravity`, choose **API key**, and paste your `GEMINI_API_KEY` into the field (**Enter API key here**).
2. Pick an exact model ID from the built-in `1.5.19` static catalog (or type a valid exact model ID):
   - **Default suggestion:** `gemini-3.1-pro-low` (**Gemini 3.1 Pro (Low)**)
   - **Gemini 3 suggestions (11 variants):** **Gemini 3.8 / 3.7 / 3.6 Flash** at `High`, `Medium`, and `Low`, plus **Gemini 3.1 Pro** at `High` and `Low`.
   - **Gemini 4 suggestions (14 variants):** Labeled **`needs a paid Gemini API plan`**.

![Google Antigravity /apps/connect?source=antigravity API key setup showing the static model catalog and paid-plan Gemini 4 labels](../user-guides/screenshots/light/adapters/antigravity-api-key-models.png)

*Configuring `GEMINI_API_KEY` at `/apps/connect?source=antigravity` with the static model catalog.*

> **Paid Gemini API plan required for Gemini 4:** The pinned runtime lists Gemini 4 model IDs for API keys, but Paperclip labels them **`needs a paid Gemini API plan`**: Gemini 4 over `GEMINI_API_KEY` needs a Gemini API plan with Gemini 4 quota. When Google refuses a Gemini 4 model for your key, Paperclip shows `<Model> is not available with this Gemini API key. Use a key on a paid Gemini API plan that includes Gemini 4, or choose a Gemini 3 model.` Use a paid Gemini API key, pick a Gemini 3 model, or switch to **Antigravity sign-in**.

---

## 4. Choosing a model family and thinking level

Google Antigravity requires an exact model ID in `<family>-<level>` format (empty, `auto`, and `default` values are rejected). The thinking level controls how much reasoning budget the model spends per turn:

| Thinking level | ACP / catalog token | When to pick it |
| --- | --- | --- |
| **Minimal** | `minimal` | Fast, low-latency edits, formatting, and straightforward lookups. |
| **Low** | `low` | Routine code changes, small bug fixes, and quick repo questions. |
| **Medium** | `medium` | Balanced day-to-day feature implementation and test writing. |
| **High** | `high` | Default choice for multi-file engineering tasks, code reviews, and `/plan` architecture proposals (`gemini-4-neon-high`, `gemini-3.8-flash-high`). |
| **Extra high** | `extra_high` (ACP) / `xhigh` (Google account catalogs) | Deep debugging, tricky concurrency or migration issues, and complex refactors (available on Gemini 4 Neon and Hydrogen). |
| **Max** | `max` | Maximum reasoning depth — available in **Google account catalogs only** (not in the static API-key list). |

You can run Google Antigravity agents alongside Claude Code, Codex, OpenCode, and other harnesses in the same company, or switch an agent's model and harness later in `/agents/:id/runtime` without rewriting its instructions or skills.

![Google Antigravity configured in /agents/:id/runtime alongside Claude Code and Codex teammates in one Paperclip company](../user-guides/screenshots/light/adapters/antigravity-runtime-team.png)

*Configuring Google Antigravity in `/agents/:id/runtime` alongside Claude Code and Codex teammates.*

---

## 5. Host platforms and runtime boundaries

- **Supported self-hosted platforms:** `darwin-arm64` (Apple Silicon macOS), `darwin-x64` (Intel macOS), `linux-x64`, and `linux-arm64` have pinned runtime builds. Install the runtime with `paperclipai runtime setup antigravity`.
- **Paperclip Cloud deployments:** On Cloud deployments that offer Google Antigravity, the pinned `1.5.19` runtime is pre-bundled in the managed `linux-x64` image and needs no local setup.
- **Per-turn lifecycle:** Antigravity runs strictly per-turn (`lifecycleMode: "per_turn"`, `recovery: unverified`). Warm session reuse is not supported.

---

## 6. Optional: Experimental `/swarm` (off by default)

Paperclip offers an optional, **experimental** `/swarm` integration that starts Google Antigravity's native swarm on the same pinned Antigravity CLI (`agy acp` `1.5.19`):

1. **Enable the experimental flag:** Turn on **Settings → Experimental → Google Antigravity swarm** (`enableAntigravitySwarm`). It is off by default.
2. **Install the runtime on your host:** The swarm uses the runtime that `paperclipai runtime setup antigravity` installs, so no separate setup is needed.

3. **Run `/swarm` from a standard task comment:** Prefix a comment on an existing task with `/swarm <request>` (maximum `16,000` characters) while leaving per-message model and effort overrides empty.

### Hard requirements and caveats

- **Google sign-in and a standard task:** Requires an **Antigravity sign-in** connection, a host with a pinned runtime build, and a `standard` task.
- **Explicitly NOT available in these contexts (refused up front):**
  - Gemini API keys (`GEMINI_API_KEY`)
  - 1:1 agent chats
  - **Plan** or **Ask** work modes
  - Messages with per-message model or effort overrides
- **No OS sandboxing on helper shells:** Swarm helpers execute shell commands in Antigravity `auto` mode (approving helper actions without asking) and are **not OS-sandboxed by Paperclip**. Paperclip's outside-path check stops the swarm on visible coordinator changes outside the task folder, not inside helper sub-shells.
- **No per-helper live UI cards:** Paperclip displays coordinator progress steps and one combined token usage total; individual helper live UI cards are not shipped.
- **Channel setting:** Defaults to `PAPERCLIP_ANTIGRAVITY_SWARM_CHANNEL=provider_default` (Google's default CLI channel, which can change with less notice). Set `stable` to target Google's stable endpoint.

---

## Related Guides

- [Google Antigravity Harness Reference](../reference/adapters/antigravity.md)
- [Review Code Changes Before Edits With Antigravity `/plan` Mode](./antigravity-plan-mode.md)
- [Paperclip Runner — Google Antigravity](../reference/adapters/paperclip-runner.md#google-antigravity-on-paperclip-runner)
