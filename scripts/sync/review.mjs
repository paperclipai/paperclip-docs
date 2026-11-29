#!/usr/bin/env node
// review.mjs — the mechanical half of the review loop. See
// skills/sync-docs/review.md and lib/review.mjs for why it counts statements.
//
//   review.mjs plan --run-dir DIR --base REF --round N [--parent-src DIR] [--pin SHA] [--json]
//       Lists every statement the change (REF..working tree, under docs/)
//       puts on a page, and writes the reviewer batches for round N: a diff
//       and a numbered statement list each. Run it again for the same round
//       to hand out what its reviewers left unanswered.
//
//   review.mjs record --run-dir DIR --round N --batch K --reply FILE [--json]
//       Checks one reviewer's reply against its batch and adds the verdicts
//       to the ledger.
//
//   review.mjs settle --run-dir DIR --id ID --code PATH:LINE --why TEXT
//       The run read the code and the sentence holds as written: one finding
//       on it is set aside. Not available once two reviewers reported it.
//
//   review.mjs status --run-dir DIR --base REF [--json] [--md]
//       Where the loop stands for the statements the change has now.
//       Exit 0 when every statement has two OKs and no finding stands, 3 otherwise.
//
//   review.mjs statements --base REF [--out FILE] [--parent-src DIR] [--] PAGE...
//       The numbered statements on some pages, for an author to prove.
//
//   review.mjs claims --statements FILE --reply FILE [--parent-src DIR]
//       Checks an author's proof rows against the list `statements` wrote.
//
// Exit codes: 0 done, 1 bad input, 3 the review is not finished.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { addedLinesFromDiff } from "./lib/sync-util.mjs";
import { splitDiffByFile } from "./lib/audit.mjs";
import {
  MAX_ROUNDS,
  ORCHESTRATOR,
  checkReply,
  extractStatements,
  newLedger,
  planRound,
  recordVerdicts,
  renderReviewTable,
  reviewMetrics,
  reviewStatus,
  standing,
} from "./lib/review.mjs";

const BIG = 1024 * 1024 * 512;

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: BIG, ...opts });
  return { ok: r.status === 0, status: r.status, out: r.stdout || "", err: (r.stderr || "").trim() };
}

function fail(code, message) {
  process.stderr.write(`sync:review — error: ${message}\n`);
  process.exit(code);
}

function parseArgs(argv) {
  const out = { cmd: argv[0] && !argv[0].startsWith("-") ? argv[0] : null, runDir: null, base: null, round: null, batch: null, reply: null, id: null, code: null, why: null, parentSrc: null, pin: null, out: null, statements: null, json: false, md: false, help: false, pages: [] };
  for (let i = out.cmd ? 1 : 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--run-dir") out.runDir = argv[++i];
    else if (a === "--base") out.base = argv[++i];
    else if (a === "--round") out.round = Number(argv[++i]);
    else if (a === "--batch") out.batch = Number(argv[++i]);
    else if (a === "--reply") out.reply = argv[++i];
    else if (a === "--id") out.id = argv[++i];
    else if (a === "--code") out.code = argv[++i];
    else if (a === "--why") out.why = argv[++i];
    else if (a === "--parent-src") out.parentSrc = argv[++i];
    else if (a === "--pin") out.pin = argv[++i];
    else if (a === "--out") out.out = argv[++i];
    else if (a === "--statements") out.statements = argv[++i];
    else if (a === "--json") out.json = true;
    else if (a === "--md") out.md = true;
    else if (a === "-h" || a === "--help") out.help = true;
    else if (a === "--") out.pages.push(...argv.slice(i + 1)), (i = argv.length);
    else if (a.startsWith("-")) fail(1, `unknown argument: ${a}`);
    else out.pages.push(a);
  }
  return out;
}

const top = sh("git", ["rev-parse", "--show-toplevel"]);
if (!top.ok) fail(1, "run this inside the paperclip-docs repository");
const ROOT = top.out.trim();
const git = (...a) => sh("git", a, { cwd: ROOT });

function baseSha(ref) {
  if (!ref) fail(1, "--base is required: the commit the change is measured against");
  const mb = git("merge-base", ref, "HEAD");
  if (mb.ok) return mb.out.trim();
  const r = git("rev-parse", "--verify", "--quiet", `${ref}^{commit}`);
  if (!r.ok) fail(1, `--base ${ref} is not a commit in this repository`);
  return r.out.trim();
}

