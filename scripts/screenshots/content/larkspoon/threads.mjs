/**
 * threads.mjs — task conversations (content plan §9–§11 heroes, plus short threads elsewhere) and the
 * transcripts of the hero runs and the three live runs (content plan §12).
 * Comment: { at, by (agent/human key), body, attach?, stage? }. Bodies use words() for weekday names.
 */
import { words } from "./time.mjs";

const c = (at, by, body, extra = {}) => ({ at, by, body, ...extra });

export const threads = {
  "LAR-32": [
    c("D-2 11:34", "otto", "Taking this from Hal. Ada, it's yours and it's top priority until it's fixed. Rosa, can you get a reliable repro?"),
    c("D-2 12:10", "rosa", "Repro, 9 out of 10 tries:\n1. Two phones on the same Family list.\n2. Put phone B in airplane mode. Both add \"oat milk\" within 2 s.\n3. Turn airplane mode off.\n\nBoth copies stay. Server log shows two inserts, different client IDs, same normalized name. Sentry had a matching spike; I closed that one (LAR-33) as a duplicate of this.", { attach: "two-oat-milks.png" }),
    c("D-2 14:02", "ada", "Root cause: the merge step dedupes by client item ID. Offline adds get a fresh ID, so they never collide.\n\nPlan:\n1. Unique index on (list_id, normalized_name) for unchecked items.\n2. Offline inserts become upserts.\n3. Backfill to merge the duplicates that already exist.\n\nFix first, backfill after Rosa's regression pass."),
    c("D-2 14:09", "sam", "If two people both add \"eggs\", they mean one carton, not two. Please don't sum quantities."),
    c("D-2 14:31", "ada", "Agreed. New rule: same name, no quantities → keep one. Both have quantities → keep the larger and add a note \"merged from 2 entries\". Nothing gets doubled."),
    c("D-1 09:41", "ada", "Index and upsert are in. One test fails: queued offline edits replay after the merge and bring the duplicate back. Fixing the replay next."),
    c("D-1 16:48", "ada", "Replay fixed, all 213 list tests pass. Draft PR is up: https://github.com/larkspoon/app/pull/418\n\nThe preview is running from this task's workspace. Left to do: the backfill script and a load test on the 500-household fixture."),
    c("D0 08:50", "nora", words("How confident are you about {D+1}? Wren needs a yes or no by 18:00.")),
    c("D0 08:53", "ada", "Running the backfill dry run now. If it finds under 2,000 merges and the load test stays under 300 ms p95, it's a yes. I'll post numbers within the hour."),
  ],
  "LAR-25": [
    c("D-6 10:40", "lena", "Three headline options below. I'll write the rest around the one you pick."),
    c("D-5 15:20", "lena", "First draft is up, preview linked above. Order follows Sol's beta research (LAR-20): sharing first, price second, invites third."),
    c("D-5 15:31", "pip", "Swapped the hero for the kitchen-table illustration from LAR-12. Exported at 2x.", { attach: "family-hero@2x.png" }),
    c("D-2 10:05", "sam", "Two things. The price can't say $11.99 until LAR-24 is decided. And the FAQ says \"up to 8 people\"; the spec says 6.", { stage: "changes_requested" }),
    c("D-2 13:40", "lena", "Fixed both. The price now comes from plan config, so it updates when LAR-24 is decided. FAQ says 6."),
    c("D-1 09:12", "sam", "Reads well and the art is great. Over to Nora.", { stage: "approved" }),
  ],
  "LAR-24": [
    c("D-7 11:02", "iris", "Pulling three inputs: Sol's beta survey (LAR-20), competitor prices (LAR-27) and cost per active household from last month's close (LAR-9). Back tomorrow."),
    c("D-6 16:30", "iris", "Memo is up. Short version: $11.99 is the best trade-off. Details and the math are in the memo."),
    c("D-6 16:45", "sol", "One caveat on the survey. All 140 replies are from people who already pay for Solo. It says nothing about new households, so read willingness-to-pay as an upper bound."),
    c("D-5 09:10", "ines", "Checked cost per household against the close: $1.40 is right. Please add refunds. We refund about 2.1% of upgrades."),
    c("D-5 10:02", "iris", "Added refunds. $9.99 now lands at 69.2% margin, under the floor. Ranking doesn't change."),
    c("D-1 17:10", "iris", "Ready for a decision. Billing and the landing page both read the price from config, so whatever you pick goes live in both."),
  ],
  "LAR-31": [
    c("D-2 09:14", "hal", "Opening this to collect the duplicate-items tickets. 11 so far, all Family beta households. Each one has a reply with the workaround: delete the extra copy."),
    c("D-2 11:22", "hal", "Escalated as LAR-32 with the repro steps customers gave us."),
    c("D-1 12:05", "theo", "Can you post the count twice a day until the fix ships? I want to see if it's still growing."),
    c("D0 09:35", "hal", words("09:30 count: 14 open, up from 11 on {D-2}. No new households since yesterday evening.")),
  ],
  "LAR-22": [
    c("D-6 15:10", "ada", "Family product is in Stripe test mode. The upgrade sheet reads the price from plan config."),
    c("D0 09:18", "ada", "PR #415 is ready for review. Otto, over to you."),
  ],
  "LAR-28": [
    c("D-5 16:02", "rosa", "iOS invite tests pass (6 of 6). Android seat-limit test is flaky on the emulator; retrying with a longer timeout."),
    c("D-1 14:20", "ines", "I rotated CURSOR_API_KEY this afternoon as part of the quarterly key rotation."),
  ],
  "LAR-29": [
    c("D-3 16:40", "kai", "3.4 (212) uploaded and submitted for App Store review. Family Plans is behind the remote flag."),
    c("D0 07:49", "kai", "Still In Review. Checking again in 2 hours."),
  ],
  "LAR-33": [c("D-2 12:12", "rosa", "Duplicate of LAR-32: same constraint, same households. Closing.")],
  "LAR-36": [c("D-1 10:22", "wren", words("Launch plan is in the document. Go/no-go is Nora's, {D0} 18:00. Three steps only a human can do are in the checklist below."))],
  "LAR-34": [c("D-1 11:40", "lena", "Week 3 draft is ready: miso salmon traybake, a batch-cooking tip, and a Family Plans teaser. Sam is reviewing.")],
  "LAR-26": [c("D-2 16:10", "felix", "Six variants below. Pick the ones to keep for launch week."), c("D-1 11:38", "felix", "Keeping 1, 2, 4 and 5 as you chose. Exported and ready for the ad account.")],
  "LAR-38": [c("D0 08:41", "hal", "Two families (the Achterbergs and the Okonkwos) asked for this month back. $6.99 each, via Stripe.")],
  "LAR-15": [c("D-12 10:18", "wren", "Lena is approved and hired. First task: the Family landing page.")],
};

