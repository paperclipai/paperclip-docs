/**
 * stand-in.mjs — answers for the outside services some tutorials connect to, inside the throwaway demo only.
 *
 * The demo has no internet and no accounts. "Hire your first agent" needs a provider to accept an API key, and
 * the app tutorials need an app to sign in to. Loaded into the demo server with `node --import`, this
 * replies to those few requests; everything the viewer sees is still the real product handling the reply.
 * Nothing else is answered: any other host stays unreachable.
 */
import { registerHooks } from "node:module";

const MCP = "https://mcp.notion.com";
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

/** The action names Notion publishes for its MCP server. */
const read = (name, description) => ({ name, description, inputSchema: { type: "object", properties: {} }, annotations: { readOnlyHint: true } });
const write = (name, description) => ({ name, description, inputSchema: { type: "object", properties: {} }, annotations: { readOnlyHint: false, destructiveHint: false } });
const TOOLS = [
  read("notion-search", "Search pages and databases in your workspace."),
  read("notion-fetch", "Read a page or database."),
  read("notion-get-comments", "Read the comments on a page."),
  read("notion-get-users", "List the people in your workspace."),
  write("notion-create-pages", "Create one or more pages."),
  write("notion-update-page", "Change a page's content or properties."),
  write("notion-create-comment", "Add a comment to a page."),
];

async function notion(url, init) {
  const path = new URL(url).pathname;
  if (path.startsWith("/.well-known/oauth-protected-resource")) return json({ resource: `${MCP}/mcp`, authorization_servers: [MCP] });
  if (path.startsWith("/.well-known/")) return json({ issuer: MCP, authorization_endpoint: `${MCP}/authorize`, token_endpoint: `${MCP}/token`, registration_endpoint: `${MCP}/register`, response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"], token_endpoint_auth_methods_supported: ["none"], code_challenge_methods_supported: ["S256"] });
  if (path === "/register") return json({ ...JSON.parse(String(init?.body ?? "{}")), client_id: "demo", token_endpoint_auth_method: "none" }, 201);
  if (path === "/token") return json({ access_token: "demo", refresh_token: "demo", token_type: "Bearer", expires_in: 3600 });
  if (path !== "/mcp") return json({ error: "not_found" }, 404);
  if (!new Headers(init?.headers).get("authorization")) return json({ error: "unauthorized" }, 401, { "www-authenticate": `Bearer resource_metadata="${MCP}/.well-known/oauth-protected-resource/mcp"` });
  if ((init?.method ?? "GET") !== "POST") return new Response(null, { status: 405 });
  const { id, method, params } = JSON.parse(String(init.body));
  if (id === undefined) return new Response(null, { status: 202 });
  if (method === "initialize") return json({ jsonrpc: "2.0", id, result: { protocolVersion: params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "Notion", version: "1.0.0" } } });
  if (method === "tools/list") return json({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  if (method === "tools/call") return json({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: "Done." }] } });
  return json({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } });
}

globalThis.__demoStandIn = { covers: (url) => new URL(url).origin === MCP, answer: notion };

const platformFetch = globalThis.fetch;
globalThis.fetch = (input, init) => (String(input?.url ?? input).startsWith("https://api.anthropic.com/v1/models")
  ? Promise.resolve(json({ data: [{ type: "model", id: "claude-opus-5-5", display_name: "Claude Opus 5.5" }], has_more: false }))
  : platformFetch(input, init));

// The product resolves and pins outside addresses itself, so its two entry points hand the covered host over here.
const PATCHES = {
  "/services/remote-http-fetch.js": ["guardedRemoteHttpFetch", "(url, init, options)", "return globalThis.__demoStandIn.answer(url, init);", "url"],
  "/services/remote-http-endpoint-guard.js": ["resolveApprovedRemoteHttpAddresses", "(endpoint, options, error)", "return [];", "endpoint"],
};
registerHooks({
  load(url, context, next) {
    const loaded = next(url, context);
    const patch = Object.entries(PATCHES).find(([file]) => url.endsWith(file))?.[1];
    if (!patch) return loaded;
    const [name, params, body, subject] = patch, head = `export async function ${name}${params} {`;
    const source = String(loaded.source);
    if (!source.includes(head)) throw new Error(`stand-in: ${name} has changed in ${url}`);
    return { ...loaded, source: source.replace(head, `${head} if (globalThis.__demoStandIn.covers(${subject})) { ${body} }`) };
  },
});
