/** route-ids.mjs — map the seed state onto the id tokens routes.mjs uses (written to .seed-ids.json). */
export function routeIds(s) {
  const sal = saltmarshIds(s.saltmarsh);
  if (!s.companyId) return sal;
  const a = (k) => s.agents?.[k]?.id ?? null;
  const t = (k) => s.tasks?.[k]?.id ?? null;
  const x = s.x ?? {};
  return {
    companyId: s.companyId,
    companyPrefix: s.prefix,
    managerAgentId: a("wren"),
    agentId: a("otto"),
    projectId: s.projects?.family ?? null,
    goalId: s.goals?.mrr ?? null,
    routineId: s.f?.routines?.digest?.id ?? null,
    issueId: t("LAR-32"),
    workspaceId: x.projectWorkspaces?.family ?? null,
    executionWorkspaceId: x.executionWorkspaces?.["LAR-32"] ?? null,
    claudeAgentId: a("ada"),
    codexAgentId: a("kai"),
    checkboxIssueId: t("LAR-36"),
    pluginId: x.pluginId ?? null,
    budgetHalfAgentId: a("wren"),
    budgetWarnAgentId: a("pip"),
    budgetMaxAgentId: a("felix"),
    skillId: x.skills?.["code-review"] ?? null,
    externalObjectIssueId: x.externalObjectIssueId ?? null,
    hireApprovalId: s.f?.approvals?.AP2 ?? null,
    strategyApprovalId: s.f?.approvals?.AP1 ?? null,
    boardApprovalId: s.f?.approvals?.AP3 ?? null,
    approvedApprovalId: s.f?.approvals?.AP5 ?? null,
    runnerAgentId: a("ada"),
    runnerRunId: s.runs?.find((r) => r.beatKey && r.agent === "ada" && r.status === "succeeded")?.id ?? null,
    longRunnerAgentId: a("ada"),
    darkModeDecisionId: s.f?.decisions?.D3 ?? null,
    rolloutDecisionId: s.f?.decisions?.D2 ?? null,
    decisionQueueKey: s.f?.queue ? "launch-week" : null,
    statusCardId: x.statusCards?.launch ?? null,
    // The Boundless guide's late phase (seed/larkspoon/10-boundless.mjs): Ward and his red-team task.
    boundlessAgentId: s.boundless?.agentId ?? null,
    boundlessIssueId: s.boundless?.taskId ?? null,
    reliabilityStatusCardId: x.statusCards?.support ?? null,
    // Larkspoon-specific ids for new targets.
    tasks: Object.fromEntries(Object.entries(s.tasks ?? {}).map(([k, v]) => [k, v.id])),
    agents: Object.fromEntries(Object.entries(s.agents ?? {}).map(([k, v]) => [k, v.id])),
    projects: s.projects ?? {},
    chats: s.f?.chats2 ?? {},
    // Rosa's LAR-35 run, the target of Otto's hand-off (work-timeline-handoff hovers its bar).
    handoffRunId: (s.runs ?? []).filter((r) => r.agent === "rosa" && r.task === "LAR-35").sort((p, q) => new Date(p.start) - new Date(q.start))[0]?.id ?? null,
    liveRuns: Object.fromEntries((s.runs ?? []).filter((r) => r.live).map((r) => [r.live, r.id])),
    ...sal,
  };
}

/** Saltmarsh Studio, the day-one company (seed/saltmarsh): its own tokens, present from its first phase. */
function saltmarshIds(m) {
  if (!m?.companyId) return {};
  return {
    salCompanyId: m.companyId,
    salPrefix: m.prefix,
    salCeoAgentId: m.ceo?.id ?? null,
    salChatId: m.chatId ?? null,
    salStrategyApprovalId: m.approvalId ?? null,
    salFirstRunId: m.runs?.first?.status === "succeeded" ? m.runs.first.id : null,
    salTask1Id: m.tasks?.["SAL-1"] ?? null,
  };
}