/** Every statement the change base..working tree puts on a page under docs/ (or on `only` pages). */
function currentStatements(base, only = null) {
  const scope = only && only.length ? only : ["docs"];
  const changed = git("diff", "--name-only", "--diff-filter=AMR", base, "--", ...scope).out.split("\n");
  const untracked = git("ls-files", "--others", "--exclude-standard", "--", ...scope).out.split("\n");
  const pages = [...new Set([...changed, ...untracked])].filter((f) => f.endsWith(".md") && existsSync(join(ROOT, f))).sort();
  const added = addedLinesFromDiff(pages.length ? git("diff", "-U0", base, "--", ...pages).out : "");
  const statements = [];
  for (const page of pages) {
    const before = git("show", `${base}:${page}`);
    const newText = readFileSync(join(ROOT, page), "utf8");
    statements.push(...extractStatements({ page, newText, oldText: before.ok ? before.out : null, addedLines: before.ok ? added[page] || new Set() : null }));
  }
  return { pages, statements };
}

function ledgerPath(runDir) {
  if (!runDir) fail(1, "--run-dir is required: the run directory `sync:prepare` named");
  return join(resolve(runDir), "review", "ledger.json");
}

function loadLedger(runDir, { create = false } = {}) {
  const file = ledgerPath(runDir);
  if (!existsSync(file)) {
    if (!create) return null;
    mkdirSync(join(resolve(runDir), "review"), { recursive: true });
    return newLedger();
  }
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    fail(1, `could not read ${file}: ${e.message}`);
  }
}

function saveLedger(runDir, ledger) {
  writeFileSync(ledgerPath(runDir), JSON.stringify(ledger, null, 2) + "\n");
}

function remember(ledger, statements, round) {
  for (const s of statements) {
    if (!ledger.statements[s.id]) ledger.statements[s.id] = { page: s.page, line: s.line, kind: s.kind, text: s.text, older: s.older, first_round: round };
    else ledger.statements[s.id].line = s.line;
  }
}

/** Labels and messages a statement quotes that are nowhere in the parent's UI or server text. */
function missingUiStrings(statements, parentSrc) {
  const dirs = ["ui/src", "packages", "server/src", "cli/src"].map((d) => join(parentSrc, d)).filter(existsSync);
  const wanted = [...new Set(statements.flatMap((s) => s.ui))];
  if (!dirs.length || !wanted.length) return new Set();
  // One pass over the parent's files for every string at once: a search per
  // string took minutes on a large change.
  const missing = new Set(wanted);
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (!missing.size) return;
      if (e.isDirectory()) {
        if (!["node_modules", "dist", "__tests__", "__fixtures__"].includes(e.name)) walk(join(dir, e.name));
      } else if (/\.(tsx?|json)$/.test(e.name) && !/\.(test|spec|stories)\./.test(e.name)) {
        let text;
        try {
          text = readFileSync(join(dir, e.name), "utf8");
        } catch {
          continue;
        }
        for (const str of missing) if (text.includes(str)) missing.delete(str);
      }
    }
  };
  for (const d of dirs) walk(d);
  return missing;
}

function statementList(items, title, missingUi) {
  const out = [title, ""];
  items.forEach((s, i) => {
    const tags = [s.kind !== "sentence" ? s.kind : null, ...s.flags, s.older ? "older text" : null].filter(Boolean).map((t) => `[${t}]`);
    out.push(`${i + 1}. ${s.page}:${s.line}${tags.length ? `  ${tags.join(" ")}` : ""}`);
    for (const l of s.text.split("\n")) out.push(`   ${l}`);
    const gone = s.ui.filter((u) => missingUi.has(u));
    if (gone.length) out.push(`   (not found word for word in the parent's source: ${gone.map((g) => `"${g}"`).join(", ")}. If the page gives it as a label or a message, find the string the screen really shows.)`);
    out.push("");
  });
  return out.join("\n");
}

// --- plan --------------------------------------------------------------------

