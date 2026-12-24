---
paperclip_version: v2026.1221.0
seo_title: Plain Connector
seo_description: Customer support threads, customers, companies, labels, and help center content. Connect with browser sign-in and set per-action permissions in Paperclip.
---

# Plain

Customer support threads, customers, companies, labels, and help center content.

> **Warning:** A Plain workspace account. Write tools can reply to customers, update thread status or assignments, add notes, and modify workspace records.

## Before you connect

- A Plain account with access to the resources you want agents to use.
- Browser sign-in requires your Paperclip address to be HTTPS, or a local `localhost` address.

## Connect Plain

1. Open **Plugins**, select **Plain**, then select **Connect**.
2. Read the access line above the main button to see who the connection signs in as and which agents can use it. Select **Change** if you want to adjust identity or agent access.
3. Select **Continue to sign in** and approve access in Plain.

Sign in to Plain and approve access. Agents can search and manage support threads, customers, companies, labels, and help center articles in your authorized Plain workspace.

Paperclip connects to `https://mcp.plain.com/mcp`.

## What agents can do

Paperclip classifies Plain's tools by risk level:

- **Read** — 215 actions, including `account`, `accountCustomerMemberships`, `accountFieldSchemas`, `accounts`, `activeThreadCluster`, `agentSandboxToolPolicies`, `aiFeedback`, `aiToneRules`, `billingPlans`, `broadcastRecipientUnsubscribes`, and 205 more.
- **Write** — 51 actions, including `addAdditionalAssignees`, `addCustomerToAccounts`, `addCustomerToTenants`, `addGeneratedReply`, `addLabels`, `addLabelsToUser`, `createAccount`, `createAiFeedback`, `createAiToneRule`, `createAllTestThreads`, and 41 more.
- **Destructive** — 161 actions, including `acceptSuggestedLabelTypes`, `addMembersToTier`, `archiveLabelType`, `archiveServiceLevelAgreementPolicy`, `assignThread`, `bulkJoinSlackChannels`, `bulkUpdateConnectedSlackChannels`, `bulkUpdateSlackChannelSettings`, `bulkUpsertThreadFields`, `bulkUpsertWorkflowSteps`, and 151 more.

Any tool not listed above is classified as **write** by default. Newly discovered tools are quarantined on refresh until reviewed.

## Choose access

Review the action list on the **Permissions** tab after connecting. Keep read actions **Allowed** and consider setting write or destructive actions to **Ask first** or **Off** until you have tested the workflow. See [Set action permissions](action-permissions.md).

## Try it

```txt
Using Plain, run a read-only lookup to list available items in my account and summarize the first five results. Do not create, update, or delete anything.
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [Connector overview](https://paperclip.ing/product/connectors/plain/)
- [How connector access works](access-model.md)
- [Set action permissions](action-permissions.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Plain documentation](https://www.plain.com/docs/mcp)
