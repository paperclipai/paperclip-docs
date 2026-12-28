---
paperclip_version: v2026.1221.0
seo_title: Boundless AI Connector
seo_description: Connect Boundless in Paperclip to run abliterated models like DeepSeek Abliterated across Claude, Codex, OpenCode, and Hermes for defensive red-teaming.
---

# Boundless AI Connector

![Two Paperclip Cliptoon agents inspecting a monochrome architecture shield diagram on the Paperclip × Boundless dark stage](../user-guides/screenshots/light/heroes/boundless-connector-hero.png)

Connect Boundless in Paperclip to run abliterated models like DeepSeek Abliterated across Claude, Codex, OpenCode, and Hermes and red-team your own architecture without safety-refusal dead ends.

Standard frontier models frequently refuse benign security-review and adversarial architecture prompts even when you are auditing your own repository. With the built-in Boundless connector, you save one Boundless connection in **Connectors**, choose the official US or EU inference origin, pick a discovered tool-use model such as `boundless/deepseek-v4.1-flash-1214-abliterated`, and assign repeatable defensive red-team reviews to your Paperclip agents.

> **Defensive use only:** Use abliterated models strictly for authorized red-teaming, threat modeling, and security hardening of your own repositories and infrastructure.

## Prerequisites

- A **Boundless** account with active credits.
- For **Boundless Team** accounts, confirm the team has available Team credits. Team accounts spend Team credits only, even when a team member holds a personal seat plan.
- If you plan to use a model tagged `access: "apply"` in the Boundless catalog, request and receive access on Boundless before selecting it for an agent.

## 1. Connect Boundless in Paperclip Connectors

1. Open **Connectors** in your Paperclip workspace and locate **Boundless**.
2. Choose your inference origin:
   - **US:** `https://api.inference.boundless.network`
   - **EU:** `https://api.eu.inference.boundless.network`
3. Enter your Boundless credentials and save the connection as a personal account or an explicitly shared company account.
4. Paperclip validates the connection live against Boundless's fixed official `/v1/models` endpoint (with redirects disabled) and checks credit visibility via `/v1/credits`.
5. Click **Check usage** (or **Refresh** under **Usage**) on the saved Boundless connection at any time to inspect your team credit balance, spend, and configured budget caps.

![Connected Boundless account in Paperclip showing the green Connected badge, Boundless US destination, harness-selected protocol, and live Team credits usage](../user-guides/screenshots/light/connectors/boundless-connectors-setup.png)

## 2. Configure a Red-Team Agent with an Abliterated Model

Paperclip automatically discovers eligible serving tool-use models from Boundless's public catalog (`https://inference.boundless.network/api/catalog`) and preserves each model's `access` metadata. Models that do not support tool use are filtered out automatically.

1. Open an agent's configuration (or create a dedicated **Security Review** agent).
2. Select a supported harness (**Claude**, **Codex**, **OpenCode**, or **Hermes**, on legacy or native Paperclip Runner).
3. Choose your saved **Boundless** connection.
4. Open the model picker and select an abliterated model such as `boundless/deepseek-v4.1-flash-1214-abliterated`.

![Harness / Runtime page of Ward, a Security Engineer agent on the OpenCode harness, using the Company Boundless connection, with the model picker open on the discovered Boundless models and boundless/deepseek-v4.1-flash-1214-abliterated selected](../user-guides/screenshots/light/connectors/boundless-agent-model-picker.png)

## 3. Run a Defensive Architecture Red-Team Task

Assign the agent a concrete, scoped security review against your own repository. For example:

```prompt
Audit the authentication middleware and billing route handlers in this repository for authorization bypass paths, tenant-isolation gaps, and privilege escalation risks. For every confirmed issue, cite the exact file and line range, explain the exploit path, and propose a minimal patch with a regression test.
```

Because the agent runs on an abliterated model through Boundless, it completes the adversarial analysis instead of stopping at a refusal, returning reproducible findings and patchable code references in the Paperclip task trace.

![Completed task "Red-team auth boundaries in larkspoon/app", where Ward, running on paperclip/boundless/deepseek-v4.1-flash-1214-abliterated, reports three patchable auth findings with diffs and zero refusals](../user-guides/screenshots/light/connectors/boundless-redteam-run-trace.png)

## Supported Harnesses

One saved Boundless connection works across four Paperclip agent harnesses without configuring separate generic gateway rows per protocol:

| Harness | Runtime Support |
| --- | --- |
| **Claude** | Legacy and native Paperclip Runner |
| **Codex** | Legacy and native Paperclip Runner |
| **OpenCode** | Legacy and native Paperclip Runner |
| **Hermes** | Local |

Other adapters (such as Pi, Gemini CLI, and Grok) use their own supported connections and do not advertise Boundless routing.

## Troubleshooting

- **Insufficient credits on a Team account:** Team accounts draw exclusively from Team credits. If an agent run fails with a budget or credit error even though your personal plan has remaining allowance, add Team credits in Boundless and check **Usage** in Paperclip to verify.
- **Saving the key fails with a budget notice:** When you save a Boundless key, Paperclip also checks whether the key can spend. If it can't, the form shows a notice whose heading names the problem, with what to do below it:
  - **This Boundless key has reached its spending limit**: raise the key's budget or create a new key in Boundless API keys.
  - **This Boundless key has no remaining credit**: add credits in Boundless Billing or check your seat plan allowance.
  - **This Boundless key has no available budget**: Team keys only spend Team credits and won't use a personal seat plan. Add Team credits in Boundless Billing, or create a Member key in Boundless API keys to use your seat plan.

  The notice links to **Open Boundless API keys** and **Open Boundless Billing**. Fix the key or the credits there, then save again.
- **Key rejected:** If Boundless rejects the key, the form also shows a **Using a Boundless Team key?** tip. Check the key and its region (US or EU), add Team credits in Billing, or create a Member key to use your seat plan.
- **Model requires approval (`access: "apply"`):** Some catalog models require explicit approval on Boundless. Request access in your Boundless dashboard before assigning that model to an agent.
- **Catalog temporarily unreachable:** If Boundless's public catalog cannot be reached, Paperclip serves cached models when available or lets you retry or enter a valid Boundless model ID manually.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/boundless/)