/** Hero run transcripts (native, Claude). Each step: [kind, ...] — see lib/beats.mjs heroSteps(). */
export const heroRuns = {
  "lar32-0": { think: "Find where the merge decides two items are the same.", say: "Reading the list merge step.", cmd: "rg -n \"clientItemId\" server/src/lists/merge.ts", out: "server/src/lists/merge.ts:41: const key = item.clientItemId;\nserver/src/lists/merge.ts:58: seen.set(key, item);",
    final: "Root cause: merge keys on clientItemId, and offline adds get a fresh one." },
  "lar32-a": { think: "Index first, then make offline inserts upsert.", say: "Adding the unique index and the upsert.", steps: [
    ["read", "server/src/lists/merge.ts", "  41\tconst key = item.clientItemId;\n  58\tawait db.insert(listItems).values(item);"],
    ["edit", "server/db/migrations/0147_list_items_dedupe.sql", 14, 0, "@@ -0,0 +1,14 @@\n+-- Keep one unchecked item per name on a list.\n+CREATE UNIQUE INDEX CONCURRENTLY list_items_dedupe_idx\n+  ON list_items (list_id, normalized_name)\n+  WHERE checked_at IS NULL;\n+\n+ALTER TABLE list_items\n+  ADD COLUMN merged_from integer NOT NULL DEFAULT 1;\n+\n+COMMENT ON INDEX list_items_dedupe_idx IS\n+  'LAR-32: two people adding the same item offline must not create two rows';\n+\n+-- Down\n+-- DROP INDEX list_items_dedupe_idx;\n+-- ALTER TABLE list_items DROP COLUMN merged_from;\n"],
    ["edit", "server/src/lists/merge.ts", 7, 2, "@@ -55,8 +55,13 @@ export async function mergeItems(listId: string, items: Item[]) {\n   for (const item of items) {\n-    const key = item.clientItemId;\n-    await db.insert(listItems).values(item);\n+    await db.insert(listItems).values(item)\n+      .onConflictDoUpdate({\n+        target: [listItems.listId, listItems.normalizedName],\n+        where: isNull(listItems.checkedAt),\n+        set: { quantity: larger(listItems.quantity, item.quantity), mergedFrom: sql`merged_from + 1` },\n+      });\n   }\n"],
    ["bash", "pnpm test lists", " FAIL  lists/offline-replay.test.ts > replays queued offline edit after merge\n Tests  212 passed | 1 failed (213)", 1],
  ], final: "Index and upsert are in. One test fails: queued offline edits replay after the merge and bring the duplicate back." },
  "lar32-b": { think: "Replay must look up the server ID before re-inserting.", say: "Fixing the offline replay.", steps: [
    ["edit", "app/src/sync/offlineQueue.ts", 6, 1, "@@ -88,7 +88,12 @@ async function replay(op: QueuedOp) {\n   if (op.kind === \"add\") {\n-    return api.addItem(op.listId, op.item);\n+    const serverId = idMap.get(op.item.clientItemId);\n+    if (serverId) {\n+      return api.updateItem(op.listId, serverId, op.item);\n+    }\n+    return api.addItem(op.listId, op.item);\n   }\n"],
    ["bash", "pnpm test lists", " ✓ lists (213 tests) 4.1s\n Tests  213 passed (213)", 0],
    ["bash", "git push -u origin LAR-32-dedupe-list-items", "To github.com:larkspoon/app.git\n * [new branch]  LAR-32-dedupe-list-items -> LAR-32-dedupe-list-items", 0],
  ], final: "Replay fixed, all 213 list tests pass. Draft PR #418 is up." },
  "lar36-d0": { think: "Is the launch still on for today? LAR-32 is the only blocker without a verified fix.", say: "Checking the launch blockers.",
    cmd: "paperclip issues list --label launch-blocker --status '!done'", out: "LAR-32  in_progress  Duplicate items after offline sync\nLAR-36  blocked      Launch checklist: Family Plans",
    final: "LAR-32 is still unverified. Asked Nora to decide by 18:00 whether launch moves if the fix isn't verified." },
};

