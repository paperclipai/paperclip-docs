// lib/review.mjs — the review loop, counted in statements.
//
// Reviewers used to be handed a diff and asked for the lines they found wrong.
// Every sync that was audited a day later still carried defects: sentences
// that two to four reviewers had read and not reported, and sentences a
// reviewer wrote while fixing another one, which nobody read twice. Three
// audits of the same commit found 5, 9 and 6 of 11 defects, so one reader's
// silence about a sentence says little.
//
// So the unit is the statement, and silence is not a verdict. Every sentence,
// table row and code sample on an added or rewritten line gets an id made
// from its text. A reviewer answers for each one, OK included, with the code
// line it read. A statement ships when two different reviewers have said OK
// to the text it has now; changing a word gives it a new id and it starts
// again. `sync:gates` refuses a commit that carries a statement without them.
//
// Everything here is pure (no git, no network), so test.mjs can cover it.

import { createHash } from "node:crypto";

export const REVIEW_SCHEMA = "sync-docs-review/1";
export const REVIEW_VERDICTS = ["OK", "WRONG", "OVERSTATED", "UNPROVEN", "LEAK", "COPIED"];
/** How many different reviewers have to say OK to a statement as it reads now. */
export const OKS_REQUIRED = 2;
/** Rounds 1 and 2 may rewrite a sentence; later rounds may only copy from the code or cut. */
export const LAST_REWRITE_ROUND = 2;
export const MAX_ROUNDS = 4;
/** The reviewer label of the run itself, when it settles a finding from the code. */
export const ORCHESTRATOR = "orchestrator";

const squash = (t) => String(t).replace(/\s+/g, " ").trim();

/**
 * Words that make a sentence a claim about every case. A reviewer has to name
 * the branch it checked for each one; they were in most shipped defects.
 */
const SCOPE_WORDS =
  /\b(always|every|everything|any|anything|all|only|never|none|nothing|cannot|can't|won't|no longer|without|automatically|by default|each|still|whenever|regardless|exactly|at most|at least|immediately)\b/i;
const COUNT_WORDS = /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\b/i;

/** Sentence boundaries inside one line of prose. Inline code and link targets never split. */
export function splitSentences(text) {
  const held = [];
  const hold = (m) => {
    held.push(m);
    return `\u0001${held.length - 1}\u0002`;
  };
  // Inline code, link targets and bare URLs can contain ". " and capitals.
  const safe = String(text)
    .replace(/`[^`]*`/g, hold)
    .replace(/\]\([^)]*\)/g, hold)
    .replace(/https?:\/\/\S+/g, hold)
    .replace(/\b(e\.g|i\.e|vs|etc|approx|incl|cf)\.(?=\s)/gi, hold);
  const parts = [];
  let start = 0;
  const boundary = /[.!?]["')\]*_]*\s+(?=["'(\[*_`\u0001]*[A-Z0-9\u0001])/g;
  let m;
  while ((m = boundary.exec(safe))) {
    const end = m.index + m[0].length;
    parts.push(safe.slice(start, end));
    start = end;
  }
  parts.push(safe.slice(start));
  return parts.map((p) => squash(p.replace(/\u0001(\d+)\u0002/g, (_, i) => held[Number(i)]))).filter(Boolean);
}

function proseOf(line) {
  return line
    .replace(/^\s*(?:>\s*)*/, "") // blockquote and callout markers
    .replace(/^(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, "") // list marker, task box
    .trim();
}

const TABLE_RULE = /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/;

const isMarkupOnly = (line) => {
  const t = line.trim();
  if (!t) return true;
  if (/^#{1,6}\s/.test(t)) return true; // headings are read with the statement under them
  if (/^!\[[^\]]*\]\([^)]*\)$/.test(t)) return true; // an image
  if (/^<\/?[a-zA-Z][^>]*>$/.test(t)) return true; // one HTML tag
  if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(t)) return true;
  if (TABLE_RULE.test(t)) return true;
  if (/^\[!\w+\]$/.test(proseOf(t))) return true; // > [!NOTE]
  return !/[\p{L}\p{N}]/u.test(t);
};

