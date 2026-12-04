# Writing and reviewing

Authors and the identifier checker get names right. What goes wrong is everything a name cannot carry: a rule stated for "every" case that the code applies to one, a button label remembered instead of read, a condition that sounded plausible. In 33 scheduled runs, a second look found such defects every single time it was asked for, usually more than ten. So the second look is built in.

It was not enough as first built. Reviewers were handed a diff and asked for the lines that were wrong, and they fixed what they found in place. The next-day audit still found about six defects in every hundred lines that had passed two to four such rounds. Of twenty it found in text those runs wrote, twelve were in the author's draft and had been read by every round without a report; five were written by a reviewer while fixing something else, and read once or not at all; three were in corrections for earlier audit findings. Three audits of one commit found 5, 9 and 6 of the same 11 defects. One reader's silence about a sentence says little.

So the loop below counts **statements**, not lines, and silence is not a verdict:

- Every sentence, table row and code sample on an added or rewritten line is a statement with an id made from its wording.
- A reviewer answers for each one, OK included, with the line of code it read.
- Reviewers do not edit. The run applies the smallest change that makes a sentence true.
- A statement ships when **two different reviewers have said OK to the wording it has now**. Change a word and it starts again.
- `sync:gates` refuses a commit that carries a statement without its two OKs.

"The pin" below means the parent commit this run is written from: the quarantine pin in nightly mode, the release tag in release mode. `<base>` is the docs commit the change is measured against: `nightly`, `origin/main` for a release, or the commit you started from with `--rehearse`. `<run_dir>` is `run_dir` in `prepare.json`.

## Author brief

Give each author agent its surfaces (with commit SHAs), the pages it owns, the labels this window renamed (`nightly.md` step 2, "Renamed labels"), a neighbouring page as a model for structure if it is to create a page, and this text with `<parent_src>`, `<parent_git>`, `<pin>`, `<base>`, `<run_dir>` and `<name>` (a short name you give this author, such as `a1`) filled in and nothing else changed:

