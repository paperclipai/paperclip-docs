/**
 * seed/index.mjs — seed every demo company, then write the ids capture needs.
 *
 * Companies (content + phases) live in seed/<company>/index.mjs. A company may
 * declare several capture phases (a day-one company photographed as it grows):
 * phases carrying `capture: "<name>"` mark a point where run.mjs captures the
 * targets of that phase before seeding continues. Larkspoon has one phase.
 * Saltmarsh Studio (the day-one company) is seeded first, so its shots show a
 * first company on a new instance; it grows in four captured phases.
 *
 * Default export: seed({ companies?, from?, until?, only? }) → route ids.
 * CLI: node scripts/screenshots/seed/index.mjs [--company larkspoon] [--from <phase>] [--until <phase>] [--only a,b]
 */
import { writeFileSync } from "node:fs";
import { SEED_IDS_PATH } from "../config.mjs";
import { runSeed, loadIds } from "../lib/engine.mjs";
import { routeIds } from "./route-ids.mjs";

export const COMPANIES = {
  saltmarsh: () => import("./saltmarsh/index.mjs"),
  larkspoon: () => import("./larkspoon/index.mjs"),
};

export default async function seed({ companies = Object.keys(COMPANIES), from = null, until = null, only = null } = {}) {
  const timings = {};
  for (const key of companies) {
    const company = (await COMPANIES[key]()).default;
    // --from/--until name one company's phases; skip companies that do not have them.
    const has = (p) => !p || company.phases.some((x) => x.name === p);
    if (!has(from) || !has(until)) continue;
    timings[key] = await runSeed(company, { from, until, only });
  }
  return { ids: writeRouteIds(), timings };
}

/** Write the ids capture needs (.seed-ids.json) from the current seed state. */
export function writeRouteIds() {
  const ids = routeIds(loadIds());
  writeFileSync(SEED_IDS_PATH, JSON.stringify(ids, null, 2) + "\n");
  console.log(`seed: wrote route ids to ${SEED_IDS_PATH}`);
  return ids;
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const arg = (f) => { const i = process.argv.indexOf(f); return i === -1 ? null : process.argv[i + 1]; };
  seed({
    companies: arg("--company") ? arg("--company").split(",") : undefined,
    from: arg("--from"), until: arg("--until"), only: arg("--only")?.split(","),
  }).then(({ timings }) => console.log("seed: done", JSON.stringify(timings)))
    .catch((err) => { console.error(err.message); process.exit(1); });
}
