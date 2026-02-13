# Research: Real E2E Tests

**Feature**: Real E2E Tests (No Mocks)
**Status**: Complete
**Date**: 2026-01-01

## Technical Decisions

### 1. AWS Integration Strategy
- **Decision**: Use oto3 directly in the test teardown for cleanup.
- **Rationale**: The application uses oto3 for runtime logic. Using it in tests ensures consistency and allows direct manipulation of DynamoDB for cleanup without relying on API endpoints (which might not exist for deletion).
- **Alternatives**:
    - *API-based cleanup*: Add a DELETE endpoint to the API. (Rejected: Security risk to expose delete in production just for tests).
    - *No cleanup*: (Rejected: Pollutes DB).

### 2. Test Configuration
- **Decision**: Use pytest fixtures to inject AWS credentials if needed, but rely on the environment's AWS profile/env vars by default.
- **Rationale**: oto3 automatically handles credential resolution. CI/CD pipelines (GitHub Actions) can provide OIDC credentials or secrets. Local dev uses ~/.aws/credentials.
- **Constraint**: The test environment MUST have access to InterviewSessionsTable and edrock-runtime.

### 3. Timeout Configuration
- **Decision**: Set Playwright test timeout to 5 minutes (300s) and specific assertion timeouts to 90s for AI generation.
- **Rationale**: Claude 3.5 Sonnet generation can take 30-60s. Network latency adds overhead. 90s is a safe upper bound for the "Generate" action.

## Unknowns Resolved

| Unknown | Resolution | Source |
|---------|------------|--------|
| DynamoDB Table Name | InterviewSessionsTable (default) | pp/config.py |
| Bedrock Model ID | nthropic.claude-3-5-sonnet-20240620-v1:0 | pp/config.py |
| User ID for Test | demo-user (Hardcoded in router) | pp/routers/interview.py |
| Cleanup Key | Partition Key: user_id, Sort Key: exam_id | pp/services/interview.py |

## Implementation Details

### Cleanup Logic
`python
import boto3
dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('InterviewSessionsTable')
table.delete_item(Key={'user_id': 'demo-user', 'exam_id': 'IS-2024-1'}) # Example ID
`

### Test Marker
Use @pytest.mark.real_e2e to guard the test.
Add this marker to pytest.ini to avoid warnings.
