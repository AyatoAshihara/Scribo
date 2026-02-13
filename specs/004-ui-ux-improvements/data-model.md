# Data Model: UI/UX Improvements

## Entities

### AnswerSubmission (Update)

Represents a user's answer to a problem.

| Field | Type | Description | Notes |
|-------|------|-------------|-------|
| `submission_id` | UUID | Unique identifier | Optional in POST (create new), Required for Update |
| `exam_type` | String | Exam category (IS, PM, SA) | |
| `problem_id` | String | Problem ID | |
| `answers` | Map<String, String> | Answers per question (ア, イ, ウ) | Markdown content allowed |
| `status` | String | "draft" | "submitted" | New field |
| `submitted_at` | DateTime | Timestamp | Updated on save |

## DynamoDB Schema (SubmissionTable)

| Attribute | Type | Description |
|-----------|------|-------------|
| `PK` | String | `SUBMISSION#{submission_id}` |
| `SK` | String | `ANSWER` |
| `status` | String | "draft" or "submitted" |
| ... | ... | (Existing fields) |