/** The three live runs at NOW. Ada's follows content plan §12 exactly. */
export const liveRuns = {
  hero: { think: "Nora needs a ship/no-ship answer. Two numbers decide it: how many rows the backfill merges, and p95 latency under load.", steps: [
    ["read", "scripts/backfill-list-dedupe.ts", "  1\t// Merge existing duplicate list items (LAR-32).\n 12\tconst DRY_RUN = process.argv.includes(\"--dry-run\");"],
    ["bash", "pnpm db:migrate --dry-run", "0147_list_items_dedupe: ok (index would build in ~4 s on 18,412 lists)", 0],
    ["bash", "pnpm tsx scripts/backfill-list-dedupe.ts --dry-run", "scanned 18,412 lists\nduplicate pairs: 1,284\nmerge cleanly: 1,262\nneed review (different quantities): 22", 0],
    ["say", "1,284 is under 2,000. The 22 with different quantities shouldn't be merged silently. Writing them to a CSV for Theo to check."],
    ["edit", "scripts/backfill-list-dedupe.ts", 9, 1, "@@ -40,7 +40,15 @@ for (const pair of pairs) {\n-  await merge(pair);\n+  if (pair.a.quantity && pair.b.quantity && pair.a.quantity !== pair.b.quantity) {\n+    review.push([pair.listId, pair.name, pair.a.quantity, pair.b.quantity]);\n+    continue;\n+  }\n+  await merge(pair);\n }\n+\n+writeCsv(\"needs-review.csv\", [\"list_id\", \"item\", \"quantity_a\", \"quantity_b\"], review);\n+console.log(`need review (different quantities): ${review.length}`);\n"],
    ["bash", "pnpm test lists", " ✓ lists (214 tests) 4.3s\n Tests  214 passed (214)", 0],
    ["bashLive", "pnpm loadtest --fixture households-500 --duration 120s", "t=61s  rps 412  p95 182 ms  errors 0"],
  ] },
  review: { think: "Review PR #415: price must come from config, webhooks idempotent.", steps: [
    ["bash", "gh pr diff 415 --stat", " server/src/billing/plans.ts       |  9 +++-\n server/src/billing/upgrade.ts     | 64 ++++++++++++\n app/src/upgrade/UpgradeSheet.tsx  | 41 +++++++\n 3 files changed, 112 insertions(+), 2 deletions(-)", 0],
    ["read", "server/src/billing/upgrade.ts", " 22\tconst price = plans.family.stripePrice;\n 31\tawait stripe.subscriptions.update(sub.id, { items: [{ price }] });"],
    ["bashLive", "pnpm test billing", " ✓ billing/plans.test.ts (12)\n ✓ billing/upgrade.test.ts (18)"],
  ] },
  support: { think: "Post the 09:30 count, then reply to the new ticket.", steps: [
    ["bash", "help-desk search --tag duplicate-items --status open --count", "14", 0],
    ["say", "14 open, same as at 08:00. Replying to the newest ticket with the workaround."],
    ["bashLive", "help-desk reply 4471 --macro duplicate-items-workaround", "drafting reply…"],
  ] },
};
