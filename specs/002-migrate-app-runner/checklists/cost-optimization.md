# Checklist: Cost Optimization & Migration Readiness

**Purpose**: Validate that the implementation meets the strict cost optimization goals (< $10/mo) and handles edge cases correctly.
**Audience**: Implementer
**Feature**: Migrate to AWS App Runner

## Cost Constraints & Configuration

- [ ] **Instance Sizing**: Verify App Runner instance is explicitly configured with **0.5 vCPU** and **1 GB Memory**.
- [ ] **Scaling Limits**: Verify Auto Scaling Configuration `MaxSize` is set to **5 instances** to prevent runaway costs.
- [ ] **Scaling Limits**: Verify Auto Scaling Configuration `MinSize` is set to **1 instance** (balance between cost and cold start mitigation).
- [ ] **Concurrency**: Verify `MaxConcurrency` is set appropriately (e.g., 100) to maximize utilization of the single instance before scaling.

## Resource Cleanup (Decommissioning)

- [ ] **ALB Removal**: Confirm the CloudFormation stack update/deletion will **permanently remove** the Application Load Balancer (ALB).
- [ ] **ECS Removal**: Confirm the ECS Cluster and Fargate Service are marked for removal.
- [ ] **Target Group Removal**: Confirm associated Target Groups are removed.
- [ ] **Orphaned Resources**: Check for any potential orphaned resources (e.g., unattached Security Groups, Log Groups) that should be cleaned up.

## Edge Cases & Performance

- [ ] **Cold Starts**: Verify application startup time is within acceptable limits (e.g., < 10s) when a new instance is provisioned.
- [ ] **Scaling Latency**: Verify the system behaves gracefully (no 5xx errors) while scaling from 1 to 2 instances under load.
- [ ] **Timeout Handling**: Verify App Runner timeout settings (default or custom) accommodate the longest expected Bedrock API call (up to 90s).
- [ ] **Health Checks**: Verify Health Check path (`/health`) and interval are configured to prevent premature instance termination.

## Verification

- [ ] **Cost Estimate**: Perform a final "paper napkin" calculation based on the implemented CDK code to confirm it aligns with the < $10/mo target.
- [ ] **Access Verification**: Confirm the application is accessible via the public App Runner URL after deployment.