function flagsOf(text) {
  const flags = [];
  // Scope words inside inline code are identifiers, not claims.
  const prose = text.replace(/`[^`]*`/g, " ");
  if (SCOPE_WORDS.test(prose)) flags.push("scope");
  if (COUNT_WORDS.test(prose)) flags.push("count");
  return flags;
}

/** Bold and quoted strings: the labels, buttons and messages a statement says the reader will see. */
export function uiStringsOf(text) {
  const out = new Set();
  const plain = String(text).replace(/`[^`]*`/g, " ");
  for (const m of plain.matchAll(/\*\*([^*]{2,80})\*\*/g)) out.add(squash(m[1].replace(/[:.,]$/, "")));
  for (const m of plain.matchAll(/["“]([^"”]{3,120})["”]/g)) out.add(squash(m[1].replace(/[.,]$/, "")));
  // A link, or a fragment caught between two quoted strings, is not something a screen shows.
  return [...out].filter((s) => /^[\p{L}\p{N}]/u.test(s) && /[\p{L}]{2}/u.test(s) && !/[\[\]]|^https?:/.test(s));
}

function idOf(page, text, seen) {
  const base = createHash("sha1").update(`${page}\n${squash(text)}`).digest("hex").slice(0, 10);
  const n = (seen.get(base) || 0) + 1;
  seen.set(base, n);
  return n === 1 ? base : `${base}-${n}`;
}

/** Every unit of a page that can carry a claim, with the 1-based line it starts on. */
function unitsOf(text) {
  const lines = String(text ?? "").split("\n");
  const units = [];
  let frontmatter = lines[0]?.trim() === "---";
  let fence = null; // { marker, lines: [n], text: [] }
  for (let i = 0; i < lines.length; i++) {
    const n = i + 1;
    const line = lines[i];
    if (frontmatter) {
      if (i > 0 && line.trim() === "---") frontmatter = false;
      else if (/^seo_description:/.test(line)) units.push({ kind: "meta", lines: [n], text: squash(line) });
      continue;
    }
    const fenceMark = /^\s*(```+|~~~+)/.exec(line);
    if (fence) {
      if (fenceMark && fenceMark[1][0] === fence.marker[0] && fenceMark[1].length >= fence.marker.length && !line.trim().slice(fenceMark[1].length).trim()) {
        if (fence.text.some((l) => l.trim())) units.push({ kind: "code", lines: fence.lines, text: fence.text.join("\n") });
        fence = null;
      } else {
        fence.lines.push(n);
        fence.text.push(line);
      }
      continue;
    }
    if (fenceMark) {
      fence = { marker: fenceMark[1], lines: [], text: [] };
      continue;
    }
    if (isMarkupOnly(line)) continue;
    if (/^\s*\|.*\|\s*$/.test(line)) {
      // The header row names the columns; the claims are in the rows under the rule.
      const header = TABLE_RULE.test((lines[i + 1] || "").trim());
      if (!header) units.push({ kind: "row", lines: [n], text: squash(line) });
      continue;
    }
    for (const s of splitSentences(proseOf(line))) {
      if (/[\p{L}\p{N}]/u.test(s)) units.push({ kind: "sentence", lines: [n], text: s });
    }
  }
  if (fence && fence.text.some((l) => l.trim())) units.push({ kind: "code", lines: fence.lines, text: fence.text.join("\n") });
  return units;
}

/**
 * The statements a change puts in front of a reader: every sentence, table
 * row, code sample and SEO line that sits on an added or rewritten line.
 * A rewritten line is in scope as a whole; a sentence on it that the old page
 * already had is marked `older`, and is checked like the rest.
 *
 * `addedLines` is the set of 1-based new-side line numbers (lib/sync-util's
 * addedLinesFromDiff); pass null for a new page.
 */
export function extractStatements({ page, newText, oldText = null, addedLines = null }) {
  const old = new Set(oldText === null ? [] : unitsOf(oldText).map((u) => squash(u.text)));
  const seen = new Map();
  const out = [];
  for (const u of unitsOf(newText)) {
    // Ids are numbered over the whole page, so an untouched twin further up
    // does not change when a second copy of a sentence is added.
    const id = idOf(page, u.text, seen);
    const touched = addedLines === null || u.lines.some((n) => addedLines.has(n));
    if (!touched) continue;
    const text = u.kind === "code" ? u.text : squash(u.text);
    out.push({
      id,
      page,
      line: u.lines[0],
      kind: u.kind,
      text,
      older: old.has(squash(u.text)),
      flags: u.kind === "code" ? [] : flagsOf(text),
      ui: u.kind === "code" || u.kind === "meta" ? [] : uiStringsOf(text),
    });
  }
  return out;
}

// --- the ledger ----------------------------------------------------------------

export function newLedger({ base = null, parentSrc = null, pin = null } = {}) {
  return { schema: REVIEW_SCHEMA, base, parent_src: parentSrc, pin, statements: {}, verdicts: [], rounds: {} };
}

/** Where a verdict stands for one statement as it reads now. */
export function standing(ledger, id) {
  const rows = ledger.verdicts.filter((v) => v.id === id);
  const oks = new Set(rows.filter((v) => v.v === "OK").map((v) => v.reviewer));
  const flagged = rows.filter((v) => v.v !== "OK");
  // A finding is settled for this wording once the run has read the code and
  // recorded that the sentence holds. Any other finding has to change the page.
  // Two reviewers reporting the same sentence is not something to argue away:
  // then the page changes.
  const dismissed = oks.has(ORCHESTRATOR) && new Set(flagged.map((v) => v.reviewer)).size < 2;
  const open = dismissed ? [] : flagged;
  return { oks: oks.size, reviewers: [...oks], flagged, open, need: Math.max(0, OKS_REQUIRED - oks.size), done: oks.size >= OKS_REQUIRED && open.length === 0 };
}

/**
 * What a round has to cover. Round 1 reads every statement once. From round 2
 * on, every statement is read by as many fresh reviewers as it still lacks,
 * so a sentence rewritten in a fix is read twice in the next round.
 * Returns [{ statement, copies }] for statements that need a reader.
 */
export function roundScope(ledger, statements, round) {
  const out = [];
  for (const s of statements) {
    const st = standing(ledger, s.id);
    if (st.open.length) continue; // waiting for the run to fix or settle it, not for a reader
    if (st.need === 0) continue;
    // Planning a round again hands out only what its reviewers left unanswered.
    const readThisRound = ledger.verdicts.some((v) => v.id === s.id && v.round === round);
    const copies = round <= 1 ? (readThisRound ? 0 : 1) : st.need;
    if (copies) out.push({ statement: s, copies });
  }
  return out;
}

/** Page order for a round: path order in round 1, a different shuffle each round after. */
export function roundOrder(pages, round, pass = 0) {
  if (round <= 1 && pass === 0) return [...pages].sort();
  const key = (p) => createHash("sha1").update(`${round}:${pass}:${p}`).digest("hex");
  return [...pages].sort((a, b) => key(a).localeCompare(key(b)));
}

/** Groups pages into reviewer loads, in the order given. A page is never split. */
export function batchPages(pages, { maxStatements = 60, maxChars = 12000, maxPages = 8 } = {}) {
  const batches = [];
  for (const p of pages) {
    let target = batches.find((b) => b.pages.length < maxPages && b.statements + p.statements <= maxStatements && b.chars + p.chars <= maxChars);
    if (!target) {
      target = { pages: [], statements: 0, chars: 0 };
      batches.push(target);
    }
    target.pages.push(p.page);
    target.statements += p.statements;
    target.chars += p.chars;
  }
  return batches;
}

/**
 * The batches of one round: [{ pages, items: [statement] }]. A statement that
 * needs two readers is put in two batches of different groupings.
 */
export function planRound(ledger, statements, round, limits = {}) {
  const scope = roundScope(ledger, statements, round);
  const batches = [];
  const passes = Math.max(0, ...scope.map((x) => x.copies));
  for (let pass = 0; pass < passes; pass++) {
    const items = scope.filter((x) => x.copies > pass).map((x) => x.statement);
    const byPage = new Map();
    for (const s of items) {
      if (!byPage.has(s.page)) byPage.set(s.page, []);
      byPage.get(s.page).push(s);
    }
    const loads = roundOrder([...byPage.keys()], round, pass).map((page) => ({ page, statements: byPage.get(page).length, chars: byPage.get(page).reduce((n, s) => n + s.text.length, 0) }));
    for (const b of batchPages(loads, limits)) batches.push({ pass: pass + 1, pages: b.pages, items: b.pages.flatMap((p) => byPage.get(p)) });
  }
  return batches.map((b, i) => ({ n: i + 1, ...b }));
}

// path:120, path:120-131, or several lines of one file: path:120-131,140
const CODE_REF = /^[\w@.()\[\]{}+,$ -]+(?:\/[\w@.()\[\]{}+,$ -]+)*:\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*$/;

/**
 * Checks one reviewer's reply against the batch it was given. Returns
 * { rows, errors, missing }: `rows` are the verdicts that can be recorded,
 * `missing` the statement numbers that got no usable verdict and have to go
 * to another reviewer. `pathExists(path)` says whether a cited file is in the
 * parent code at the pin; a citation of a file that is not there is not proof.
 */
export function checkReply(batch, reply, { pathExists = null } = {}) {
  const errors = [];
  const rows = [];
  const list = Array.isArray(reply?.verdicts) ? reply.verdicts : null;
  if (!list) return { rows, errors: ['the reply has no "verdicts" array'], missing: batch.items.map((_, i) => i + 1) };
  const byN = new Map();
  for (const r of list) {
    const n = Number(r?.n);
    if (!Number.isInteger(n) || n < 1 || n > batch.items.length) {
      errors.push(`verdict for statement ${r?.n}: there is no such statement in this batch`);
      continue;
    }
    if (byN.has(n)) {
      errors.push(`statement ${n} has two verdicts; the first is used`);
      continue;
    }
    byN.set(n, r);
  }
  const missing = [];
  batch.items.forEach((s, i) => {
    const n = i + 1;
    const r = byN.get(n);
    if (!r) return missing.push(n);
    const v = String(r.v || r.verdict || "").toUpperCase();
    let code = squash(r.code || "");
    const note = squash(r.note || "");
    const problem = squash(r.problem || "");
    const bad = (why) => {
      errors.push(`statement ${n} (${s.page}:${s.line}): ${why}`);
      missing.push(n);
    };
    if (!REVIEW_VERDICTS.includes(v)) return bad(`"${r.v}" is not a verdict`);
    if (v === "UNPROVEN") {
      if (!note && !problem) return bad("UNPROVEN needs a note saying where you looked");
    } else if (code.toLowerCase() === "n/a") {
      if (v !== "OK") return bad(`${v} needs the code that shows it`);
      if (!note) return bad('"n/a" needs a note saying why no code decides this statement');
    } else {
      // Several locations may be given, separated by ";" or ",", with a remark
      // in brackets. At least one has to be a real path and line, and every
      // path that is named has to exist.
      const refs = code
        .replace(/\([^)]*\)/g, " ")
        .split(/\s*[;,]\s+|\s*;\s*/)
        .map((r) => squash(r))
        .filter((r) => CODE_REF.test(r));
      if (!refs.length) return bad(`code must be <parent path>:<line> or <line>-<line>, got "${code.slice(0, 80)}"`);
      for (const ref of refs) {
        const path = ref.slice(0, ref.indexOf(":"));
        if (/\.mdx?$/i.test(path) || /^docs?\//.test(path)) return bad(`${path} is the parent's own documentation, which is not evidence`);
        if (pathExists && !pathExists(path)) return bad(`${path} is not a file in the parent code at the pin`);
      }
      code = refs.join("; ");
    }
    if (v !== "OK" && v !== "UNPROVEN" && !problem) return bad(`${v} needs "problem": what the code does instead`);
    const row = { id: s.id, v, code: code || null };
    if (note) row.note = note;
    if (problem) row.problem = problem;
    if (v !== "OK") {
      if (r.fix) row.fix = squash(r.fix);
      if (typeof r.now === "string" && r.now.trim()) row.now = r.now.trim();
    }
    rows.push(row);
  });
  return { rows, errors, missing };
}

