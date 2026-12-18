/**
 * Browser-only demo responses for the real GitHub setup components.
 * No GitHub request, credential, installation, review, or agent run is created.
 * Ordinary company/navigation reads still use the isolated screenshot instance.
 */
export async function installGitHubReviewFixture(page, ids, stage) {
  if (!ids.companyId || !ids.agentId) throw new Error("Seed the screenshot instance first");
  const now = "2026-09-22T12:00:00.000Z";
  const endpointId = "github-review-docs-demo";
  const endpoint = {
    id: endpointId, companyId: ids.companyId, connectionId: "demo-bot-connection",
    provider: "github", publicId: "demo-public-id",
    // The wizard stages are drafts; repositories and prompts live on the
    // connected bot's Access and Settings tabs since v2026.1106.0.
    status: stage === "connect" || stage === "identity" ? "verifying" : "active",
    deploymentMode: "direct", assignedAgentId: ids.agentId,
    assignedAgentName: "Otto", sponsorUserId: null,
    providerAccountId: "1000", providerAccountLabel: "larkspoon",
    botExternalId: "1001", botUsername: "larkspoon-review[bot]", botLabel: "larkspoon-review",
    allowDirectMessages: false, allowGroupChats: false, allowUnlinkedPeople: false,
    replyMode: "subscribed", capabilities: {},
    setup: {
      step: "provider_setup", webhookUrl: "https://paperclip.example.com/api/chat-webhooks/demo-public-id/github",
      webhookVerifiedAt: now, webhookSecretConfigured: true,
      github: { stage, appSlug: stage === "connect" ? null : "larkspoon-review", installationUrl: "https://github.com/apps/larkspoon-review/installations/new", managementUrl: "https://github.com/settings/installations/1000" },
    },
    healthMessage: null, lastActivityAt: now, lastPublicationAt: null,
    activatedAt: null, createdAt: now, updatedAt: now,
  };
  const events = ["opened", "synchronize", "reopened", "ready_for_review"];
  const configuration = { revision: 1, configuration: {
    version: 1, toolsEnabled: true, responsibleUserId: "local-board", memberAccess: "all_linked", people: [], repositories: {},
    defaults: {
      invocation: "linked_authors", events, reviewDrafts: false, reviewBotAuthors: false,
      includeAuthors: [], excludeAuthors: [], targetBranches: [], excludedBranches: [], requiredLabels: [], excludedLabels: [], ignoredPaths: [],
      instructions: "Review every change for correctness first. Look hard at the shared-list sync and dedupe code and at anything under the Family Plans billing paths: two people editing one list must never duplicate or drop items, and a seat change must never double-charge. Run the tests. Score 5/5 only when the change is complete and covered.",
      prompts: Object.fromEntries(events.map(event => [event, event === "opened" ? "Review this new pull request using the configured review instructions. Submit an assessment for its current head commit." : "Follow the configured review instructions and use the supplied event context."])),
      findingCategories: ["correctness", "security"], minimumCommentSeverity: "warning",
      publishSummary: true, publishInline: true, allowApprove: false, allowRequestChanges: false, ratingThreshold: 5,
    },
  }};
  const resources = ["larkspoon/app", "larkspoon/site"].map((name, index) => ({
    id: `demo-repository-${index}`, companyId: ids.companyId, endpointId,
    type: "repository", providerResourceId: String(2000 + index), label: name,
    detail: "Private repository", providerUrl: `https://github.com/${name}`,
    availability: "available", enabled: index === 0, createdAt: now, updatedAt: now,
  }));
  const send = (route, data) => route.fulfill({status: 200, contentType: "application/json", body: JSON.stringify(data)});
  await page.route("**/api/**", async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/announcements/current") return send(route, null);
    if (path === "/api/instance/settings/experimental") {
      // Merge onto the instance's real flags: replacing them dropped every other
      // gated surface (Decisions, Status) from the sidebar in these shots.
      const response = await route.fetch();
      const flags = response.ok() ? await response.json() : {};
      return send(route, { ...flags, enableChatConnectors: true, enableGitHubReviewBots: true, enableIsolatedWorkspaces: true });
    }
    if (path === `/api/chat-endpoints/${endpointId}`) return send(route, endpoint);
    if (path === `/api/chat-endpoints/${endpointId}/resources`) return send(route, {resources});
    // GitHubChatSetup renders from this wizard state, not from setup.github.stage.
    if (path === `/api/chat-endpoints/${endpointId}/github/setup`) return send(route, stage === "identity"
      ? { endpointId, state: "identity", identityMethod: "existing_connection" }
      : { endpointId, state: "create" });
    if (path === `/api/chat-endpoints/${endpointId}/github/repositories`) return send(route, {
      items: resources, nextOffset: null, totalCount: resources.length,
      enabledCount: resources.filter(resource => resource.enabled).length, availableCount: resources.length,
    });
    if (path === `/api/chat-endpoints/${endpointId}/github/registration`) return send(route, { registrationUrl: "https://github.com/settings/apps/new", expiresAt: new Date(Date.now() + 600000).toISOString(), manifest: {} });
    if (path === `/api/chat-endpoints/${endpointId}/github/configuration`) return send(route, configuration);
    if (path === `/api/chat-endpoints/${endpointId}/github/personal-connections`) return send(route, [{ connectionId: "demo-personal", name: "My GitHub", login: "octocat", enabled: true, status: "active" }]);
    if (path === `/api/chat-endpoints/${endpointId}/github/identity`) return send(route, { githubUserId: "42", login: "octocat", connectionId: "demo-personal", avatarUrl: null });
    if (path === `/api/chat-endpoints/${endpointId}/github/repositories/refresh`) return send(route, resources);
    if (path.startsWith(`/api/chat-endpoints/${endpointId}/`)) return send(route, []);
    // fallback (not continue) so capture.mjs context-level handlers still run.
    return route.fallback();
  });
}
