#!/usr/bin/env node
// audit.mjs — the mechanical half of the next-day audit, and the hand-off of
// its findings to the next sync run. See skills/sync-docs/audit.md.
//
//   audit.mjs target  [--commit SHA [--local]] [--max-age-hours N] [--force] [--double|--single] [--no-fetch] [--json]
//       Finds the sync commit to audit: the OLDEST "Nightly docs: … (paperclip
//       <pin>)" commit on origin/nightly, inside the age limit, that carries no
//       audit yet, so a day the audit could not run is caught up. Claims it,
//       so a second session does not audit the same commit; extracts the
//       parent code at its pin and writes the docs diff as reviewer batches.
//       READ-ONLY for the docs repo.
//
//   audit.mjs publish --findings FILE [--local] [--replace] [--json]
//       Validates the findings and posts them as one marked comment on the
//       audited PR. When another audit of the same commit is already there,
//       the findings are joined to it (--replace overwrites it instead). When
//       a sync run has already applied that audit, nothing is posted.
//       --local writes them to the cache directory only, for a rehearsal.
//
//   audit.mjs pending [--audit-file FILE]... [--no-fetch] [--json]
//       Lists audit findings no sync run has applied yet, and sync commits
//       that should have been audited by now and were not. `sync:prepare`
//       calls this; --audit-file reads local files instead of GitHub.
//
//   audit.mjs coverage [--range A..B] [--no-fetch] [--json]
//       Every sync commit in the range (default origin/main..origin/nightly,
//       the unreleased ones): audited or not, findings, applied or not.
//       The release run reads this.
//
// The docs repo is the git repository the command is run in, NOT the directory
// this file lives in: the audit runs from a clean copy of these scripts taken
// from origin/nightly, so that it leaves no file in the working tree.
//
// Exit codes: 0 done (including "nothing to audit"), 1 bad input, 2 blocked.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import {
  locateQuote,
  AUDIT_MARKER,
  AUDIT_SCHEMA,
  auditCounts,
  batchAuditFiles,
  mergeAuditDocs,
  mergeAuditFindings,
  nextAuditsApplied,
  parseAuditComment,
  parseSyncCommitSubject,
  pendingAudits,
  pickAuditTarget,
  renderAuditComments,
  splitDiffByFile,
  unauditedCommits,
  validateAuditDoc,
} from "./lib/audit.mjs";

const CACHE_ROOT = process.env.PAPERCLIP_SYNC_CACHE_DIR || "/tmp/paperclip-sync";
const PARENT_GIT = process.env.PAPERCLIP_SYNC_PARENT_GIT || join(homedir(), ".cache/paperclip-sync/paperclip.git");
// Same marker and directory name as prepare.mjs, so both share one extract per commit.
const SNAPSHOT_MARKER = ".paperclip-sync-snapshot";
const BIG = 1024 * 1024 * 512;
const TRUSTED_ASSOCIATIONS = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);
const COMMITS_TO_SCAN = 12;
/** A claim older than this is a session that died; another one may take the commit. */
const CLAIM_HOURS = 4;
/** A sync commit this old with no audit comment means the audit did not run. */
const AUDIT_DUE_HOURS = 18;

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: BIG, ...opts });
  return { ok: r.status === 0, status: r.status, out: (r.stdout || "").trim(), err: (r.stderr || "").trim(), raw: r.stdout || "" };
}
const lines = (s) => (s ? s.split("\n").filter(Boolean) : []);

function parseArgs(argv) {
  const out = { cmd: argv[0] && !argv[0].startsWith("-") ? argv[0] : null, json: false, commit: null, maxAgeHours: 168, force: false, noFetch: false, findings: null, local: false, replace: false, double: null, range: null, auditFiles: [], help: false };
  for (let i = out.cmd ? 1 : 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") out.json = true;
    else if (a === "--commit") out.commit = argv[++i];
    else if (a === "--max-age-hours") out.maxAgeHours = Number(argv[++i]);
    else if (a === "--force") out.force = true;
    else if (a === "--no-fetch") out.noFetch = true;
    else if (a === "--findings") out.findings = argv[++i];
    else if (a === "--local") out.local = true;
    else if (a === "--replace") out.replace = true;
    else if (a === "--double") out.double = true;
    else if (a === "--single") out.double = false;
    else if (a === "--range") out.range = argv[++i];
    else if (a === "--audit-file") out.auditFiles.push(argv[++i]);
    else if (a === "-h" || a === "--help") out.help = true;
    else fail(1, `unknown argument: ${a}`);
  }
  return out;
}