/** Adds one reviewer's checked rows to the ledger. A reviewer answers once per statement. */
export function recordVerdicts(ledger, rows, { round, reviewer }) {
  let added = 0;
  for (const r of rows) {
    if (ledger.verdicts.some((v) => v.id === r.id && v.reviewer === reviewer)) continue;
    ledger.verdicts.push({ ...r, round, reviewer });
    added++;
  }
  return added;
}

function emptyCounts() {
  return Object.fromEntries(REVIEW_VERDICTS.map((v) => [v, 0]));
}

/**
 * The state of the loop for the statements the change has now.
 * `done` is the only way out: every statement has its two OKs and no finding
 * is left standing.
 */
export function reviewStatus(ledger, statements) {
  const current = new Set(statements.map((s) => s.id));
  const unread = [];
  const waiting = [];
  const flagged = [];
  for (const s of statements) {
    const st = standing(ledger, s.id);
    if (st.done) continue;
    if (st.open.length) flagged.push({ ...s, findings: st.open });
    else if (st.oks === 0) unread.push(s);
    else waiting.push({ ...s, oks: st.oks });
  }
  const rounds = {};
  for (const v of ledger.verdicts) {
    if (v.reviewer === ORCHESTRATOR) continue;
    const r = (rounds[v.round] ||= { round: v.round, reviewers: new Set(), verdicts: 0, counts: emptyCounts(), pages: new Set() });
    r.reviewers.add(v.reviewer);
    r.verdicts++;
    r.counts[v.v]++;
    if (v.v !== "OK") r.pages.add(ledger.statements[v.id]?.page);
  }
  const lastRound = Math.max(0, ...Object.keys(rounds).map(Number));
  const settled = ledger.verdicts.filter((v) => v.reviewer === ORCHESTRATOR);
  return {
    done: unread.length + waiting.length + flagged.length === 0,
    statements: statements.length,
    older: statements.filter((s) => s.older).length,
    double_checked: statements.length - unread.length - waiting.length - flagged.length,
    unread,
    waiting,
    flagged,
    last_round: lastRound,
    // After the last rewrite round a fix may only copy from the code or cut;
    // after the cap, whatever is still open is cut.
    fix_rule: lastRound === 0 ? null : lastRound >= MAX_ROUNDS ? "cut" : lastRound >= LAST_REWRITE_ROUND + 1 ? "copy-or-cut" : "smallest-fix",
    rounds: Object.values(rounds)
      .sort((a, b) => a.round - b.round)
      .map((r) => ({ round: r.round, reviewers: r.reviewers.size, verdicts: r.verdicts, counts: r.counts, pages_with_findings: [...r.pages].filter(Boolean).sort() })),
    settled_by_run: settled.length,
    // OKs given without a line of code: links, lead-ins. A number that grows is reviewers waving sentences through.
    no_code: ledger.verdicts.filter((v) => v.v === "OK" && String(v.code || "").toLowerCase() === "n/a" && current.has(v.id)).length,
    // Findings on wording that is gone: each one changed the page.
    fixed: ledger.verdicts.filter((v) => v.v !== "OK" && !current.has(v.id)).length,
  };
}

