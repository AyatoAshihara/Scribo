# Scribo Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-12-29

## Active Technologies
- Python 3.12 (as per deploy.yml) + pytest, pytest-playwright (to be added) (001-playwright-e2e-tests)
- DynamoDB (Real resources used in E2E) (001-playwright-e2e-tests)
- Python 3.12 (Application), TypeScript (Infrastructure/CDK) + FastAPI, AWS CDK (`aws-cdk-lib`), AWS App Runner (002-migrate-app-runner)
- DynamoDB (Existing tables), S3 (Existing buckets) (002-migrate-app-runner)
- Python 3.12 + FastAPI, Playwright, boto3, pytest (003-real-e2e-tests)
- DynamoDB (Table: InterviewSessionsTable) (003-real-e2e-tests)
- Python 3.11, HTML, Alpine.js + FastAPI, htmx, Tailwind CSS, DaisyUI (005-fix-ui-issues)

- Python 3.12 (FastAPI), TypeScript (CDK), JavaScript (Alpine.js) + `fastapi`, `boto3`, `uvicorn`, `jinja2`, `pydantic` (001-ai-design-interview)

## Project Structure

```text
backend/
frontend/
tests/
```

## Commands

cd src; pytest; ruff check .

## Code Style

Python 3.12 (FastAPI), TypeScript (CDK), JavaScript (Alpine.js): Follow standard conventions

## Recent Changes
- 005-fix-ui-issues: Added Python 3.11, HTML, Alpine.js + FastAPI, htmx, Tailwind CSS, DaisyUI
- 005-fix-ui-issues: Added Python 3.11, HTML, Alpine.js + FastAPI, htmx, Tailwind CSS, DaisyUI
- 005-fix-ui-issues: Added Python 3.11, HTML, Alpine.js + FastAPI, htmx, Tailwind CSS, DaisyUI


<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