function cmdPlan(args) {
  if (!Number.isInteger(args.round) || args.round < 1) fail(1, "--round N is required");
  const base = baseSha(args.base);
  const ledger = loadLedger(args.runDir, { create: true });
  ledger.base = base;
  if (args.parentSrc) ledger.parent_src = resolve(args.parentSrc);
  if (args.pin) ledger.pin = args.pin;
  const { pages, statements } = currentStatements(base);
  remember(ledger, statements, args.round);
  const batches = planRound(ledger, statements, args.round);
  const dir = join(resolve(args.runDir), "review");
  const round = (ledger.rounds[args.round] ||= { batches: {} });
  const offset = Math.max(0, ...Object.keys(round.batches).map(Number));
  const inScope = batches.flatMap((b) => b.items);
  const missingUi = ledger.parent_src ? missingUiStrings(inScope, ledger.parent_src) : new Set();
  const written = [];
  for (const b of batches) {
    const n = offset + b.n;
    const stem = join(dir, `r${args.round}-b${String(n).padStart(2, "0")}`);
    const diff = git("diff", "-U10", base, "--", ...b.pages).out;
    // A page that is new and untracked has no diff: hand the reviewer the page itself.
    const newPages = b.pages.filter((p) => !splitDiffByFile(diff).some((f) => f.path === p));
    writeFileSync(`${stem}.diff`, diff + newPages.map((p) => `\n=== new page ${p} (every line is added) ===\n${readFileSync(join(ROOT, p), "utf8")}`).join(""));
    writeFileSync(`${stem}.statements.md`, statementList(b.items, `Statements to check: ${b.items.length}. Give every one a verdict, by its number.`, missingUi));
    round.batches[n] = { pages: b.pages, ids: b.items.map((s) => s.id), pass: b.pass };
    written.push({ n, diff: `${stem}.diff`, statements_file: `${stem}.statements.md`, pages: b.pages, statements: b.items.length, flagged_scope: b.items.filter((s) => s.flags.length).length, older: b.items.filter((s) => s.older).length });
  }
  saveLedger(args.runDir, ledger);
  const status = reviewStatus(ledger, statements);
  const result = { round: args.round, base, pages: pages.length, statements: statements.length, in_round: inScope.length, batches: written, flagged: status.flagged.length, done: status.done, ledger: ledgerPath(args.runDir) };
  if (args.json) return process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  const out = [`sync:review plan — round ${args.round}: ${written.length} reviewer batch(es), ${inScope.length} verdict(s) to collect on ${statements.length} statement(s) across ${pages.length} page(s)`];
  for (const b of written) out.push(`  batch ${b.n}: ${b.statements} statements on ${b.pages.length} page(s)\n    diff:       ${b.diff}\n    statements: ${b.statements_file}`);
  if (status.flagged.length) out.push(`${status.flagged.length} statement(s) carry a finding the run has not acted on: fix or settle them first (\`status\` lists them)`);
  if (!written.length) out.push(status.done ? "nothing to hand out: every statement has two OKs" : "nothing to hand out to reviewers; see `status`");
  if (args.round > MAX_ROUNDS) out.push(`round ${args.round} is past the cap of ${MAX_ROUNDS}: whatever is still open is cut, not reviewed again`);
  process.stdout.write(out.join("\n") + "\n");
}

// --- record ------------------------------------------------------------------

function readReply(file) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    fail(1, `could not read ${file}: ${e.message}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    // Agents sometimes wrap the JSON in a sentence or a code fence.
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end <= start) fail(1, `${file} holds no JSON object`);
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch (e) {
      fail(1, `${file} is not valid JSON: ${e.message}`);
    }
  }
}

function cmdRecord(args) {
  if (!Number.isInteger(args.round) || !Number.isInteger(args.batch)) fail(1, "record needs --round N and --batch K");
  if (!args.reply) fail(1, "record needs --reply FILE");
  const ledger = loadLedger(args.runDir);
  if (!ledger) fail(1, `no review ledger in ${args.runDir}; run \`plan\` first`);
  const b = ledger.rounds[args.round]?.batches?.[args.batch];
  if (!b) fail(1, `round ${args.round} has no batch ${args.batch}`);
  const items = b.ids.map((id) => ({ id, ...ledger.statements[id] }));
  const reply = readReply(args.reply);
  const src = ledger.parent_src;
  const checked = checkReply({ items }, reply, { pathExists: src ? (p) => existsSync(join(src, p)) : null });
  const reviewer = `r${args.round}b${args.batch}`;
  const added = recordVerdicts(ledger, checked.rows, { round: args.round, reviewer });
  if (Array.isArray(reply.outside_scope) && reply.outside_scope.length) (ledger.outside_scope ||= []).push(...reply.outside_scope.map((o) => ({ ...o, reviewer })));
  saveLedger(args.runDir, ledger);
  const findings = checked.rows.filter((r) => r.v !== "OK").map((r) => ({ ...r, page: ledger.statements[r.id].page, line: ledger.statements[r.id].line, text: ledger.statements[r.id].text, older: ledger.statements[r.id].older }));
  const result = { reviewer, statements: items.length, recorded: added, findings, errors: checked.errors, missing: checked.missing };
  if (args.json) return process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  const out = [`sync:review record — ${reviewer}: ${added} of ${items.length} verdict(s) recorded, ${findings.length} finding(s)`];
  for (const f of findings) {
    out.push(`  ${f.v} ${f.id} ${f.page}:${f.line}${f.older ? " (older text)" : ""}`);
    out.push(`    says:    ${f.text.split("\n")[0].slice(0, 220)}`);
    out.push(`    problem: ${f.problem || f.note || ""}`);
    out.push(`    code:    ${f.code || "none found"}${f.fix ? `   suggested: ${f.fix}` : ""}`);
    if (f.now) out.push(`    now:     ${f.now.slice(0, 300)}`);
  }
  for (const e of checked.errors) out.push(`  not usable: ${e}`);
  if (checked.missing.length) out.push(`${checked.missing.length} statement(s) have no usable verdict from this reviewer; run \`plan --round ${args.round}\` again to hand them to another one`);
  process.stdout.write(out.join("\n") + "\n");
}

