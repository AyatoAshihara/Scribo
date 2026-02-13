# Data Model: Migrate to AWS App Runner

**Feature**: Migrate to AWS App Runner
**Status**: No Changes

This feature is a pure infrastructure migration. No changes are made to the DynamoDB schema or application data models.

## Existing Entities (Reference)

- **Exam**: Stores exam questions (Partition Key: `exam_id`).
- **Submission**: Stores user answers and scores (Partition Key: `submission_id`).
- **Module**: Stores preparation modules.
- **Design**: Stores essay designs.