/** The review table for the PR body and the summary, one row per round. */
export function renderReviewTable(status) {
  const out = ["| Round | Reviewers | Verdicts | WRONG | OVERSTATED | UNPROVEN | LEAK | COPIED |", "|---|---|---|---|---|---|---|---|"];
  for (const r of status.rounds) out.push(`| ${r.round} | ${r.reviewers} | ${r.verdicts} | ${r.counts.WRONG} | ${r.counts.OVERSTATED} | ${r.counts.UNPROVEN} | ${r.counts.LEAK} | ${r.counts.COPIED} |`);
  out.push("");
  out.push(
    `${status.double_checked} of ${status.statements} statements in the change were confirmed against the code by two reviewers` +
      (status.older ? ` (${status.older} of them older text on rewritten lines)` : "") +
      `. ${status.fixed} finding(s) changed the page; ${status.settled_by_run} the run settled from the code as not a defect. ${status.no_code} OK(s) were given without code (links and lead-ins).`,
  );
  return out.join("\n");
}

/** Compact record of a run's review, for the PR body: what later analysis reads instead of prose. */
export function reviewMetrics(status, extra = {}) {
  return {
    schema: REVIEW_SCHEMA,
    statements: status.statements,
    older: status.older,
    double_checked: status.double_checked,
    rounds: status.rounds.map((r) => ({ round: r.round, reviewers: r.reviewers, verdicts: r.verdicts, ...Object.fromEntries(Object.entries(r.counts).filter(([k]) => k !== "OK")) })),
    fixed: status.fixed,
    settled_by_run: status.settled_by_run,
    no_code: status.no_code,
    ...extra,
  };
}
