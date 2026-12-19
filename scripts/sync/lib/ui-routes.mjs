// ui-routes.mjs — which screens the product has, and which of them a screenshot visits.
//
// The staleness check in prepare.mjs can only speak about screenshots that exist. A screen added upstream has
// no capture target, so nothing ever went stale and nothing reported it: that is how whole areas of the
// product ended up with no image, or with a hand-made one. This module reads the product's route table
// (`ui/src/App.tsx`) and compares it with the routes the capture targets open.
//
// It is a text scan of JSX, not a compiler: it understands `<Route path="…" element={<Component …/>}>` with
// nesting, which is how the file is written. A route it cannot read is skipped, never guessed.

export const UI_ROUTES_FILE = "ui/src/App.tsx";

/** Component name → the source file it is imported from ("ui/src/pages/Agents.tsx"), for imports of pages. */
function pageImports(source) {
  const files = new Map();
  const add = (names, from) => {
    if (!from.startsWith("./pages/")) return;
    const file = `ui/src/${from.slice(2)}.tsx`;
    for (const n of names) if (n && !files.has(n)) files.set(n, file);
  };
  for (const m of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g)) {
    add(m[1].split(",").map((x) => x.trim().split(/\s+as\s+/).pop()), m[2]);
  }
  for (const m of source.matchAll(/const\s+(\w+)\s*=\s*lazy\(\s*\(\)\s*=>\s*import\(\s*["']([^"']+)["']\s*\)/g)) add([m[1]], m[2]);
  return files;
}

/**
 * Routes declared in the source of `ui/src/App.tsx`.
 * Returns [{ path, component, file, redirect }] with nested paths joined ("agents/:agentId" + "runs").
 * `component` is the page the route renders (looking through wrappers such as Suspense or a feature gate),
 * `file` its source file when it is imported from `./pages/`.
 */
export function parseUiRoutes(source) {
  const files = pageImports(source);
  const routes = [];
  const stack = [];
  const tag = /<Route\b|<\/Route\s*>/g;
  let m;
  while ((m = tag.exec(source))) {
    if (m[0].startsWith("</")) {
      stack.pop();
      continue;
    }
    // Find the end of the opening tag: the first ">" outside braces and strings.
    let i = m.index + m[0].length, depth = 0, quote = null, selfClosing = false, end = -1;
    for (; i < source.length; i++) {
      const ch = source[i];
      if (quote) {
        if (ch === quote && source[i - 1] !== "\\") quote = null;
      } else if (ch === '"' || ch === "'" || ch === "`") quote = ch;
      else if (ch === "{") depth++;
      else if (ch === "}") depth--;
      else if (ch === ">" && depth === 0) {
        selfClosing = source[i - 1] === "/";
        end = i;
        break;
      }
    }
    if (end === -1) break;
    const attrs = source.slice(m.index + m[0].length, end);
    tag.lastIndex = end + 1;
    const path = /\bpath=(?:"([^"]*)"|'([^']*)'|\{\s*"([^"]*)"\s*\})/.exec(attrs);
    const own = path ? (path[1] ?? path[2] ?? path[3]) : null;
    const element = /\belement=\{\s*(?:<>\s*)?<\s*([A-Za-z_][\w.]*)/.exec(attrs);
    // The page is the first component in the element that comes from ./pages/; wrappers come from elsewhere.
    const inElement = element ? [...attrs.slice(element.index).matchAll(/<\s*([A-Z][\w.]*)/g)].map((x) => x[1]) : [];
    const component = element ? (inElement.find((n) => files.has(n)) ?? element[1]) : null;
    const full = [...stack.filter(Boolean), own].filter(Boolean).join("/").replace(/\/{2,}/g, "/").replace(/^\/|\/$/g, "");
    if (own !== null && component) {
      routes.push({ path: full, component, file: files.get(component) ?? null, redirect: component === "Navigate" || /Redirect$/.test(component) });
    }
    if (!selfClosing) stack.push(own ?? "");
  }
  // The same path can be declared in more than one branch of the tree; keep the first that renders a page.
  const byPath = new Map();
  for (const r of routes) {
    const seen = byPath.get(r.path);
    if (!seen || (seen.redirect && !r.redirect)) byPath.set(r.path, r);
  }
  return [...byPath.values()];
}

const segments = (route) => route.split("?")[0].split("#")[0].split("/").filter(Boolean);
const isParam = (s) => s.startsWith(":") || s === "*" || /^\{.+\}$/.test(s);

/** True when the capture route (`/{prefix}/agents/{agentId}/runs`) opens the declared route (`agents/:agentId/runs`). */
export function routeCovers(captureRoute, declared) {
  const want = segments(declared);
  let have = segments(captureRoute);
  // A capture route starts with the company prefix (a token, or a literal prefix such as "LAR"); the route
  // table declares company routes without it.
  for (const candidate of [have, have.slice(1)]) {
    if (candidate.length !== want.length && !(want.at(-1) === "*" && candidate.length >= want.length - 1)) continue;
    // A declared parameter takes whatever the capture route has there; a declared word must be that word.
    const ok = want.every((w, i) => w === "*" || (isParam(w) ? candidate[i] !== undefined : candidate[i] === w));
    if (ok) return true;
  }
  return false;
}

/**
 * Routes the product ships for its own developers (test harnesses, design labs). The guides never show them,
 * so they are left out of the coverage count. Add a pattern here when the product gains another such area.
 */
export const INTERNAL_ROUTES = [/^tests\//, /^dev\//, /^ux-lab\//, /^design-guide$/];

/** A route that is a real page of the product: not a redirect, not the catch-all, not an internal harness. */
function isPage(r) {
  return !r.redirect && r.path !== "*" && r.path !== "" && !INTERNAL_ROUTES.some((re) => re.test(r.path));
}

/**
 * Split the product's pages (redirects and internal harnesses left out) into those a screenshot shows and those none does.
 * A page counts as shown when a capture target opens its route, or (for a page a target reaches by clicking)
 * when a target names the page's source file in `dependsOn`.
 * `captureRoutes` are the `route` strings of the capture targets, `dependsOn` every file they depend on.
 */
export function routeCoverage(uiRoutes, captureRoutes, dependsOn = []) {
  const deps = new Set(dependsOn);
  const pages = uiRoutes.filter(isPage);
  const covered = [], uncovered = [];
  for (const r of pages) ((captureRoutes.some((c) => routeCovers(c, r.path)) || (r.file && deps.has(r.file))) ? covered : uncovered).push(r);
  return { pages: pages.length, covered, uncovered };
}

/** Whether one page is shown by a screenshot (same rule as routeCoverage). */
export function isCovered(route, captureRoutes, dependsOn = []) {
  return captureRoutes.some((c) => routeCovers(c, route.path)) || Boolean(route.file && new Set(dependsOn).has(route.file));
}

/** Pages in `now` whose path is not declared in `before` (both from parseUiRoutes). */
export function addedRoutes(before, now) {
  const had = new Set(before.map((r) => r.path));
  return now.filter((r) => isPage(r) && !had.has(r.path));
}
