# Feature Specification: Playwright E2E Tests

**Feature Branch**: `001-playwright-e2e-tests`  
**Created**: 2025-12-29  
**Status**: Draft  
**Input**: User description: "praywright でe2eテストして"

## Clarifications

### Session 2025-12-29
- Q: How should AI interactions be tested? → A: Real API calls (verify full integration).
- Q: Target environment for tests? → A: Configurable via `BASE_URL` env var (default: localhost).
- Q: Browser coverage? → A: Chromium only (MVP).
- Q: CI Integration strategy? → A: Separate workflow file (e.g., `e2e-test.yml`) to avoid blocking fast feedback.
- Q: Test data cleanup? → A: No cleanup (MVP). Test data will persist in the dev/staging environment.
- Q: Execution mode? → A: Sequential execution to avoid rate limits and state collisions.
- Q: CI Artifacts? → A: Yes (Upload Traces & Video on failure).
- Q: Flakiness handling in CI? → A: Enable retries (2 max) to handle transient network/rendering issues.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Critical Path Verification (Priority: P1)

As a developer, I want to verify that the core user journey (from top page to design generation) works correctly in a real browser environment so that I can catch frontend-specific bugs (like JS errors or UI binding issues) before deployment.

**Why this priority**: This is the primary value of E2E testing; ensuring the app works for the user. Recent bugs involved UI interactivity which backend tests missed.

**Independent Test**: Can be tested by running the Playwright suite locally against a running dev server.

**Acceptance Scenarios**:

1. **Given** the application is running, **When** a user navigates to the top page and selects an exam, **Then** they should see the problem selection page.
2. **Given** a user is on the Design Wizard page, **When** they click "AI Interview", **Then** the chat modal should open and allow interaction.
3. **Given** the AI Interview modal is open, **When** the user completes the chat and clicks "Generate", **Then** the design proposal should be reflected in the wizard forms.

---

### User Story 2 - CI/CD Integration (Priority: P2)

As a team member, I want E2E tests to run automatically in the CI pipeline so that regressions are blocked from being merged to the main branch.

**Why this priority**: Automated protection is essential for maintaining stability as the codebase grows.

**Independent Test**: Can be tested by pushing a commit and verifying the GitHub Actions workflow execution.

**Acceptance Scenarios**:

1. **Given** a new pull request or push to main, **When** the CI pipeline runs, **Then** the Playwright tests should execute and report pass/fail status.

### Edge Cases

- What happens when the backend API is slow or times out? (Tests should have appropriate timeouts)
- What happens if the browser environment (e.g., headless mode) behaves differently than a real user?
- How does the test handle the non-deterministic nature of AI responses? (Should verify structure of response, not exact text)
- **Data Accumulation**: Test runs will create new records in DynamoDB. Since no cleanup is performed, the database size will grow over time. This is accepted for the MVP.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST include an automated browser testing framework capable of executing scenarios in a real browser environment (Chromium).
- **FR-002**: System MUST be configured to run browser tests against the target environment using a configurable `BASE_URL` environment variable (defaulting to localhost).
- **FR-003**: Tests MUST verify the "AI Interview" button functionality (opening the modal).
- **FR-004**: Tests MUST verify the chat interaction flow using real backend API calls to Bedrock (no mocking).
- **FR-005**: Tests MUST verify that generated content from the AI is correctly applied to the Design Wizard fields (Title, Breakdown, Structure).
- **FR-006**: CI pipeline MUST be updated to include a NEW, separate workflow file (e.g., `e2e-test.yml`) that installs dependencies and runs the browser tests.
- **FR-007**: Tests MUST be configured to run sequentially (not in parallel) to prevent rate limiting and data collisions.
- **FR-008**: CI workflow MUST be configured to upload Playwright traces and videos as artifacts upon test failure.
- **FR-009**: CI workflow MUST be configured with automatic retries (max 2) to handle transient failures.

### Key Entities *(include if feature involves data)*

- **Test Session**: Represents a single execution of the E2E suite.
- **Browser Context**: The isolated browser environment for each test.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Critical path test (Top -> Interview -> Generate) completes successfully in under 60 seconds (excluding AI latency).
- **SC-002**: CI pipeline executes the full E2E suite and reports results within 10 minutes.
- **SC-003**: 100% of the "AI Interview" button click functionality is covered by automated tests.
- **SC-004**: Tests must handle variable latency of real AI responses (up to 120s) without timing out.
