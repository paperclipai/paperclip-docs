/** env.mjs — resolved paths of the running screenshot instance (home, run-log dir) and DB/JWT handles. */
import { resolve } from "node:path";
import { BASE_URL, INSTANCE_ID, VIEWPORT, scratchHome, openInstanceDb, mintAgentJwt as mint } from "../config.mjs";

export { BASE_URL, INSTANCE_ID, VIEWPORT };
export const HOME = scratchHome();
export const INSTANCE_ROOT = resolve(HOME, "instances", INSTANCE_ID);
/** Run logs: <RUN_LOG_BASE>/<companyId>/<agentId>/<runId>.ndjson */
export const RUN_LOG_BASE = resolve(INSTANCE_ROOT, "data", "run-logs");
export const openDb = () => openInstanceDb(HOME);
export const mintAgentJwt = (claims) => mint(claims, HOME);
