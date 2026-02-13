# Tasks: UI/UX Improvements & Answer Input

**Feature Branch**: `004-ui-ux-improvements`
**Status**: Ready
**Total Tasks**: 15

## Phase 1: Setup

- [x] T001 Verify project structure and dependencies

## Phase 2: Foundational (Backend API)

**Goal**: Enable answer persistence (drafts) and updates.
**Independent Test**: Use `curl` or Postman to `POST /api/answers` with a `submission_id` and verify it updates the existing record instead of creating a new one.

- [x] T002 [P] Update `AnswerSubmission` model in `app/routers/answers.py` to include optional `submission_id` and `status` field
- [x] T003 [P] Update `submit_answer` logic in `app/routers/answers.py` to handle updates (upsert) based on `submission_id`
- [x] T004 [P] Update `submit_answer` in `app/routers/answers.py` to persist `status` ("draft" or "submitted") to DynamoDB

## Phase 3: User Story 1 - Simplified Dashboard (Priority: P1)

**Goal**: Users see the exam list immediately upon landing.
**Independent Test**: Open `http://localhost:8000/` and verify the Exam List is visible without modals or scrolling through intro text.

- [x] T005 [US1] Remove Welcome Modal and Steps HTML/Alpine logic from `app/templates/pages/index.html`
- [x] T006 [US1] Remove Hero Section, Learning Flow, and Stats sections from `app/templates/pages/index.html`
- [x] T007 [US1] Adjust `app/templates/pages/index.html` layout to display Exam List as the primary content immediately

## Phase 4: User Story 2 - Optimized Problem Page & Answer Input (Priority: P1)

**Goal**: Users can read and write efficiently with auto-save.
**Independent Test**: Open a problem page, type in the answer area, wait 30s (or trigger save), reload page, and verify content persists. Check DynamoDB for "draft" status.

- [x] T008 [US2] Update `app/templates/pages/problem.html` main container width to `max-w-[95%]` or `w-full px-4` to reduce margins
- [x] T009 [US2] Update `app/templates/pages/problem.html` CSS/classes to ensure independent scrolling for the problem text column
- [x] T010 [US2] Update `app/templates/pages/problem.html` answer input area to support Markdown (or style as code/text) and ensure it's always visible
- [x] T011 [US2] Implement client-side logic in `app/templates/pages/problem.html` (Alpine.js) to generate/store `submission_id` in localStorage
- [x] T012 [US2] Implement "Auto-save" function in `app/templates/pages/problem.html` that calls `POST /api/answers` with `status=draft`
- [x] T013 [US2] Implement "Submit for Scoring" button in `app/templates/pages/problem.html` that calls `POST /api/answers` with `status=submitted`
- [x] T014 [US2] Add a clear navigation link/button to "Design Wizard" in `app/templates/pages/problem.html`

## Phase 5: Polish & Cross-Cutting Concerns

**Goal**: Verify end-to-end flow.

- [x] T015 Create or update E2E test in `tests/e2e/playwright/test_ui_ux.py` to verify Dashboard load and Problem Page auto-save flow

## Dependencies

1. **T002-T004 (Backend)** must be completed before **T012-T013 (Frontend Save)** can be fully integrated.
2. **T005-T007 (Dashboard)** are independent of other tasks.
3. **T008-T010 (Layout)** can be done in parallel with Backend tasks.

## Parallel Execution Examples

- **Developer A**: Works on Phase 2 (Backend API) - T002, T003, T004.
- **Developer B**: Works on Phase 3 (Dashboard) - T005, T006, T007.
- **Developer C**: Works on Phase 4 (Layout) - T008, T009, T010.

## Implementation Strategy

1. **MVP**: Implement Backend API (Phase 2) and Dashboard Simplification (Phase 3).
2. **Increment**: Implement Problem Page Layout and Auto-save (Phase 4).
3. **Finalize**: Run E2E tests.
