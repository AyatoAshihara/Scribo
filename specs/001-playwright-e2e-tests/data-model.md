# Data Model: Playwright E2E Tests

**Feature**: Playwright E2E Tests
**Status**: Draft

## Test Data Strategy

Since we are using **real AWS resources** (DynamoDB) and **no cleanup** (MVP), the test data strategy focuses on isolation via unique identifiers.

### Test Session Isolation

Each test run will generate a unique `exam_id` (or `problem_id`) to ensure that state from previous runs does not interfere with the current run.

- **Format**: `e2e-test-{timestamp}-{uuid}`
- **Usage**:
    - `problem_id` in URL: `/exam/r06h_sc_pm_01/{unique_id}`
    - `exam_id` in DynamoDB: Used as the partition key for `InterviewSessionsTable` and `DesignsTable`.

### Data Persistence

Data created during tests will persist in the following DynamoDB tables:
- `InterviewSessionsTable`: Chat history.
- `DesignsTable`: Generated design proposals.

**Impact**: Minimal. Text data is small.
**Mitigation**: Future enhancement can add a TTL (Time-To-Live) attribute to test records or a scheduled cleanup script.

## Entities

### Browser Context
- **Viewport**: 1280x720 (Desktop)
- **Base URL**: Configurable (default: `http://localhost:8000`)
- **Video/Trace**: Retain on failure only (to save storage).