// --- settle ------------------------------------------------------------------

function cmdSettle(args) {
  if (!args.id || !args.code || !args.why) fail(1, "settle needs --id, --code PATH:LINE and --why TEXT");
  const ledger = loadLedger(args.runDir);
  if (!ledger) fail(1, `no review ledger in ${args.runDir}`);
  const s = ledger.statements[args.id];
  if (!s) fail(1, `there is no statement ${args.id}`);
  const st = standing(ledger, args.id);
  if (!st.flagged.length) fail(1, `statement ${args.id} has no finding to settle; the run does not review its own pages`);
  if (new Set(st.flagged.map((v) => v.reviewer)).size > 1) fail(1, `two reviewers reported ${args.id}: change the page (correct it from the code or cut it) instead of settling it`);
  const path = args.code.slice(0, args.code.lastIndexOf(":"));
  if (!/:\d+(?:-\d+)?$/.test(args.code)) fail(1, "--code must be <parent path>:<line>");
  if (ledger.parent_src && !existsSync(join(ledger.parent_src, path))) fail(1, `${path} is not a file in the parent code at the pin`);
  const round = Math.max(0, ...ledger.verdicts.map((v) => v.round || 0));
  recordVerdicts(ledger, [{ id: args.id, v: "OK", code: args.code, note: args.why }], { round, reviewer: ORCHESTRATOR });
  saveLedger(args.runDir, ledger);
  process.stdout.write(`sync:review settle — ${args.id} (${s.page}:${s.line}): the finding is set aside; it counts as one of the two OKs\n`);
}

// --- status ------------------------------------------------------------------

function cmdStatus(args) {
  const base = baseSha(args.base);
  const ledger = loadLedger(args.runDir);
  const { pages, statements } = currentStatements(base);
  if (!ledger) {
    if (!statements.length) {
      if (args.json) process.stdout.write(JSON.stringify({ done: true, statements: 0, pages: 0 }, null, 2) + "\n");
      else process.stdout.write("sync:review status — done: the change adds no statement under docs/\n");
      process.exit(0);
    }
    if (args.json) process.stdout.write(JSON.stringify({ done: false, statements: statements.length, pages: pages.length, reason: "no review ledger" }, null, 2) + "\n");
    else process.stdout.write(`sync:review status — NOT REVIEWED: ${statements.length} statement(s) on ${pages.length} page(s) and no review ledger in ${args.runDir}\n`);
    process.exit(3);
  }
  const status = reviewStatus(ledger, statements);
  const result = { ...status, base, pages: pages.length, metrics: reviewMetrics(status), table: renderReviewTable(status) };
  if (args.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } else if (args.md) {
    process.stdout.write(`${result.table}\n\n<!-- ${JSON.stringify(result.metrics)} -->\n`);
  } else {
    const out = [`sync:review status — ${status.done ? "done" : "NOT DONE"}: ${status.double_checked} of ${status.statements} statement(s) on ${pages.length} page(s) have two OKs`];
    for (const r of status.rounds) out.push(`  round ${r.round}: ${r.reviewers} reviewer(s), ${r.verdicts} verdicts — ${r.counts.WRONG} WRONG, ${r.counts.OVERSTATED} OVERSTATED, ${r.counts.UNPROVEN} UNPROVEN, ${r.counts.LEAK} LEAK, ${r.counts.COPIED} COPIED`);
    if (status.flagged.length) {
      out.push(`${status.flagged.length} statement(s) with a finding to act on (${status.fix_rule === "cut" ? "cut them: the rounds are used up" : status.fix_rule === "copy-or-cut" ? "from round 3 on: copy the correction from the code, or cut" : "smallest fix that makes it true"}):`);
      for (const s of status.flagged) {
        out.push(`  ${s.id} ${s.page}:${s.line}${s.older ? " (older text)" : ""} — ${s.text.split("\n")[0].slice(0, 160)}`);
        for (const f of s.findings) out.push(`      ${f.v} by ${f.reviewer}: ${f.problem || f.note || ""} [${f.code || "no code"}]`);
      }
    }
    const unread = status.unread.length + status.waiting.length;
    if (unread) out.push(`${unread} statement(s) still need a reviewer (${status.unread.length} unread, ${status.waiting.length} read once): plan round ${Math.min(status.last_round + 1, MAX_ROUNDS + 1)}`);
    if (status.last_round >= MAX_ROUNDS && !status.done) out.push(`round ${MAX_ROUNDS} is the cap: cut what is still open, whole sentences only, and run status again`);
    process.stdout.write(out.join("\n") + "\n");
  }
  process.exit(status.done ? 0 : 3);
}

