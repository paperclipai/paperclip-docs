---
seo_title: AWS Bedrock & AgentCore Connector
seo_description: Connect an AWS account for Amazon Bedrock models, hire AgentCore Runtimes you already deployed as agents, and link AWS to sandbox environments.
---

# AWS Bedrock & AgentCore

Connect an AWS account through Workload Identity OIDC or an IAM access key. You can then use its Amazon Bedrock models, hire AgentCore Runtimes you've already deployed as agents, and let sandbox environments take their AWS settings from the connection.

> **Note:** AWS Bedrock & AgentCore is behind an experimental instance setting (`enableAwsAgentcore`), which is off by default. An instance administrator turns on **AWS Bedrock & AgentCore** under **Settings → Experimental** before you can set it up. The card explains: *"Off by default. Turning this off hides AWS Bedrock & AgentCore from Onboarding, New Agent setup, Connectors, and Environments."* While it's off, the AWS setup routes answer `422` with `aws_agentcore_disabled`.

This isn't the **Amazon Bedrock** model provider, which takes a Bedrock API key and an AWS region, and it isn't the [AWS connector](aws.md), which gives agents AWS tools.

## Before you connect

- An AWS account and a region where you use Bedrock or AgentCore.
- One way to sign in:
  - **IAM Role via Workload Identity OIDC (recommended)**: an IAM role that Paperclip can assume. Paperclip writes the CloudFormation template for it, so no long-lived AWS key is stored.
  - **IAM Access Key**: an access key ID and secret access key, optionally with a role to assume.

## Connect AWS Bedrock & AgentCore

1. Open **Plugins**, select **AWS Bedrock & AgentCore**, then select **Connect**.
2. Choose your **AWS Region** and your **Authentication** method.
3. Fill in the sign-in details:
   - **IAM Role via Workload Identity OIDC (recommended)**: select **Generate IAM role template**. Then use **Download CloudFormation (.yaml)**, **Open CloudFormation**, or **Set it up with your agent** (which copies a setup prompt) to create the role in AWS. Paste the role's ARN into **IAM Role ARN**.
   - **IAM Access Key**: fill in **AWS Access Key ID** and **AWS Secret Access Key**. Add a role under **Assume Role ARN (optional)** if the key should act through one.
4. Optionally, set **Default Bedrock Model / Inference Profile (optional)**. If you plan to run sandboxes on AWS, open **Compute & Storage (Optional — for AgentCore Sandboxes, BYO EKS & S3)** and fill in **S3 Bucket**, **S3 Key Prefix**, **BYO EKS Cluster ARN**, and **Amazon EFS File System ID** as needed.
5. Select **Test connection**. A good result starts with *"Connected to AWS"* and shows the region, the account, and how many models and runtimes it found. The models it finds fill in the connection's model list.
6. Choose who can use the connection (see below), then select **Connect**.

**Connect** stays unavailable until you've picked a region and entered an **IAM Role ARN** (OIDC) or both access key fields (access key).

## How Paperclip uses this connection

For models, AWS Bedrock & AgentCore is a model provider, not an agent tool. After connecting, select this account on a compatible agent.

## Hire a deployed AgentCore Runtime

Already running an agent on AgentCore Runtime? You can bring it into your org chart.

1. Start a new agent, give it a name, and select **Choose adapter**.
2. Pick the **AWS AgentCore** tile (*Deployed runtime*) and select **Next**.
3. Pick your **AWS Bedrock & AgentCore connection**. Paperclip lists the runtimes it finds in that connection's region under **Deployed AgentCore Runtimes**. If one is missing, deploy it in AWS and select **Refresh**.
4. Select a runtime, then set **Agent name**, **Role**, **Reports to**, and **Wire protocol**. The protocol list offers **AgentCore Invocations (SSE streaming)**, **A2A v1.0 (Agent-to-Agent)**, or both, depending on what the runtime supports.
5. Select **Hire agent**.

No connection yet? The dialog says *"No AWS Bedrock & AgentCore account connected yet"* and offers **Connect AWS Bedrock & AgentCore**.

The hired agent runs on [Paperclip Runner](../reference/adapters/paperclip-runner.md) with the `aws_agentcore` provider. It starts with its heartbeat off and an estimated session spend ceiling of $5. Paperclip tools are turned on when the protocol is **AgentCore Invocations (SSE streaming)** and off for A2A. On A2A runs the agent's settings note: *"Paperclip MCP tools require the AgentCore Invocations protocol and are not available on A2A v1.0 runs."*

The runtime itself chooses its model and runs its own code. On the agent's settings page you can change **Wire protocol**, **Estimated session spend ceiling (USD)**, and **Company context instructions**, or use **Open in AWS Console** to see the runtime in AWS.

## Use the connection in a sandbox environment

Sandbox choices come from installed plugins, so you see an AWS AgentCore sandbox only when a plugin provides the `aws-agentcore` provider. When you set one up under **Settings → Environments**, pick the connection under **Saved AWS Bedrock & AgentCore Connection**. It supplies the AWS region, credentials, and BYO EKS settings, so you don't enter them again.

## Choose access

Choose whether this connection is personal or shared with your company, and which agents may use it. See [How connector access works](access-model.md).

## Try it

```txt
Reply with the single word: ready
```

> **Note:** Illustrative task, not a recorded test result.

## Related guides

- [How connector access works](access-model.md)
- [Check AI usage](ai-usage.md)
- [Verify and troubleshoot](verify-and-troubleshoot.md)
- [Paperclip Runner](../reference/adapters/paperclip-runner.md)
