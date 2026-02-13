# Implementation Plan: Migrate to AWS App Runner

**Branch**: `002-migrate-app-runner` | **Date**: 2026-01-01 | **Spec**: [specs/002-migrate-app-runner/spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-migrate-app-runner/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Migrate the Scribo application from AWS ECS Fargate to AWS App Runner to significantly reduce monthly infrastructure costs (target < $10/mo). The implementation involves creating a new AWS CDK stack for App Runner, configuring it with the existing ECR image and environment variables, ensuring access to DynamoDB/Bedrock via IAM roles, and decommissioning the expensive ECS/ALB resources.

## Technical Context

**Language/Version**: Python 3.12 (Application), TypeScript (Infrastructure/CDK)
**Primary Dependencies**: FastAPI, AWS CDK (`aws-cdk-lib`), AWS App Runner
**Storage**: DynamoDB (Existing tables), S3 (Existing buckets)
**Testing**: Manual verification of deployment, existing E2E tests against new URL
**Target Platform**: AWS App Runner (Region: ap-northeast-1)
**Project Type**: Web Application (FastAPI Backend + htmx Frontend)
**Performance Goals**: Support up to 5 concurrent instances, handle cold starts gracefully.
**Constraints**: Monthly cost must be minimized (< $10).
**Scale/Scope**: Low traffic, cost-optimized architecture.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Strategic Learning Process**: N/A (Infrastructure migration only).
- **II. Serverless & Stateless Architecture**: **COMPLIANT**. App Runner is a fully managed, serverless container service that enforces statelessness, aligning perfectly with the constitution.
- **III. Cognitive Load Minimization**: N/A (No UX changes).
- **IV. Two-Tier Testing Strategy**: **COMPLIANT**. Verification will rely on E2E-style checks against the real AWS environment (App Runner URL).
- **V. Infrastructure as Code**: **COMPLIANT**. All changes are defined in AWS CDK (`backend/lib/scribo-app-runner-stack.ts`).

## Project Structure

### Documentation (this feature)

```text
specs/002-migrate-app-runner/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (N/A - no changes)
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
app/                    # Application code (unchanged)
backend/
├── bin/
│   └── scribo-fargate.ts           # CDK Entry point (updated)
└── lib/
    ├── scribo-app-runner-stack.ts  # NEW: App Runner Stack
    └── scribo-fargate-stack.ts     # DEPRECATED: To be removed
```

**Structure Decision**: The project follows a standard CDK structure in `backend/` and a Python FastAPI app in `app/`. The new infrastructure code will reside in a new stack file within `backend/lib/`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

None. The migration simplifies the architecture by removing the ALB and ECS cluster management.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
