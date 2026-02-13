# Data Model: Real E2E Tests

**Feature**: Real E2E Tests
**Status**: Reference Only (No Schema Changes)

## DynamoDB Tables

### InterviewSessionsTable

Used to store the state of the AI interview and the generated design proposal.

| Attribute | Type | Key Type | Description |
|-----------|------|----------|-------------|
| user_id | String | Partition Key | User identifier (e.g., "demo-user") |
| exam_id | String | Sort Key | Exam identifier (e.g., "IS-2024-1") |
| history | List | - | List of chat messages |
| current_proposal | Map | - | Generated design proposal (Theme, Breakdown, etc.) |
| status | String | - | Session status (e.g., "active") |
| updated_at | String | - | ISO 8601 timestamp |

## Test Data Strategy

- **User ID**: demo-user (Hardcoded in application for now)
- **Exam ID**: IS-2024-1 (Selected via UI)
- **Cleanup**: The test will delete the item with Key {'user_id': 'demo-user', 'exam_id': 'IS-2024-1'} after execution.
