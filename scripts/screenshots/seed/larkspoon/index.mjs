/**
 * Larkspoon — the mature demo company (three weeks of history, D0 09:40 UTC is "now").
 * One capture phase: everything is seeded, then the final backdating pass runs last.
 */
export default {
  key: "larkspoon",
  name: "Larkspoon",
  phases: [
    { name: "org", run: async () => (await import("./01-org.mjs")).default() },
    { name: "history", run: async () => (await import("./02-history.mjs")).default() },
    { name: "features", run: async () => (await import("./03-features.mjs")).default() },
    { name: "surfaces", run: async () => (await import("./04-surfaces.mjs")).default() },
    { name: "new-shots", run: async () => (await import("./05-new-shots.mjs")).default() },
    // Must stay last: dates every row written at wall-clock time onto the story timeline.
    { name: "finalize", run: async () => (await import("./09-finalize.mjs")).default() },
  ],
};
