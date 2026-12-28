/**
 * boundless-stub.mjs — preloaded into the screenshot instance's server (NODE_OPTIONS --import, see instance.mjs).
 *
 * The instance is offline, like its agent CLIs. Boundless is the one model provider a docs page shows end to
 * end (docs/connectors/boundless.md): the server checks a new connection's key against Boundless and reads the
 * model picker from Boundless's public catalog. This answers those Boundless addresses with demo data, so the
 * real API and UI paths run unchanged. Every other request goes out as before. Each answered call is logged to
 * boundless-stub-calls.log in the instance home.
 */
import { appendFileSync } from "node:fs";

const LOG = process.env.PAPERCLIP_SCREENSHOT_BOUNDLESS_LOG;
const HOSTS = new Set(["inference.boundless.network", "api.inference.boundless.network", "api.eu.inference.boundless.network"]);

/** The public catalog, as https://inference.boundless.network/api/catalog shapes it. */
export const CATALOG = [
  { id: "boundless/deepseek-v4.1-flash-1214-abliterated", name: "boundless/deepseek-v4.1-flash-1214-abliterated", contextTokens: 131072 },
  { id: "boundless/glm-5.3-flash-abliterated", name: "boundless/glm-5.3-flash-abliterated", contextTokens: 131072 },
  { id: "boundless/inkling-2-mini-abliterated", name: "boundless/inkling-2-mini-abliterated", contextTokens: 65536 },
  { id: "boundless/qwen4-35b-a3b-uncensored", name: "boundless/qwen4-35b-a3b-uncensored", contextTokens: 131072 },
  { id: "deepseek/deepseek-v4.1-flash-1214", name: "deepseek/deepseek-v4.1-flash-1214", contextTokens: 131072 },
  { id: "deepseek/deepseek-v4.1-flash-1017", name: "deepseek/deepseek-v4.1-flash-1017", contextTokens: 131072 },
  { id: "z-ai/glm-5.3-flash", name: "z-ai/glm-5.3-flash", contextTokens: 131072 },
  { id: "qwen/qwen4-35b-a3b", name: "qwen/qwen4-35b-a3b", contextTokens: 131072 },
].map((m) => ({ ...m, serving: true, supports: ["tool-use"] }));

const realFetch = globalThis.fetch;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

globalThis.fetch = async function fetch(input, init) {
  let url;
  try {
    url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  } catch {
    return realFetch(input, init);
  }
  if (!HOSTS.has(url.hostname)) return realFetch(input, init);
  if (LOG) {
    try { appendFileSync(LOG, `${new Date().toISOString()} ${init?.method ?? "GET"} ${url.origin}${url.pathname}\n`); } catch {}
  }
  if (url.pathname === "/api/catalog") return json({ data: CATALOG });
  if (url.pathname === "/v1/models") return json({ object: "list", data: CATALOG.map((m) => ({ id: m.id, object: "model" })) });
  if (url.pathname === "/v1/credits") return json({ balance: 412.6, total_credits: 500, total_spent: 87.4 });
  return json({ error: { message: "not answered by the docs screenshot instance" } }, 404);
};
