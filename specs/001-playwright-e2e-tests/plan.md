# Implementation Plan: Playwright E2E Tests

**Branch**: `001-playwright-e2e-tests` | **Date**: 2025-12-29 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-playwright-e2e-tests/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement automated E2E tests using Playwright to verify the core user journey (Top -> Design Wizard -> AI Interview -> Generation) in a real browser environment. Tests will run sequentially against a configurable target environment (default: localhost) and use real AWS resources (Bedrock, DynamoDB) as per the Constitution.

## Technical Context

**Language/Version**: Python 3.12 (as per Dockerfile)
**Primary Dependencies**: pytest, pytest-playwright (to be added)
**Storage**: DynamoDB (Real resources used in E2E)
**Testing**: pytest (existing), Playwright (new)
**Target Platform**: Chromium (MVP)
**Project Type**: Web application (FastAPI + htmx)
**Performance Goals**: Critical path < 60s (excluding AI latency)
**Constraints**: Sequential execution to avoid rate limits; No data cleanup (MVP)
**Scale/Scope**: 1 critical user journey

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **[I] Strategic Learning Process**: N/A (Testing feature)
- **[II] Serverless & Stateless**: Tests run externally, interacting with the stateless app.
- **[III] Cognitive Load**: N/A
- **[IV] Two-Tier Testing Strategy**: **COMPLIANT**. Spec explicitly states "Real API calls (verify full integration)" and "no mocking" for AI interactions.
- **[V] Infrastructure as Code**: CI/CD pipeline changes will be defined in `.github/workflows`.

## Project Structure

### Documentation (this feature)

```text
specs/001-playwright-e2e-tests/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (Test Data Strategy)
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
app/
├── requirements.txt     # Add pytest-playwright
└── tests/
    ├── conftest.py      # Add Playwright fixtures/config
    └── e2e/
        └── playwright/  # New directory for Playwright tests
            ├── __init__.py
            └── test_interview_flow.py
.github/
└── workflows/
    └── e2e-test.yml     # New workflow file
```

**Structure Decision**: Create a dedicated `tests/e2e/playwright` directory to clearly separate browser-based tests from API-based E2E tests.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

None.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