> Update the docs pages you own so they describe the changes in your surfaces. You are writing for end users, operators and developers alike.
>
> **Source.** Read parent code only under `<parent_src>` and through `git -C <parent_git> … <pin>`. That is the code at one fixed commit. Do not read any other copy, branch or web page of the parent: anything newer is not released to these readers yet. The shell is zsh: quote glob arguments (`grep -rn --include='*.ts' …`).
>
> **Claims.** Before you write a sentence about behaviour, open the code that implements it and read the condition, not just the name.
> - Scope words are claims. Write "always", "every", "any", "only", "never", "automatically" or "by default" only when you have read the code path and it has no branch that says otherwise. When in doubt, say when it happens, not that it always does.
> - A condition is a claim too. "When X, Paperclip does Y" says that X is what triggers Y and that nothing else is needed. Read from the trigger to the effect and name every condition on the way, or say less.
> - Say what the reader needs and no more. On a reference page that is the contract: the route, its fields, who may call it, what comes back, the error codes. Do not narrate how the server decides something inside unless the reader has to act on it; every extra clause about internals is one more thing that has to be exactly right.
> - Copy identifiers verbatim: route paths, field names and whether they are required, flag names, env vars, permission keys, error codes and error text.
> - Name a screen, menu item or button by the label the code at the pin renders, also when you only mention it in passing ("open **Plugins**"). If you were given a list of renamed labels, no sentence you write or rewrite uses an old one.
> - Copy UI text from the component that renders it (the string the user sees), not from a variable name, a manifest label, a test, or the commit message. Connector setup screens rewrite the labels a manifest declares; read the setup flow component. Check that the component is on a screen: a string in a component that no route or parent component renders is not something a reader sees.
> - A claim that something cannot happen needs the code that prevents it. "I found nothing that allows it" is not that code; leave the claim out.
> - What another product does (what Slack returns, when GitHub sends an event) is only a claim you can make if Paperclip's code encodes it. A cause you inferred from an error name is not in the code; leave it out.
> - Never take a claim from the parent's own docs (`doc/**`, any `*.md`), README, code comments that describe intent, or release notes, and never reuse their wording. They say what someone meant; the code says what happens.
> - When you describe something the user sees (a notice, an error, a status), trace it to the component that renders it. A message the server returns is often replaced by generic copy before it reaches the screen.
> - If you cannot find the code for something you were about to say, leave it out and list it under `untraced` in your reply.
> - If you notice an existing statement on one of your pages that the code at the pin contradicts, correct it even though it is not part of your surfaces, and list it under `also_fixed` in your reply. Do not go looking for these.
> - When you change one sentence in a paragraph, the whole line counts as rewritten and every sentence on it will be checked against the code. Read the rest of the line against the code while you are there, and correct what does not hold (`also_fixed`).
>
> **Voice.** Friendly tutorial. Lead with what the reader wants to do, then how. Second person, present tense, short paragraphs. Keep the page's structure unless the change needs a new section; keep cross-references working.
>
> **Pages.** Edit your pages in place. Do not touch pages you do not own, and do not edit `site/content.json`. If a page you do not own describes the same thing and now needs the same change, do not edit it: list it under `other_pages` with what has to change. For a new page, mirror the neighbour you were given, and give it hand-written frontmatter: `seo_title` (names the page's subject; unique across the docs; at most 43 characters; no `|`) and `seo_description` (what the reader will be able to do; unique; 110–158 characters; ends on a complete sentence). Each is a single line that does not start with a quote mark. In release mode add `paperclip_version: <tag>` to pages you touch; in nightly mode do not.
>
> **Prove it before you reply.** When your pages are written, run, from the docs repository:
>
> `node scripts/sync/review.mjs statements --base <base> --parent-src <parent_src> --out <run_dir>/claims-<name>.json -- <your pages>`
>
> It prints every statement your change puts on a page, numbered, including older sentences on lines you rewrote. Go through the list. For each statement give the parent file and line that makes it true (`"code": "server/src/x.ts:120-131"`). A statement tagged `[scope]` or `[count]` makes a claim about every case or a number: re-read the branch and count again. A note that a label was "not found word for word" means the text you quoted is not in the parent's source as written: find the string the screen shows. If you cannot give a line for a statement, take it off the page (or narrow it until you can) and run the command again; the list you reply with must be the last one you ran. A sentence no code can decide (a link to another page, a sentence that only introduces a list) gets `"code": "n/a"` and a `note` saying why.
>
> **Reply.** Write this JSON to `<run_dir>/claims-<name>.reply.json`, the only file outside your pages you may write, and end with three lines at most: the pages you changed, how many statements you proved, and what you left out. Do not paste the JSON into your last message.
> `{ "pages": ["…"], "claims": [{ "n": 1, "code": "<parent path>:<line>" }, { "n": 2, "code": "n/a", "note": "…" }], "nav_addition": { "section_title": "…", "entry": { "title": "…", "file": "../docs/….md" } } | null, "untraced": ["…"], "other_pages": [{ "page": "…", "change": "…" }], "also_fixed": [{ "page": "…", "was": "…", "now": "…", "code": "<parent path>:<line>" }], "visible_ui_changes": ["…"] }`.

**What you do with the replies.**

Read each reply from the file the author wrote (`<run_dir>/claims-<name>.reply.json`). Replies are written to files, here and in review, so that a run with thirty agents does not fill its own context with their JSON.

- `claims`: run `node scripts/sync/review.mjs claims --statements <run_dir>/claims-<name>.json --reply <run_dir>/claims-<name>.reply.json --parent-src <parent_src>`. `INCOMPLETE` lists statements with no line of code, a line in a file that does not exist at the pin, or text written after the author made its list. Read those statements against the code yourself now: correct or cut what does not hold. It is not a reason to stop: the reviewers read every statement in any case. Put the count in the summary.
- `nav_addition`: merge them all into `site/content.json` in one edit.
- `other_pages`: pages outside an author's list that need the same change. Run **one** more author pass before review, with the same brief, that owns every page named this way (several authors if they are many; still no page with two owners). Whatever that pass lists under `other_pages` in turn is logged in `PENDING.md` → "Follow-ups", not chased further in this run. Without this pass a feature ships documented on half its pages.
- `untraced`: something the author wanted to say and could not find code for. Do not write it yourself. If it is something a reader would look for on that page, log it in `PENDING.md` → "Open questions" with the surface it came from; otherwise drop it.
- `also_fixed`: these lines are in the diff, so the reviewers check them like any other. List them in `PENDING.md` → "Applied this run" under **Corrections outside the window**, together with fixes that came from carried questions and fixes to older text that review found.
- `visible_ui_changes`: these feed the `## Visibly changed` bullet in `SCREENSHOTS_PENDING.md`.

## Review loop

Review happens on the working tree, before the commit that gets pushed. `scripts/sync/review.mjs` keeps the books in `<run_dir>/review/`; you start the reviewers, check what they report against the code, and change the pages.

**Who reviews.** Fresh general-purpose agents that did not write the lines, started with your agent tool in the foreground, all of a round's reviewers in one message so they run side by side. A reviewer gets its two files and the brief below — never the author's report or claims, the triage notes or another reviewer's verdicts. An unanchored reader is the point.

**One round.**

1. Plan it. This lists every statement in the change and writes one diff and one numbered statement list per reviewer (at most 60 statements, 12,000 characters or 8 pages each; a page is never split; pages are grouped differently every round):

   ```sh
   node scripts/sync/review.mjs plan --run-dir <run_dir> --base <base> --round <N> --parent-src <parent_src> --pin <pin>
   ```

2. Start one reviewer per batch with the brief below, the batch's two files, its statement count, and the file its reply goes to: `<run_dir>/review/r<N>-b<KK>.reply.json`, next to the batch's other files.
3. Record each reply from that file:

   ```sh
   node scripts/sync/review.mjs record --run-dir <run_dir> --round <N> --batch <K> --reply <run_dir>/review/r<N>-b<KK>.reply.json
   ```

   It refuses a verdict with no line of code, a line in a file that is not in the parent at the pin, or a citation of the parent's own docs, and it lists the statements the reviewer left unanswered. When it says statements have no usable verdict, run the same `plan` command again: it writes a batch with just those, for another fresh reviewer.
4. Act on every finding (below).
5. `node scripts/sync/review.mjs status --run-dir <run_dir> --base <base>` says what is still open. Exit code 0 means every statement has its two OKs: the loop is over. Otherwise plan the next round.

**What each round reads.**

| Round | Reads | A finding may be fixed by |
|---|---|---|
| 1 | every statement, once | the smallest change that makes it true (below) |
| 2 | every statement a second time; a sentence changed after round 1 twice, by two reviewers | the same |
| 3 | every sentence changed after round 2, twice | copying the correction from the code, or cutting |
| 4 | every sentence changed after round 3, twice | cutting |

`plan` works this out from the ledger; you only give it the round number. There is no stop rule to judge and no round to skip: a one-page change is one reviewer in round 1 and one in round 2, and takes minutes. **Four rounds is the cap.** Whatever is still open after round 4 is cut, and the run goes on.

**What you do with a finding.** `record` prints each one with the statement's id, what the reviewer says the code does, and the line it cites. For every finding, open that code and read the condition yourself before you touch the page: a mistaken finding costs a correct sentence.

- **The code supports the sentence as written.** Set the finding aside, with the line that shows it:

  ```sh
  node scripts/sync/review.mjs settle --run-dir <run_dir> --id <id> --code <parent path>:<line> --why "<what the code does>"
  ```

  Your reading then counts as one of the two OKs. You can do this for a finding one reviewer made. When two reviewers reported the same sentence, it is not settled by argument: change the page.
- **The finding holds (WRONG, OVERSTATED).** Make the smallest change that makes the sentence true, trying these in order:
  1. **Copy**: put the name, label, number or condition the code has in place of the one the page has.
  2. **Drop**: delete the words the code does not support (the scope word, the extra clause, the second item in a list) and keep the rest as it was.
  3. **Cut**: remove the sentence, table row or list item.
  4. **Rewrite** (rounds 1 and 2 only): when the page would mislead without the sentence and neither copying nor dropping makes it true, write it again from the code, as narrowly as the code allows. A rewrite is a new claim. It will be read by two reviewers in the next round, and it must not say more than the sentence it replaces.

  Never add a sentence to fix one. "Also, a connection with a single sign-in shows the message and is paused" was added during a fix, read once, and was wrong.
- **UNPROVEN.** Cut it, unless you find the code yourself; then it is the first case.
- **LEAK.** Remove what the code at the pin does not have.
- **COPIED.** In rounds 1 and 2, reword it from the code. Later, or when what it shares with the parent's docs is facts (a number, a name, a limit), settle it.
- **A finding on older text** (the statement list marks it) is handled the same way: the line was rewritten, so the sentence ships under this run's name. List the correction under **Corrections outside the window**.
- **From round 3 on, nothing is rewritten.** Copy the correction straight from the cited code and confirm it there, or cut. After round 4, cut.
- A reviewer's `now` is a suggestion, and it was written from one reading of the code. Use it only when it is a copy or a drop; do not paste a reviewer's rewrite.

Each change gives the sentence a new id, so `plan` hands it to two fresh reviewers in the next round. That is the whole mechanism: there is no separate closing check, and nothing reaches the commit on one reader's word.

**Cutting.** Cut whole units: the sentence, the row, the list item, and the paragraph if it no longer reads without it. Do not write new text around a cut in round 3 or later; in rounds 1 and 2 a joining phrase is allowed and is read like any other change. Log every cut in `PENDING.md` → "Cut in review" with the parent file you traced it to. Do not hedge a sentence into "in most cases" and ship it, and do not hold the run for it. When a cut removes something a reader will look for (a whole surface, a step of a how-to), log it under "Follow-ups" as `rewrite: <page>: <what is missing>` with today's date, so the next run writes it fresh from the code instead of patching it a fifth time. A page that still had findings in round 3 is the usual case: say so in the summary.

**Other things between rounds.**

- `outside_scope` notes from reviewers are defects on lines this run did not touch. Do not fix them now: log each in `PENDING.md` → "Follow-ups" with today's date. In release mode a removal goes in its own `quarantine:` commit, not folded into a `fix:` commit (see `release.md`).
- If you notice a defect yourself on a sentence the reviewers passed, fix it from the code. It is a changed sentence like any other and gets its two readers.
- A reviewer that does not reply, or replies with nothing usable: plan the round again and give its batch to another one. Do not count it.

**After the loop.** Any sentence you change later (a gate failure, a merge fix) is a new statement with no OKs, and the `review` gate in `sync:gates` fails on it. Plan one more round for it (`--round 5`, then 6); its two reviewers' findings are cut, not fixed.

**Record.** `node scripts/sync/review.mjs status --run-dir <run_dir> --base <base> --md` prints the table for the PR body and the summary: per round, reviewers, verdicts and counts of WRONG, OVERSTATED, UNPROVEN, LEAK and COPIED, then how many statements were confirmed by two reviewers, how many findings changed the page, how many you settled, and how many OKs were given without code (`n/a`). Paste it as it is, including the comment line under it. Report the numbers as they were; a round that found twenty defects is the loop working.

## Reviewer brief

Give each reviewer its batch's diff and statement list (the two paths `plan` printed), the number of statements, and this text with `<parent_src>`, `<parent_git>`, `<pin>`, `<diff>`, `<statements>`, `<N>` and `<reply>` (the file its reply goes to) filled in and nothing else changed:

> You are checking a documentation change against the code it describes. You did not write it, and you have not been told what the author intended. Your job is to give a verdict on every statement in your list, from the code.
>
> **Inputs.** `<statements>` lists `<N>` numbered statements: every sentence, table row and code sample on an added or rewritten line. `<diff>` shows where each one sits on its page. Read nothing else about the docs.
>
> **Source.** The code is under `<parent_src>`, with history at `git -C <parent_git> … <pin>`. Use nothing newer and no other copy of the parent, and do not use the network.
>
> **Only code is evidence.** The parent's own docs (`doc/**`, any `*.md`), README, release notes and comments that describe intent are not: they are what this page must not be copied from, and they are sometimes wrong. Do not cite them. You do not need to read them; if you happen to see that a sentence on the page follows one of them closely, that is COPIED (below).
>
> **Shell.** It is zsh: quote glob arguments (`grep -rn --include='*.ts' …`), and there is no `timeout` command.
>
> **Method.** Take the statements in order, skipping none. A line that was rewritten is in scope as a whole, including the sentences on it that did not change; the list marks those `[older text]` and they are checked like the rest. For each statement: find the code that implements what it says, and read it. Confirming that a name exists is not checking the sentence. Trace the behaviour: which condition triggers it, who is allowed, what the default is, what the screen actually shows. Then look for the case where the sentence would be false: the other branch, the other caller, the other kind of object.
>
> Give each statement one verdict:
> - **OK** — the code does what the statement says, as broadly as it says it.
> - **WRONG** — the code contradicts it: wrong name, wrong label, wrong default, wrong permission, a step that would fail.
> - **OVERSTATED** — true in a narrower case than it claims: a condition is missing, a list or a count is too wide, an effect is attached to the wrong trigger.
> - **UNPROVEN** — you searched and found no code either way. Say where you looked.
> - **LEAK** — it describes something the code at the pin does not have yet.
> - **COPIED** — the code supports it, but the sentence follows the parent's own docs or an intent comment closely. Sharing a fact with them (a number, a name, a limit the code also states) is not copying; sharing their phrasing is.
>
> Rules that decide the hard ones:
> - A statement tagged `[scope]` says something about every case, or that something never happens; one tagged `[count]` states a number. OK needs the branch you checked for an exception, or the list you counted: say which in `note`.
> - A label, button, menu path or message is OK only if the string is in a component that is rendered: find where the component is imported and mounted. A string in a component that nothing renders, in a test, or in a manifest that the setup screen rewrites is not what the reader sees. The list notes strings that are not in the parent's source word for word.
> - That holds for a screen named in passing too. "You'll find it on the **Connectors** page" is WRONG when the sidebar and the page title at the pin say something else, however many other pages still use the old name: open the navigation component and read the label.
> - What another product does (what Slack returns, when GitHub sends something) is UNPROVEN unless Paperclip's code encodes it.
> - A statement that something cannot happen is OK only when you have found the code that prevents it.
> - A code sample is OK when it would run as written against the code at the pin: the command, its flags, the route, the fields.
> - A statement no code can decide (a link to another page, a sentence that only introduces a list) is OK with `"code": "n/a"` and a `note` saying why. Use it for nothing else.
>
> Where these changes most often go wrong: scope words; conditions left out; UI labels, button names and menu paths; error codes and error text; permission and role tables; defaults and limits; whether a field is required and what type it is; claims that something cannot happen; and the steps of a how-to done in order.
>
> **Do not edit any file** except the one your reply goes to. Do not start other agents. For a statement that is not OK, say what the code does instead (`problem`: facts, one or two sentences) and the smallest change that would make it true (`fix`: `copy` when a name, label, number or condition from the code replaces the one on the page; `drop` when deleting words makes it true; `cut` when the sentence should go; `rewrite` only when none of those works). With `copy` or `drop`, give the sentence as it would then read in `now`. A defect you notice on a line that is not in your list goes under `outside_scope`.
>
> **Reply.** Write this JSON to `<reply>`, then end with one line giving the number of statements per verdict and one line for each statement that is not OK (its number, its page, the problem in a few words). Do not paste the JSON into your last message.
> `{ "verdicts": [{ "n": 1, "v": "OK", "code": "<parent path>:<line or line range>" }, { "n": 2, "v": "OK", "code": "<path>:<line>", "note": "<the branch checked>" }, { "n": 3, "v": "OVERSTATED", "code": "<path>:<line>", "problem": "…", "fix": "copy|drop|cut|rewrite", "now": "… or omitted" }, { "n": 4, "v": "UNPROVEN", "note": "<where you looked>" }], "outside_scope": [{ "page": "…", "line": N, "note": "…", "code": "<parent path>:<line>" }] }`
> There must be one entry for every number from 1 to `<N>`. `code` is the line that decided your verdict, in a file under `<parent_src>`, given as a path relative to it. A verdict without one is not counted. If you ran out of room, stop at a statement boundary and say which number you reached; the rest goes to another reviewer.

## SEO metadata

Every page in `docs/` carries two hand-written frontmatter fields:

```yaml
---
paperclip_version: v2026.824.0
seo_title: Task Work Modes: Standard and Ask
seo_description: Standard mode wants work done; Ask mode wants a question answered. See how each changes the machinery an agent spins up when it picks up a task.
---
```

The build used to derive them from the sidebar label and a clipped first paragraph, which produced seven pages titled "Overview" and 109 descriptions cut off mid-word. `npm run docs:test:seo-metadata` (part of `sync:gates`) now fails the build before that fallback can be used.

| Field | Rule |
|---|---|
| `seo_title` | Required. Unique across all pages. At most 43 characters, because the build appends `" \| Paperclip Docs"` and the total must stay within 60. Must not contain `\|`. |
| `seo_description` | Required. Unique across all pages. 110–158 characters. Must end on a complete sentence: the check rejects anything not ending in `.`, `!`, `?` or `)`. |
| Both | Single line. Must not start with `"` or `'`, because the frontmatter parser strips wrapping quotes. Colons, dashes and commas inside the value are fine. |

- **Title:** name the page's subject, not its place in the nav. Prefer the H1 when it is already specific. When a guide and its API reference share a subject, qualify the reference one (`Issues API`).
- **Description:** write for the click. Lead with what the reader will be able to do and name the concrete things the page covers. Do not repeat the title, stuff keywords, or promise what the page does not deliver. A new or changed `seo_description` is a statement like any other and is reviewed.
- Never generate either mechanically from the first paragraph.
- A new page needs both. A page whose subject you materially rewrote needs its description updated. A page you only patched keeps what it has.
