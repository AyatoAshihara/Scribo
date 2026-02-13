# Quickstart: Playwright E2E Tests

**Feature**: Playwright E2E Tests
**Status**: Draft

## Prerequisites

1.  **Install Dependencies**:
    ```bash
    pip install -r app/requirements.txt
    ```
    *(Note: Ensure `pytest-playwright` is in requirements.txt)*

2.  **Install Browsers**:
    ```bash
    playwright install chromium
    ```

## Running Tests Locally

1.  **Start the Application**:
    You need the app running in a separate terminal.
    ```bash
    cd app
    uvicorn main:app --reload --port 8000
    ```

2.  **Run Tests**:
    In a new terminal:
    ```bash
    # Run all Playwright tests
    pytest tests/e2e/playwright

    # Run with visible browser (headed mode) for debugging
    pytest tests/e2e/playwright --headed

    # Run against a deployed environment
    pytest tests/e2e/playwright --base-url=http://scribo-alb-760941679.ap-northeast-1.elb.amazonaws.com
    ```

## CI/CD

Tests run automatically on `workflow_dispatch` (manual trigger) via the `Playwright E2E Tests` workflow in GitHub Actions.

- **Artifacts**: If tests fail, a trace file and video will be uploaded as artifacts for debugging.
