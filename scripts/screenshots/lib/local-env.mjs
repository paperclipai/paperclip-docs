/**
 * local-env.mjs — this machine's settings for the pipeline, kept out of the repo.
 *
 * Where a suitable Node or Chromium lives differs per machine, and an unattended run has no shell profile to
 * rely on. Put the settings in one file and every pipeline script picks them up:
 *
 *   ~/.config/paperclip-docs/screenshots.env        (or the file PAPERCLIP_SCREENSHOT_ENV names)
 *
 *   PAPERCLIP_SCREENSHOT_NODE=/path/to/node-24/bin/node
 *   PAPERCLIP_SCREENSHOT_CHROMIUM=/path/to/chromium
 *
 * One KEY=VALUE per line, `#` starts a comment. Only the pipeline's own variables are read
 * (PAPERCLIP_SCREENSHOT_*, PAPERCLIP_REPO, PEER_*), and a variable already set in the environment wins.
 * Importing this module loads the file.
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const LOCAL_ENV_PATH = process.env.PAPERCLIP_SCREENSHOT_ENV || join(homedir(), ".config/paperclip-docs/screenshots.env");
const ALLOWED = /^(PAPERCLIP_SCREENSHOT_[A-Z0-9_]+|PAPERCLIP_REPO|PEER_[A-Z0-9_]+)$/;

/** Parse the file's text into [key, value] pairs (allowed keys only). */
export function parseLocalEnv(text) {
  const out = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const m = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!m || !ALLOWED.test(m[1])) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    out.push([m[1], value]);
  }
  return out;
}

export function loadLocalEnv(path = LOCAL_ENV_PATH, env = process.env) {
  if (!existsSync(path)) return [];
  const set = [];
  for (const [key, value] of parseLocalEnv(readFileSync(path, "utf8"))) {
    if (env[key] === undefined) {
      env[key] = value;
      set.push(key);
    }
  }
  return set;
}

loadLocalEnv();
