# Research: Playwright E2E Tests

**Feature**: Playwright E2E Tests
**Status**: Complete

## 1. Dependency Management

**Decision**: Use `pytest-playwright`.
**Rationale**: It is the official pytest plugin for Playwright, providing fixtures like `page`, `context`, and `browser` out of the box. It also includes `pytest-base-url`.

**Implementation**:
- Add `pytest-playwright` to `app/requirements.txt`.
- Run `playwright install` in CI/CD.

## 2. Configuration (Base URL)

**Decision**: Use `pytest-base-url` fixture with CLI override.
**Rationale**: Simple and standard. Allows easy switching between localhost and deployed environments.

**Implementation**:
- `pytest.ini`: Set default `base_url = http://localhost:8000`.
- CI/CD: Override with `pytest --base-url=$BASE_URL`.

## 3. Execution Strategy

**Decision**: Sequential execution (`-n0`).
**Rationale**: E2E tests involving real AI calls and stateful interactions (DynamoDB) are prone to race conditions and rate limits if run in parallel.

**Implementation**:
- Add `-n0` (or `-p no:xdist`) to the pytest command in CI/CD and documentation.

## 4. CI/CD Workflow

**Decision**: Create a separate `e2e-test.yml`.
**Rationale**: E2E tests are slow and flaky. Separating them prevents blocking the main deployment pipeline for unit test failures and allows for independent scheduling/triggering.

**Implementation**:
- Workflow triggers: `workflow_dispatch` (manual) and `push` to main (optional, or scheduled).
- Steps:
    1. Install Python & Dependencies.
    2. `playwright install --with-deps`.
    3. Start FastAPI server (background).
    4. Run `pytest tests/e2e/playwright -n0`.

## 5. Selector Strategy

**Decision**: Use User-Facing Locators (`get_by_role`, `get_by_label`).
**Rationale**: Ensures tests verify the UI as a user sees it, making them more resilient to implementation details (like CSS class changes) and better at catching accessibility issues.

**Examples**:
- Button: `page.get_by_role("button", name="AIインタビュー")`
- Input: `page.get_by_label("論文のテーマ")`
