/**
 * product.mjs — the Paperclip release a video run records, installed from npm.
 *
 * The screenshot pipeline runs the server from a source checkout. A video only needs the release a reader
 * would install, so this installs `paperclipai@<version>` into a cache folder and lays a thin facade over it
 * with the few paths the screenshot pipeline looks for in a checkout (its CLI entry, the db and shared
 * packages). `lib/instance.mjs` and the demo seeds then run unchanged, with PAPERCLIP_REPO on the facade.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import os from "node:os";

const CACHE = resolve(process.env.PAPERCLIP_VIDEO_CACHE || resolve(os.homedir(), ".cache/paperclip-docs/videos"));
const NODE = process.env.PAPERCLIP_SCREENSHOT_NODE || process.execPath;
const env = { ...process.env, PATH: `${dirname(NODE)}:${process.env.PATH}` };

/** "latest" (or a dist-tag) → the exact version npm serves now. */
export function resolveVersion(spec = "latest") {
  return execFileSync("npm", ["view", `paperclipai@${spec}`, "version"], { encoding: "utf8", env }).trim().split("\n").pop();
}

/** Install once per version; returns { version, dir } with dir usable as PAPERCLIP_REPO. */
export function prepareProduct(spec = "latest", log = console.log) {
  const version = resolveVersion(spec);
  const root = resolve(CACHE, `paperclipai-${version}`);
  const dir = resolve(root, "facade");
  const ready = resolve(root, ".ready");
  if (existsSync(ready)) return { version, dir };

  log(`product: installing paperclipai@${version}`);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });
  writeFileSync(resolve(root, "package.json"), '{ "private": true }\n');
  // Install scripts stay off: the only one the recording needs is the Postgres symlink step below.
  execFileSync("npm", ["install", `paperclipai@${version}`, "--ignore-scripts", "--no-audit", "--no-fund"], { cwd: root, env, stdio: "inherit" });
  const modules = resolve(root, "node_modules");
  const pg = resolve(modules, "@embedded-postgres", `${process.platform === "win32" ? "windows" : process.platform}-${process.arch}`);
  if (existsSync(resolve(pg, "scripts/hydrate-symlinks.js"))) execFileSync(NODE, ["scripts/hydrate-symlinks.js"], { cwd: pg });

  // instance.mjs starts `node server/node_modules/tsx/dist/cli.mjs cli/src/index.ts <args>`: drop the .ts
  // argument and hand over to the published CLI.
  const shim = resolve(dir, "server/node_modules/tsx/dist/cli.mjs");
  mkdirSync(dirname(shim), { recursive: true });
  writeFileSync(shim, `process.argv.splice(2, 1);\nawait import(${JSON.stringify(resolve(modules, "paperclipai/dist/index.js"))});\n`);
  mkdirSync(resolve(dir, "packages"), { recursive: true });
  for (const p of ["db", "shared"]) symlinkSync(resolve(modules, "@paperclipai", p), resolve(dir, "packages", p));
  writeFileSync(ready, version);
  return { version, dir };
}

if (process.argv[1] === new URL(import.meta.url).pathname) console.log(prepareProduct(process.argv[2]).dir);
