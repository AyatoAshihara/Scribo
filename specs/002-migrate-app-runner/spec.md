# Feature Specification: Migrate to AWS App Runner

**Feature Branch**: `002-migrate-app-runner`
**Created**: 2026-01-01
**Status**: Draft
**Input**: User description: "migrate to app runner"

## Clarifications

### Session 2026-01-01
- Q: What instance configuration (vCPU/Memory) should be used for App Runner? → A: 0.5 vCPU / 1 GB (Option B)
- Q: What should be the maximum number of instances for auto-scaling? → A: 5 instances (Option B)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Access Application via App Runner (Priority: P1)

Users can access the Scribo application via the new App Runner URL with the same functionality as the ECS version.

**Why this priority**: This is the core migration goal to ensure the application remains available.

**Independent Test**: Can be tested by deploying the App Runner service and verifying the application loads and functions correctly via the generated URL.

**Acceptance Scenarios**:

1. **Given** the App Runner service is deployed, **When** a user visits the service URL, **Then** the Scribo homepage loads successfully.
2. **Given** the application is running on App Runner, **When** a user submits an exam answer, **Then** the answer is saved to DynamoDB and scored via Bedrock (if applicable).
3. **Given** the application is running on App Runner, **When** a user requests a static asset, **Then** the asset is served correctly.

---

### User Story 2 - Cost Optimization (Priority: P1)

The infrastructure is updated to remove expensive components (ALB, ECS Fargate) and replace them with the more cost-effective App Runner service.

**Why this priority**: The primary motivation for this change is to reduce monthly AWS costs.

**Independent Test**: Can be verified by checking the CloudFormation/CDK stack changes (resource deletions) and estimating the new cost.

**Acceptance Scenarios**:

1. **Given** the migration is complete, **When** the infrastructure is inspected, **Then** the ECS Cluster, ECS Service, and Application Load Balancer are removed.
2. **Given** the new architecture, **When** the monthly cost is estimated, **Then** it is significantly lower than the previous ECS/ALB configuration (target < $10/month).

### Edge Cases

- **Cold Start Latency**: When the service has been idle and scales to zero (if configured) or pauses, the first request may take significantly longer (e.g., 5-10 seconds). The system should handle this gracefully without timing out the client.
- **Deployment Failures**: If a new deployment fails (e.g., bad image), App Runner should roll back to the previous stable version to ensure uptime.
- **High Traffic Spikes**: If traffic exceeds the configured concurrency of a single instance, App Runner should automatically scale out (up to a defined limit of 5 instances) to handle the load, potentially increasing cost temporarily.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST be deployed on AWS App Runner using the existing ECR container image.
- **FR-002**: The App Runner service MUST be configured with the same environment variables as the previous ECS task definition to ensure application compatibility.
- **FR-003**: The App Runner service MUST have an IAM Instance Role with permissions to access DynamoDB, S3, and AWS Bedrock.
- **FR-004**: The system MUST be accessible via a public HTTPS endpoint provided by App Runner.
- **FR-005**: The existing ECS Cluster, ECS Fargate Service, and Task Definitions MUST be removed.
- **FR-006**: The existing Application Load Balancer (ALB) and Target Groups MUST be removed.
- **FR-007**: The infrastructure changes MUST be implemented using AWS CDK.
- **FR-008**: The App Runner instance MUST be configured with 0.5 vCPU and 1 GB Memory.
- **FR-009**: The App Runner service MUST be configured with an Auto Scaling Configuration that limits the maximum number of instances to 5 to control costs.

### Key Entities *(include if feature involves data)*

- **App Runner Service**: The managed container service that will host the application.
- **Instance Role**: The IAM role assumed by the App Runner service to access other AWS resources.

## Success Criteria *(mandatory)*

- **Measurable Outcome**: Monthly infrastructure cost is reduced to approximately -10 (excluding usage spikes).
- **Measurable Outcome**: Application uptime is maintained (accessible via new URL).
- **Measurable Outcome**: 100% of existing critical features (Exam taking, Scoring, History) function correctly on the new platform.
- **User Value**: The application remains available to users while significantly reducing the maintenance cost for the owner.

## Assumptions

- The existing Docker image in ECR is compatible with App Runner (runs on port 8000).
- No custom domain configuration is required for this migration (default App Runner URL is acceptable).
- The application does not require a VPC for outbound access to public AWS services (DynamoDB, S3, Bedrock).
- WAF is not immediately required for the App Runner service.
