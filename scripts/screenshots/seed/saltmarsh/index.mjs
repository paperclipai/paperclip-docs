// Saltmarsh Studio — the day-one company (bible §25). Seeded before Larkspoon so its shots show a first
// company on a new instance. Each phase is photographed right after it is seeded (run.mjs), then the next
// phase grows the same company. Five capture points: empty, CEO hired, strategy
// pending, tasks created, first task in progress. State lives under `saltmarsh` in seed-state.json.
export default {
  key: "saltmarsh",
  name: "Saltmarsh Studio",
  phases: [
    { name: "sal-empty", capture: "saltmarsh-empty", run: async () => (await import("./phases.mjs")).empty() },
    { name: "sal-ceo", capture: "saltmarsh-ceo", run: async () => (await import("./phases.mjs")).ceoHired() },
    { name: "sal-strategy", capture: "saltmarsh-strategy", run: async () => (await import("./phases.mjs")).strategyPending() },
    { name: "sal-tasks", capture: "saltmarsh-tasks", run: async () => (await import("./phases.mjs")).tasksCreated() },
    { name: "sal-working", capture: "saltmarsh-working", run: async () => (await import("./phases.mjs")).workStarted() },
  ],
};