function fail(code, message) {
  process.stderr.write(`sync:audit — ${code === 2 ? "BLOCKED" : "error"}: ${message}\n`);
  process.exit(code);
}

function docsRepo() {
  const top = sh("git", ["rev-parse", "--show-toplevel"]);
  if (!top.ok) fail(2, "run this inside the paperclip-docs repository");
  const root = top.out;
  const git = (...args) => sh("git", args, { cwd: root });
  return { root, git };
}

/** owner/name of the docs repo on GitHub, from the origin remote. */
function docsSlug(git) {
  const url = git("remote", "get-url", "origin").out;
  const m = /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/.exec(url);
  if (!m) fail(2, `origin (${url || "none"}) is not a GitHub repository`);
  return m[1];
}

function parentRepoName(git) {
  const r = git("show", "origin/nightly:scripts/sync/anchor-map.json");
  try {
    return JSON.parse(r.out).parent_repo || "paperclipai/paperclip";
  } catch {
    return "paperclipai/paperclip";
  }
}

/** Audit comments on one PR, written by this account or by someone with write access. */
function auditCommentsOnPr(slug, pr, login) {
  const r = sh("gh", ["api", "--paginate", `repos/${slug}/issues/${pr}/comments?per_page=100`]);
  if (!r.ok) return { ok: false, error: r.err.split("\n")[0] || `gh api exited ${r.status}` };
  let comments;
  try {
    // --paginate concatenates one JSON array per page.
    comments = JSON.parse(`[${r.raw.trim().replace(/\]\s*\[/g, "],[")}]`).flat();
  } catch (e) {
    return { ok: false, error: `could not parse the comments of #${pr}: ${e.message}` };
  }
  const found = [];
  for (const c of comments) {
    if (!String(c.body || "").includes(AUDIT_MARKER)) continue;
    const trusted = (login && c.user?.login === login) || TRUSTED_ASSOCIATIONS.has(c.author_association);
    if (!trusted) continue;
    const doc = parseAuditComment(c.body);
    if (doc) found.push({ id: c.id, mine: !!login && c.user?.login === login, doc });
  }
  return { ok: true, comments: found };
}

function ghLogin() {
  const r = sh("gh", ["api", "user", "-q", ".login"]);
  return r.ok && r.out ? r.out : null;
}

/**
 * Recent first-parent commits on origin/nightly that name a parent pin.
 * `syncOnly` keeps the commits a nightly run landed ("Nightly docs: …"), which
 * is what the audit picks from on its own; without it, a commit audited by
 * hand with --commit (a fix PR, say) is found too, so its findings are not lost.
 */
function pinnedCommits(git, limit, { syncOnly, range = null }) {
  const log = lines(git("log", "--first-parent", "--format=%H%x09%cI%x09%s", ...(range ? [range] : ["-200", "origin/nightly"])).out);
  const out = [];
  for (const l of log) {
    const [sha, date, ...rest] = l.split("\t");
    const subject = rest.join("\t");
    const parsed = syncOnly ? parseSyncCommitSubject(subject) : parsePinnedSubject(subject);
    if (parsed) out.push({ sha, date, subject, ...parsed });
    if (out.length >= limit) break;
  }
  return out;
}

