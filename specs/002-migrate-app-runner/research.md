# Research: Migrate to AWS App Runner

**Feature**: Migrate to AWS App Runner
**Date**: 2026-01-01
**Status**: Complete

## 1. Cost Analysis

### Current Architecture (ECS Fargate)
- **ALB**: ~$18.00/month (Fixed cost for running 24/7)
- **Fargate Spot**: ~$7.00/month (0.25 vCPU / 0.5 GB * 2 tasks * 730 hours)
- **Total**: ~$25.00/month

### Target Architecture (App Runner)
- **Provisioned Instance**: ~$5.00/month (0.5 vCPU / 1 GB * 730 hours * $0.007/vCPU-hr + memory cost)
    - *Note*: App Runner charges for provisioned instances only when they are active. If paused, cost is zero. However, assuming 1 instance always active for low latency.
- **Request Usage**: Pay-per-request for additional instances.
- **Total**: < $10.00/month

**Decision**: Proceed with App Runner migration. The removal of the ALB fixed cost is the primary driver.

## 2. AWS CDK Implementation

### Construct Selection
- **Library**: `aws-cdk-lib/aws-apprunner`
- **Construct**: `CfnService` (L1 Construct) is currently the most stable and feature-complete way to define App Runner services in CDK, as L2 constructs may still be experimental or limited.

### Configuration Details
- **Source**: ECR Image (Existing).
- **Instance Configuration**:
    - vCPU: 0.5 vCPU (512 units) - *Selected Option B*
    - Memory: 1 GB (1024 MB) - *Selected Option B*
- **Auto Scaling**:
    - Min: 1 (To keep warm)
    - Max: 5 (To control costs)
- **IAM Roles**:
    - **Instance Role**: Needs `AmazonDynamoDBFullAccess` (scoped), `AmazonBedrockFullAccess` (scoped), `AmazonS3ReadOnlyAccess`.
    - **Access Role**: Needs permission to pull from ECR.

## 3. Migration Strategy

### Blue/Green-ish Deployment
1.  **Deploy App Runner**: Create the new stack (`ScriboAppRunnerStack`) while keeping the existing ECS stack (`ScriboFargateStack`) active.
2.  **Verify**: Test the application via the generated App Runner URL.
3.  **Switch**: (Optional) Update DNS if a custom domain was used (not applicable here, using default URLs).
4.  **Decommission**: Destroy the `ScriboFargateStack` to stop billing for ECS/ALB.

## 4. Unknowns & Risks

- **Cold Starts**: App Runner may have cold starts if scaled to zero. We will configure `MinSize: 1` to mitigate this for the primary instance.
- **WebSockets**: App Runner support for WebSockets is limited/different. *Resolution*: The application uses HTTP/REST and htmx polling, so WebSockets are not required.
- **Timeouts**: App Runner has a default timeout. *Resolution*: Bedrock calls can be long (up to 90s). We must ensure the App Runner timeout is configured to handle this (default is usually sufficient, but check config).

## 5. Alternatives Considered

- **Lambda + API Gateway**:
    - *Pros*: True scale-to-zero, potentially cheaper.
    - *Cons*: "Fat" Lambda (FastAPI) has high cold starts. API Gateway adds cost. Refactoring required for handler adaptation (Mangum).
    - *Verdict*: Rejected. App Runner is a closer match to the existing containerized architecture.

- **Lightsail Container Service**:
    - *Pros*: Fixed monthly price ($7/mo).
    - *Cons*: Less flexible scaling, separate management console (though accessible via CDK/SDK).
    - *Verdict*: Rejected. App Runner offers better integration with the existing AWS ecosystem (IAM roles, etc.) and is "serverless".
