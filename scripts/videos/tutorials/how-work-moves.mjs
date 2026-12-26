// Format 2 — concept explainer. Drawn, not filmed. Each scene names the sentence in the docs it rests on;
// when that sentence changes or goes, the run stops and says which scene to rewrite.
const K = "docs/guides/welcome/key-concepts.md";
export default {
  id: "2-how-work-moves", format: "explainer", size: [1920, 1080],
  eyebrow: "Concepts", title: "How work moves through Paperclip",
  end: "Next: the seven key concepts", url: "docs.paperclip.ing/guides/welcome/key-concepts",
  scenes: [
    { scene: "goal", caption: "You set the goal.", min: 3.4, source: [K, "Create a Company with a name and a goal"] },
    { scene: "strategy", caption: "The CEO proposes a strategy. You approve it.", min: 6, source: ["docs/guides/day-to-day/approvals.md", "The CEO cannot move tasks to \"in progress\" until you approve its strategy."] },
    { scene: "team", caption: "Work is split into tasks. Each one has an owner.", min: 5, source: [K, "A Task is a unit of work"] },
    { scene: "heartbeat", caption: "Agents wake, work and report, one heartbeat at a time.", min: 7, source: [K, "A Heartbeat is a scheduled execution window — the moment when an agent wakes up, checks its inbox, and does work."] },
    { scene: "budget", caption: "Every agent has a budget. At 80% you get a warning. At 100% it stops.", min: 7, source: [K, "At **80% utilisation**: Paperclip shows a warning", "At **100% utilisation**"] },
    { scene: "control", caption: "You stay in charge.", min: 5, source: ["docs/guides/org/agents.md", "- **Terminate** — shuts the agent down for good."] },
  ],
};
