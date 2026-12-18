// 05-new-shots: small additions for the new capture targets, kept apart from the shared story phases.
// - artifacts/document-comments: Inés's margin comment on the refunds line of the pricing memo (LAR-24, rev 2).
//   Written through the product's annotation API (which verifies the anchor against the latest revision),
//   then re-authored to Inés and dated onto the story timeline, as if she had left it herself.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { get, post } from "../../lib/api.mjs";
import { PARENT_REPO } from "../../config.mjs";
import { loadIds, saveIds, withDb, step } from "../../lib/ctx.mjs";
import { humans } from "../../content/larkspoon/company.mjs";
import { T } from "../../content/larkspoon/time.mjs";

export const MEMO_COMMENT = {
  task: "LAR-24",
  key: "pricing-memo",
  quote: "Refunds on upgrades: about 2.1%",
  by: "ines",
  at: "D-5 11:20",
  body: "2.1% is the trailing 90 days for Solo upgrades. Family upgrades refund more in the first week while households sort out who pays, so I'd plan on 3% for the first month.",
};

export default async function run() {
  const ids = loadIds();
  const C = ids.companyId;
  const log = []; const S = step(log);
  ids.f ??= {};

  if (!ids.f.memoComment) {
    const c = MEMO_COMMENT;
    const issueId = ids.tasks[c.task].id;
    // The product's own anchor helpers (built shared package), so the selector matches what the editor would send.
    const anchors = await import(pathToFileURL(resolve(PARENT_REPO, "packages/shared/dist/document-anchors.js")).href);
    const doc = await S(`get ${c.key}`, () => get(`/issues/${issueId}/documents/${c.key}`));
    if (doc) {
      const projection = anchors.projectMarkdownToText(doc.body);
      const start = projection.text.indexOf(c.quote);
      if (start < 0) throw new Error(`memo comment: quote not found in ${c.key}`);
      const range = anchors.resolveProjectionRange(projection, start, start + c.quote.length);
      const selector = anchors.createDocumentAnchorSelector(projection, range);
      const thread = await S(`annotation ${c.key}`, () => post(`/issues/${issueId}/documents/${c.key}/annotations`, {
        baseRevisionId: doc.latestRevisionId, baseRevisionNumber: doc.latestRevisionNumber, selector, body: c.body }));
      if (thread) {
        const user = humans[c.by].id, at = T(c.at);
        await withDb(async (sql) => {
          await sql`update document_annotation_threads set created_by_user_id = ${user}, created_by_agent_id = null, created_at = ${at}, updated_at = ${at} where id = ${thread.id}`;
          await sql`update document_annotation_comments set author_type = 'user', author_user_id = ${user}, author_agent_id = null, created_at = ${at}, updated_at = ${at} where thread_id = ${thread.id}`;
          await sql`update document_annotation_anchor_snapshots set created_at = ${at} where thread_id = ${thread.id}`;
          await sql`update activity_log set created_at = ${at}, actor_type = 'user', actor_id = ${user}, agent_id = null
            where company_id = ${C} and (entity_id = ${thread.id} or details->>'threadId' = ${thread.id})`;
        });
        ids.f.memoComment = thread.id;
        saveIds(ids);
      }
    }
  }
}
