# Tasks: Migrate to AWS App Runner

**Feature**: Migrate to AWS App Runner
**Status**: Complete

## Phase 1: Setup
*Goal: Prepare the environment for migration.*

- [x] T001 Verify AWS CLI authentication and permissions for CDK deployment
- [x] T002 Verify ECR repository exists and has a valid image (scribo-app:latest)

## Phase 2: Foundational
*Goal: Define the new infrastructure in code.*

- [x] T003 [P] Create `backend/lib/scribo-app-runner-stack.ts` with App Runner service definition (0.5 vCPU, 1GB Mem, Max 5 instances)
- [x] T004 [P] Update `backend/bin/scribo-fargate.ts` to include `ScriboAppRunnerStack`
- [x] T005 [P] Verify `backend/lib/scribo-app-runner-stack.ts` has correct IAM roles for DynamoDB, S3, and Bedrock

## Phase 3: User Story 1 - Access Application via App Runner
*Goal: Deploy the application to App Runner and verify it works.*

- [x] T006 [US1] Deploy `ScriboAppRunnerStack` using CDK (`cdk deploy ScriboAppRunnerStack`)
- [x] T007 [US1] Capture App Runner Service URL from CDK output
- [x] T008 [US1] Verify application homepage loads via App Runner URL
- [x] T009 [US1] Verify "Modules" page loads (DynamoDB read check)
- [x] T010 [US1] Verify "Exam" submission (DynamoDB write + Bedrock check)

## Phase 4: User Story 2 - Cost Optimization
*Goal: Remove the expensive ECS/ALB infrastructure.*

- [x] T011 [US2] Destroy `ScriboFargateStack` using CDK (`cdk destroy ScriboFargateStack`)
- [x] T012 [US2] Verify ALB and ECS Cluster are removed in AWS Console
- [x] T013 [US2] Remove `ScriboFargateStack` instantiation from `backend/bin/scribo-fargate.ts`
- [x] T014 [US2] Delete `backend/lib/scribo-fargate-stack.ts` file

## Phase 5: Polish & Cleanup
*Goal: Finalize code and documentation.*

- [x] T015 Rename `backend/bin/scribo-fargate.ts` to `backend/bin/scribo-app.ts` (or similar generic name) if desired, or keep as is for now
- [x] T016 Update `README.md` or `DEPLOYMENT_GUIDE.md` with new deployment instructions

## Dependencies

- US1 (Deployment) must be completed and verified BEFORE US2 (Destruction) to ensure zero downtime (or minimal risk).
- T003, T004, T005 are prerequisites for T006.

## Implementation Strategy

1.  **Parallel Execution**: T003, T004, T005 can be drafted in parallel, but T006 requires them all.
2.  **MVP**: The MVP is T006 (Deployment). Once that works, the migration is effectively "live" for testing.
3.  **Safety**: T011 (Destroy) is the point of no return for the old infrastructure. Ensure T008-T010 are passed first.