function parsePinnedSubject(subject) {
  const pin = /\(paperclip ([0-9a-f]{7,40})\)(?:\s*\(#\d+\))?\s*$/i.exec(subject || "");
  if (!pin) return null;
  const pr = /\(#(\d+)\)\s*$/.exec(subject);
  return { pin: pin[1].toLowerCase(), pr: pr ? Number(pr[1]) : null };
}

/** The audits a sync run has recorded as applied, as origin/nightly has them. */
function appliedOnNightly(git) {
  try {
    const state = JSON.parse(git("show", "origin/nightly:.sync-state.json").raw);
    return Array.isArray(state.audits_applied) ? state.audits_applied.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const sameCommit = (a, b) => !!a && !!b && (a.startsWith(b) || b.startsWith(a));

const claimFile = (sha) => join(CACHE_ROOT, "audit-claims", `${sha}.json`);

/** Minutes since another session claimed this commit, or null when there is no live claim. */
function liveClaim(sha) {
  try {
    const c = JSON.parse(readFileSync(claimFile(sha), "utf8"));
    const minutes = (Date.now() - Date.parse(c.claimed_at)) / 60000;
    return minutes >= 0 && minutes < CLAIM_HOURS * 60 ? Math.round(minutes) : null;
  } catch {
    return null;
  }
}

// --- target ------------------------------------------------------------------

function ensureParentSnapshot(repo, pinAbbrev, noFetch) {
  const pg = (...args) => sh("git", ["-C", PARENT_GIT, ...args]);
  if (!existsSync(join(PARENT_GIT, "HEAD"))) {
    if (noFetch) return { error: `no parent clone at ${PARENT_GIT} and --no-fetch was given` };
    mkdirSync(PARENT_GIT, { recursive: true });
    if (!sh("git", ["init", "--bare", "--quiet", PARENT_GIT]).ok) return { error: "could not create the parent clone" };
    pg("remote", "add", "origin", `https://github.com/${repo}.git`);
    pg("config", "--replace-all", "remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*");
    pg("config", "--add", "remote.origin.fetch", "+refs/tags/v*:refs/tags/v*");
    pg("config", "remote.origin.tagOpt", "--no-tags");
  }
  let full = pg("rev-parse", "--verify", "--quiet", `${pinAbbrev}^{commit}`);
  if (!full.ok && !noFetch) {
    const f = pg("fetch", "--quiet", "--prune", "origin");
    if (!f.ok) return { error: `could not fetch the parent repo: ${f.err.split("\n")[0]}` };
    full = pg("rev-parse", "--verify", "--quiet", `${pinAbbrev}^{commit}`);
  }
  if (!full.ok) return { error: `parent commit ${pinAbbrev} is not in the parent clone` };
  const sha = full.out;
  const dir = join(CACHE_ROOT, `src-${sha}`);
  if (!existsSync(join(dir, SNAPSHOT_MARKER))) {
    const tmp = `${dir}.partial-${process.pid}`;
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
    const r = sh("sh", ["-c", 'git -C "$1" archive "$2" | tar -x -C "$3"', "sh", PARENT_GIT, sha, tmp]);
    if (!r.ok || !readdirSync(tmp).length) {
      rmSync(tmp, { recursive: true, force: true });
      return { error: `could not extract the parent code at ${sha.slice(0, 8)}: ${r.err || "empty archive"}` };
    }
    writeFileSync(join(tmp, SNAPSHOT_MARKER), `${repo}@${sha}\n`);
    rmSync(dir, { recursive: true, force: true });
    renameSync(tmp, dir);
  }
  return { sha, dir };
}

function cmdTarget(args) {
  const { root, git } = docsRepo();
  if (!args.noFetch && !args.local) {
    const f = git("fetch", "--quiet", "origin", "nightly");
    if (!f.ok) fail(2, `could not fetch origin/nightly: ${f.err.split("\n")[0]}`);
  }
  const result = { ok: true, generated_at: new Date().toISOString(), status: null, docs_root: root };
  const done = (status, reason) => {
    result.status = status;
    if (reason) result.reason = reason;
    return finishTarget(result, args);
  };

  if (args.local && !args.commit) fail(1, "target --local audits a rehearsal's commit: name it with --commit");
  const slug = docsSlug(git);
  result.docs_repo = slug;
  const login = args.local ? null : ghLogin();
  const auditsOn = (pr) => {
    const r = auditCommentsOnPr(slug, pr, login);
    if (!r.ok) fail(2, `could not read the comments of #${pr} (${r.error}); is gh authenticated and the sandbox off?`);
    return r.comments;
  };
  const describe = (c) => ({ sha: c.sha, short: c.sha.slice(0, 8), date: c.date, age_hours: Math.round(((Date.now() - Date.parse(c.date)) / 3600000) * 10) / 10, subject: c.subject, pr: c.pr, parent_pin: c.pin });

  let commit;
  if (args.commit) {
    const r = git("log", "-1", "--format=%H%x09%cI%x09%s", args.commit);
    if (!r.ok) fail(1, `--commit ${args.commit} is not a commit in this repository`);
    const [sha, date, ...rest] = r.out.split("\t");
    const subject = rest.join("\t");
    const parsed = parsePinnedSubject(subject);
    if (!parsed) fail(1, `the subject of ${sha.slice(0, 8)} names no parent pin "(paperclip <sha>)", so there is no code to audit it against`);
    commit = { sha, date, subject, ...parsed };
    // --local: a rehearsal's commit, which was never pushed. It has no pull
    // request and nothing about it is on GitHub; its findings can only be
    // saved with `publish --local`.
    if (args.local && !commit.pr) commit.pr = 0;
    result.commit = describe(commit);
    if (!commit.pr && !args.local) return done("nothing to audit", "the commit names no pull request, so there is nowhere to publish findings (a rehearsal's commit: add --local)");
    const already = args.local ? null : auditsOn(commit.pr).find((c) => c.doc.audited_commit === commit.sha);
    if (already && !args.force) {
      return done("nothing to audit", `#${commit.pr} already carries an audit of ${commit.sha.slice(0, 8)} (${already.doc.audited_at || "undated"})`);
    }
  } else {
    const recent = pinnedCommits(git, COMMITS_TO_SCAN, { syncOnly: true });
    const audited = new Set();
    for (const c of recent) {
      if (!c.pr || (Date.now() - Date.parse(c.date)) / 3600000 > args.maxAgeHours) continue;
      if (auditsOn(c.pr).some((x) => x.doc.audited_commit === c.sha)) audited.add(c.sha);
    }
    const pick = pickAuditTarget(recent, audited, { maxAgeHours: args.maxAgeHours });
    if (!pick.commit) {
      if (recent[0]) result.commit = describe(recent[0]);
      return done("nothing to audit", pick.reason);
    }
    commit = pick.commit;
    result.commit = describe(commit);
    result.backlog = pick.backlog.map(describe);
  }

  // One session per commit. Three sessions once woke together and audited the
  // same commit; each overwrote the comment of the one before.
  const claimedMinutesAgo = args.force ? null : liveClaim(commit.sha);
  if (claimedMinutesAgo !== null) {
    return done(
      "nothing to audit",
      `another session started auditing ${commit.sha.slice(0, 8)} ${claimedMinutesAgo} minute(s) ago and has not published yet (${claimFile(commit.sha)}). If that session is dead, or this is that session starting over, add --force`,
    );
  }

  const snap = ensureParentSnapshot(parentRepoName(git), commit.pin, args.noFetch);
  if (snap.error) fail(2, snap.error);
  result.parent = { pin: snap.sha, pin_short: snap.sha.slice(0, 8), parent_src: snap.dir, parent_git: PARENT_GIT };

  const diff = git("diff", "-U10", `${commit.sha}^`, commit.sha, "--", "docs/");
  if (!diff.ok) fail(2, `could not diff ${commit.sha.slice(0, 8)}: ${diff.err.split("\n")[0]}`);
  const files = splitDiffByFile(`${diff.raw}`);
  const runDir = join(CACHE_ROOT, `audit-${commit.sha.slice(0, 8)}`);
  // Start empty, so findings or reviewer notes from an earlier attempt cannot pass for this one's.
  rmSync(runDir, { recursive: true, force: true });
  mkdirSync(runDir, { recursive: true });
  result.run_dir = runDir;
  result.lines_in_scope = files.reduce((n, f) => n + f.added_lines, 0);
  result.pages = files.length;
  if (!files.length) return done("nothing to audit", "the commit adds no lines under docs/");
  result.batches = batchAuditFiles(files).map((b, i) => {
    const file = join(runDir, `batch-${String(i + 1).padStart(2, "0")}.diff`);
    writeFileSync(file, b.text);
    return { n: i + 1, diff: file, pages: b.pages, lines_in_scope: b.lines_in_scope, chars: b.chars };
  });
  // Once a week two reviewers read every batch, so the audit measures how much
  // one reviewer misses instead of assuming it.
  result.reviewers_per_batch = (args.double ?? new Date().getUTCDay() === 1) ? 2 : 1;
  result.findings_file = join(runDir, "findings.json");
  result.findings_template = {
    schema: AUDIT_SCHEMA,
    audited_commit: commit.sha,
    pr: commit.pr,
    parent_pin: snap.sha,
    audited_at: result.generated_at,
    lines_in_scope: result.lines_in_scope,
    lines_checked: 0,
    reviewers_per_batch: result.reviewers_per_batch,
    findings: [],
  };
  mkdirSync(join(CACHE_ROOT, "audit-claims"), { recursive: true });
  writeFileSync(claimFile(commit.sha), JSON.stringify({ claimed_at: result.generated_at, run_dir: runDir }) + "\n");
  return done("ready");
}

function finishTarget(result, args) {
  if (result.run_dir) writeFileSync(join(result.run_dir, "target.json"), JSON.stringify(result, null, 2) + "\n");
  if (args.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } else {
    const out = [`sync:audit target — ${result.status}`];
    if (result.reason) out.push(`reason: ${result.reason}`);
    const c = result.commit;
    if (c) out.push(`commit: ${c.short} (#${c.pr ?? "?"}), ${c.age_hours}h old — ${c.subject}`);
    if (result.parent) out.push(`parent code: ${result.parent.parent_src} (files at pin ${result.parent.pin_short}), ${result.parent.parent_git} (git)`);
    if (result.batches) {
      out.push(`in scope: ${result.lines_in_scope} added lines on ${result.pages} pages, in ${result.batches.length} reviewer batch(es), ${result.reviewers_per_batch === 2 ? "TWO reviewers per batch (the weekly double audit)" : "one reviewer per batch"}:`);
      for (const b of result.batches) out.push(`  ${b.diff}  ${b.lines_in_scope} lines, ${b.chars} chars, ${b.pages.length} page(s)`);
      out.push(`write findings to: ${result.findings_file}`);
      out.push(`details: ${join(result.run_dir, "target.json")}`);
    }
    if (result.backlog?.length) out.push(`backlog: ${result.backlog.length} newer sync commit(s) also carry no audit (${result.backlog.map((b) => `${b.short} #${b.pr}`).join(", ")}); after publishing this one, run target again`);
    process.stdout.write(out.join("\n") + "\n");
  }
  process.exit(0);
}

// --- publish -----------------------------------------------------------------

function cmdPublish(args) {
  if (!args.findings) fail(1, "publish needs --findings FILE");
  /** @type {any} */
  let doc;
  try {
    doc = JSON.parse(readFileSync(args.findings, "utf8"));
  } catch (e) {
    fail(1, `could not read ${args.findings}: ${e.message}`);
  }
  if (!doc.audited_at) doc.audited_at = new Date().toISOString();
  const errors = validateAuditDoc(doc, { local: args.local });
  if (errors.length) fail(1, `the findings file is not valid:\n  - ${errors.join("\n  - ")}`);
  const { git } = docsRepo();
  if (!git("cat-file", "-e", `${doc.audited_commit}^{commit}`).ok) fail(1, `audited_commit ${doc.audited_commit.slice(0, 8)} is not a commit in this repository`);

  // A quote the next run cannot find is a finding it cannot act on.
  const notes = [];
  const quoteErrors = [];
  const pages = new Map();
  for (const f of doc.findings) {
    if (!pages.has(f.page)) {
      const r = git("show", `${doc.audited_commit}:${f.page}`);
      pages.set(f.page, r.ok ? r.raw.split("\n") : null);
    }
    const at = locateQuote(pages.get(f.page), f.quote, f.line);
    if (at === null) quoteErrors.push(`${f.id}: ${pages.get(f.page) ? "the quote is not on" : "there is no page"} ${f.page} at ${doc.audited_commit.slice(0, 8)}: "${f.quote.slice(0, 80)}"`);
    else if (at !== f.line) {
      notes.push(`${f.id}: line ${f.line} corrected to ${at}`);
      f.line = at;
    }
  }
  if (quoteErrors.length) fail(1, `quotes must be copied from the page as the audited commit has it:\n  - ${quoteErrors.join("\n  - ")}`);

  const counts = auditCounts(doc.findings);
  const localDir = join(CACHE_ROOT, "audits");
  mkdirSync(localDir, { recursive: true });
  const localFile = join(localDir, `${doc.audited_commit.slice(0, 8)}.json`);
  writeFileSync(localFile, JSON.stringify(doc, null, 2) + "\n");
  const result = { ok: true, audited_commit: doc.audited_commit, pr: doc.pr, counts, findings: doc.findings.length, local_file: localFile, published: false, comment_urls: [], notes };

  if (!args.local) {
    const slug = docsSlug(git);
    git("fetch", "--quiet", "origin", "nightly");
    const existing = auditCommentsOnPr(slug, doc.pr, ghLogin());
    if (!existing.ok) fail(2, `could not read the comments of #${doc.pr} (${existing.error}); the findings are saved in ${localFile}`);
    const mine = existing.comments.filter((c) => c.mine && c.doc.audited_commit === doc.audited_commit);
    const published = mergeAuditDocs(mine.map((c) => c.doc))[0] || null;

    if (appliedOnNightly(git).some((a) => sameCommit(a, doc.audited_commit))) {
      // The sync run has corrected the pages from the audit that was there and
      // will not read this commit's comment again.
      const late = published ? mergeAuditFindings(published, doc).added : doc.findings.length;
      result.not_published = `a sync run already applied the audit of ${doc.audited_commit.slice(0, 8)}; ${late} finding(s) here were not in it and will not reach a sync run`;
    } else {
      if (published && published.audited_at !== doc.audited_at && !args.replace) {
        // Another session audited the same commit. Keep what it found.
        const m = mergeAuditFindings(published, doc);
        doc = m.doc;
        result.merged = { kept: m.kept, added: m.added };
        result.counts = auditCounts(doc.findings);
        result.findings = doc.findings.length;
        writeFileSync(localFile, JSON.stringify(doc, null, 2) + "\n");
      }
      const bodies = renderAuditComments(doc);
      const bodyFile = join(localDir, `${doc.audited_commit.slice(0, 8)}.comment.json`);
      for (let i = 0; i < bodies.length; i++) {
        writeFileSync(bodyFile, JSON.stringify({ body: bodies[i] }));
        const old = mine[i];
        const r = old
          ? sh("gh", ["api", "-X", "PATCH", `repos/${slug}/issues/comments/${old.id}`, "--input", bodyFile, "-q", ".html_url"])
          : sh("gh", ["api", "-X", "POST", `repos/${slug}/issues/${doc.pr}/comments`, "--input", bodyFile, "-q", ".html_url"]);
        if (!r.ok) fail(2, `could not post the audit comment on #${doc.pr} (${r.err.split("\n")[0]}); the findings are saved in ${localFile}`);
        result.comment_urls.push(r.out);
      }
      // An earlier, longer audit of the same commit may have left more parts than this one has.
      for (const extra of mine.slice(bodies.length)) sh("gh", ["api", "-X", "DELETE", `repos/${slug}/issues/comments/${extra.id}`]);
      rmSync(bodyFile, { force: true });
      result.published = true;
    }
    rmSync(claimFile(doc.audited_commit), { force: true });
  }

  if (args.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } else {
    const c = result.counts;
    const out = [`sync:audit publish — ${result.published ? "published" : result.not_published ? "NOT PUBLISHED" : "saved locally (not published)"}`];
    if (result.not_published) out.push(`reason: ${result.not_published}`);
    if (result.merged) out.push(`joined to the audit already on #${doc.pr}: its ${result.merged.kept} finding(s) kept, ${result.merged.added} added`);
    out.push(`audit of ${doc.audited_commit.slice(0, 8)} (#${doc.pr}): ${doc.lines_checked}/${doc.lines_in_scope} lines, ${c.WRONG} WRONG, ${c.OVERSTATED} OVERSTATED, ${c.UNPROVEN} UNPROVEN`);
    for (const u of result.comment_urls) out.push(`comment: ${u}`);
    for (const n of notes) out.push(`note: ${n}`);
    out.push(`local copy: ${localFile}`);
    process.stdout.write(out.join("\n") + "\n");
  }
  process.exit(0);
}

// --- pending -----------------------------------------------------------------

function cmdPending(args) {
  const { root, git } = docsRepo();
  let applied = [];
  try {
    const state = JSON.parse(readFileSync(join(root, ".sync-state.json"), "utf8"));
    if (Array.isArray(state.audits_applied)) applied = state.audits_applied.filter((s) => typeof s === "string");
  } catch {
    // no state file: nothing has been applied
  }
  const result = { available: true, source: null, warnings: [], audits_applied: applied, audits: [], findings: 0, unaudited: [] };
  const docs = [];
  if (args.auditFiles.length) {
    result.source = "files";
    for (const f of args.auditFiles) {
      try {
        const doc = JSON.parse(readFileSync(f, "utf8"));
        const errors = validateAuditDoc(doc);
        if (errors.length) result.warnings.push(`${f} is not a valid audit file: ${errors[0]}`);
        else docs.push(doc);
      } catch (e) {
        result.warnings.push(`could not read ${f}: ${e.message}`);
      }
    }
  } else {
    result.source = "github";
    if (!args.noFetch) git("fetch", "--quiet", "origin", "nightly");
    const slug = docsSlug(git);
    const login = ghLogin();
    const syncCommits = [];
    const audited = new Set();
    for (const c of pinnedCommits(git, COMMITS_TO_SCAN, { syncOnly: false })) {
      if (!c.pr || applied.some((a) => a.startsWith(c.sha) || c.sha.startsWith(a))) continue;
      const r = auditCommentsOnPr(slug, c.pr, login);
      if (!r.ok) {
        // Never block a sync run on this: the findings stay on the PR for the next one.
        result.available = false;
        result.warnings.push(`could not read audit findings on #${c.pr}: ${r.error}`);
        continue;
      }
      if (parseSyncCommitSubject(c.subject)) syncCommits.push(c);
      for (const { doc } of r.comments) {
        if (doc.audited_commit !== c.sha) continue;
        docs.push(doc);
        audited.add(c.sha);
      }
    }
    // A sync commit the audit should have reached by now and did not: the audit
    // did not run (a usage limit once stopped it for three days, unnoticed).
    result.unaudited = unauditedCommits(syncCommits, audited, { dueHours: AUDIT_DUE_HOURS });
  }
  result.audits = pendingAudits(docs, applied);
  result.findings = result.audits.reduce((n, a) => n + a.findings.length, 0);
  result.next_audits_applied = nextAuditsApplied(applied, result.audits.map((a) => a.audited_commit));

  if (args.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } else {
    const out = [`sync:audit pending — ${result.findings} finding(s) in ${result.audits.length} audit(s) (${result.source})`];
    for (const a of result.audits) {
      const c = auditCounts(a.findings);
      out.push(`  audit of ${a.audited_commit.slice(0, 8)} (#${a.pr}): ${c.WRONG} WRONG, ${c.OVERSTATED} OVERSTATED, ${c.UNPROVEN} UNPROVEN`);
    }
    for (const u of result.unaudited) out.push(`  NOT AUDITED: ${u.short} (#${u.pr}), ${Math.round(u.age_hours)}h old`);
    for (const w of result.warnings) out.push(`warning: ${w}`);
    process.stdout.write(out.join("\n") + "\n");
  }
  process.exit(0);
}

// --- coverage ----------------------------------------------------------------

function cmdCoverage(args) {
  const { git } = docsRepo();
  if (!args.noFetch) git("fetch", "--quiet", "origin", "main", "nightly");
  const range = args.range || "origin/main..origin/nightly";
  const applied = appliedOnNightly(git);
  const slug = docsSlug(git);
  const login = ghLogin();
  const result = { range, commits: [], unaudited: 0, pending_findings: 0, warnings: [] };
  for (const c of pinnedCommits(git, 500, { syncOnly: true, range }).reverse()) {
    const row = { sha: c.sha, short: c.sha.slice(0, 8), date: c.date, pr: c.pr, parent_pin: c.pin, subject: c.subject, audited: false, applied: applied.some((a) => sameCommit(a, c.sha)) };
    const r = c.pr ? auditCommentsOnPr(slug, c.pr, login) : { ok: true, comments: [] };
    if (!r.ok) {
      result.warnings.push(`could not read the comments of #${c.pr}: ${r.error}`);
      row.audited = null;
    } else {
      const doc = mergeAuditDocs(r.comments.map((x) => x.doc).filter((d) => d.audited_commit === c.sha))[0];
      if (doc) {
        row.audited = true;
        row.audited_at = doc.audited_at;
        row.lines = doc.lines_in_scope;
        row.counts = auditCounts(doc.findings);
        row.findings = doc.findings.length;
        row.in_new_text = doc.findings.filter((f) => !f.carried_over).length;
        row.pending = doc.findings.length > 0 && !row.applied;
        if (row.pending) result.pending_findings += doc.findings.length;
      }
    }
    if (row.audited === false) result.unaudited++;
    result.commits.push(row);
  }
  if (args.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } else {
    const out = [`sync:audit coverage — ${result.commits.length} sync commit(s) in ${range}: ${result.unaudited} not audited, ${result.pending_findings} finding(s) not applied yet`];
    for (const r of result.commits) {
      const state = r.audited === null ? "audit unknown" : !r.audited ? "NOT AUDITED" : `${r.findings} finding(s) on ${r.lines} lines, ${r.in_new_text} in text the commit wrote${r.pending ? ", NOT APPLIED" : r.findings ? ", applied" : ""}`;
      out.push(`  ${r.short} #${r.pr ?? "?"} ${r.date.slice(0, 10)} (pin ${r.parent_pin.slice(0, 8)}): ${state}`);
    }
    for (const w of result.warnings) out.push(`warning: ${w}`);
    process.stdout.write(out.join("\n") + "\n");
  }
  process.exit(0);
}

// --- main --------------------------------------------------------------------

const args = parseArgs(process.argv.slice(2));
if (args.help || !args.cmd) {
  process.stdout.write(
    "usage: audit.mjs target [--commit SHA [--local]] [--max-age-hours N] [--force] [--double|--single] [--no-fetch] [--json]\n" +
      "       audit.mjs publish --findings FILE [--local] [--replace] [--json]\n" +
      "       audit.mjs pending [--audit-file FILE]... [--no-fetch] [--json]\n" +
      "       audit.mjs coverage [--range A..B] [--no-fetch] [--json]\n",
  );
  process.exit(args.help ? 0 : 1);
}
if (args.cmd === "target") cmdTarget(args);
else if (args.cmd === "publish") cmdPublish(args);
else if (args.cmd === "pending") cmdPending(args);
else if (args.cmd === "coverage") cmdCoverage(args);
else fail(1, `unknown command: ${args.cmd}`);
