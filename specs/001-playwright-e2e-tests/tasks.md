# Tasks: Playwright E2E Tests

**Branch**: `001-playwright-e2e-tests`
**Spec**: [spec.md](./spec.md)
**Plan**: [plan.md](./plan.md)

## Phase 1: Setup
*Goal: Install dependencies and configure the test environment.*

- [x] T001 Add `pytest-playwright` to `app/requirements.txt`
- [x] T002 Update `app/pytest.ini` to configure Playwright defaults (base_url, timeouts)

## Phase 2: Foundational
*Goal: Establish the directory structure for E2E tests.*

- [x] T003 Create `app/tests/e2e/playwright/__init__.py` and `app/tests/e2e/playwright/conftest.py`

## Phase 3: User Story 1 - Critical Path Verification
*Goal: Verify the core user journey (Top -> Interview -> Generate) in a real browser.*
*Independent Test: Run `pytest tests/e2e/playwright/test_interview_flow.py` locally.*

- [x] T004 [US1] Create `app/tests/e2e/playwright/test_interview_flow.py` with navigation test (Top -> Problem)
- [x] T005 [US1] Implement "Open AI Interview" test in `app/tests/e2e/playwright/test_interview_flow.py`
- [x] T006 [US1] Implement "Chat Interaction" test in `app/tests/e2e/playwright/test_interview_flow.py` (Real API)
- [x] T007 [US1] Implement "Generate & Verify" test in `app/tests/e2e/playwright/test_interview_flow.py`

## Phase 4: User Story 2 - CI/CD Integration
*Goal: Automate E2E tests in the CI pipeline.*
*Independent Test: Trigger the workflow manually in GitHub Actions.*

- [x] T008 [US2] Create `.github/workflows/playwright-e2e.yml` with Playwright setup, artifacts, and retries

## Phase 5: Polish
*Goal: Finalize documentation and cleanup.*

- [x] T009 Update `README.md` with E2E test instructions (referencing `quickstart.md`)

## Dependencies

```mermaid
graph TD
    T001 --> T002
    T002 --> T003
    T003 --> T004
    T004 --> T005
    T005 --> T006
    T006 --> T007
    T001 --> T008
    T007 --> T008
```

## Parallel Execution Examples

**User Story 1 (Critical Path)**:
- Developer A implements the navigation and modal opening (T004, T005).
- Developer B implements the chat interaction and generation logic (T006, T007) - *Note: T006 depends on T005 logic, so strict parallelism is limited here, but they can be coded concurrently if the file structure is agreed upon.*

**User Story 2 (CI/CD)**:
- Can be implemented (T008) in parallel with the test writing (Phase 3), but can only be fully verified once tests exist.

## Implementation Strategy
- **MVP First**: Focus on the "Happy Path" for the AI Interview.
- **Real Resources**: Tests will hit the real Bedrock API and DynamoDB.
- **Sequential**: Tests are designed to run one after another to avoid rate limits.