// --- statements and claims: the author's own proof ------------------------------

function cmdStatements(args) {
  const base = baseSha(args.base);
  if (!args.pages.length) fail(1, "name the pages: review.mjs statements --base REF -- docs/a.md docs/b.md");
  const { statements } = currentStatements(base, args.pages);
  const missingUi = args.parentSrc ? missingUiStrings(statements, resolve(args.parentSrc)) : new Set();
  if (args.out) writeFileSync(args.out, JSON.stringify({ base, statements }, null, 2) + "\n");
  if (args.json) return process.stdout.write(JSON.stringify({ base, statements }, null, 2) + "\n");
  process.stdout.write(statementList(statements, `${statements.length} statement(s) on your pages. Each needs the code line that proves it.`, missingUi));
}

function cmdClaims(args) {
  if (!args.statements || !args.reply) fail(1, "claims needs --statements FILE (written by `statements --out`) and --reply FILE");
  let listed;
  try {
    listed = JSON.parse(readFileSync(args.statements, "utf8"));
  } catch (e) {
    fail(1, `could not read ${args.statements}: ${e.message}`);
  }
  const reply = readReply(args.reply);
  const rows = Array.isArray(reply.claims) ? reply.claims : null;
  if (!rows) fail(1, 'the reply has no "claims" array');
  const src = args.parentSrc ? resolve(args.parentSrc) : null;
  // Same checks as a reviewer's OK: a line in the code, or "n/a" with a reason.
  const checked = checkReply({ items: listed.statements }, { verdicts: rows.map((r) => ({ ...r, v: "OK" })) }, { pathExists: src ? (p) => existsSync(join(src, p)) : null });
  const { statements: now } = currentStatements(listed.base, [...new Set(listed.statements.map((s) => s.page))]);
  const have = new Set(listed.statements.map((s) => s.id));
  const unlisted = now.filter((s) => !have.has(s.id));
  const ok = !checked.missing.length && !unlisted.length;
  const out = [`sync:review claims — ${ok ? "complete" : "INCOMPLETE"}: ${checked.rows.length} of ${listed.statements.length} statement(s) carry a code line`];
  for (const e of checked.errors) out.push(`  ${e}`);
  for (const n of checked.missing) if (!checked.errors.some((e) => e.startsWith(`statement ${n} `))) out.push(`  statement ${n} (${listed.statements[n - 1].page}:${listed.statements[n - 1].line}): no proof row`);
  for (const s of unlisted) out.push(`  written after the list was made, so unproven: ${s.page}:${s.line} — ${s.text.split("\n")[0].slice(0, 120)}`);
  process.stdout.write(out.join("\n") + "\n");
  process.exit(ok ? 0 : 3);
}

// --- main --------------------------------------------------------------------

const args = parseArgs(process.argv.slice(2));
if (args.help || !args.cmd) {
  process.stdout.write(
    "usage: review.mjs plan --run-dir DIR --base REF --round N [--parent-src DIR] [--pin SHA] [--json]\n" +
      "       review.mjs record --run-dir DIR --round N --batch K --reply FILE [--json]\n" +
      "       review.mjs settle --run-dir DIR --id ID --code PATH:LINE --why TEXT\n" +
      "       review.mjs status --run-dir DIR --base REF [--json] [--md]\n" +
      "       review.mjs statements --base REF [--out FILE] [--parent-src DIR] -- PAGE...\n" +
      "       review.mjs claims --statements FILE --reply FILE [--parent-src DIR]\n",
  );
  process.exit(args.help ? 0 : 1);
}
if (args.cmd === "plan") cmdPlan(args);
else if (args.cmd === "record") cmdRecord(args);
else if (args.cmd === "settle") cmdSettle(args);
else if (args.cmd === "status") cmdStatus(args);
else if (args.cmd === "statements") cmdStatements(args);
else if (args.cmd === "claims") cmdClaims(args);
else fail(1, `unknown command: ${args.cmd}`);
