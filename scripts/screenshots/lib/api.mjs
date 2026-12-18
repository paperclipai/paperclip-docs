/** api.mjs — board REST client for the local_trusted screenshot instance (no auth header needed). */
import { BASE_URL } from "./env.mjs";

export async function api(method, path, body, { headers = {}, ok = true } = {}) {
  const res = await fetch(`${BASE_URL}/api${path}`, {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  if (ok && !res.ok) throw new Error(`${method} ${path} → ${res.status}: ${text.slice(0, 400)}`);
  return json;
}
export const get = (p) => api("GET", p);
export const post = (p, b, o) => api("POST", p, b, o);
export const patch = (p, b, o) => api("PATCH", p, b, o);
export const put = (p, b, o) => api("PUT", p, b, o);
export const asList = (v) => (Array.isArray(v) ? v : v?.items ?? v?.data ?? []);
