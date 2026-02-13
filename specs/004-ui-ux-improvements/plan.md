# Implementation Plan - UI/UX Improvements & Answer Input

## Technical Context

- **Dashboard**: Currently \pp/templates/pages/index.html\ contains a "Welcome Modal" and step-by-step guide. The exam list is loaded via htmx or rendered server-side?
    - Checked \exams.py\: \get_exams\ returns JSON/list.
    - Checked \index.html\: It seems to use Alpine \indexPage()\ but I didn't see the exam list rendering in the snippet. I need to ensure the exam list is rendered.
    - *Correction*: \index.html\ likely has an \hx-get\ or similar to load exams, or it's passed in context. \main.py\ passes \{"request": request, "title": "ŽŽŒ±ˆê——"}\. It doesn't pass exams. So \index.html\ must fetch them.
    - *Action*: I need to check \index.html\ again to see how exams are loaded.
- **Problem Page**: \pp/templates/pages/problem.html\ has a 2-column layout.
    - Left: Problem text (S3).
    - Right: Answer input (currently tabbed plain textareas).
    - **State**: Uses Alpine.js \problemViewer\.
    - **Persistence**: Currently \localStorage\ only.
- **Backend**:
    - \pp/routers/answers.py\ handles submissions.
    - \SubmissionTable\ (DynamoDB) stores results.
    - **Limitation**: \submit_answer\ always creates a NEW submission_id.

## Constitution Check

- [x] **Stateless**: Uses DynamoDB for persistence.
- [x] **Frontend**: Uses htmx/Alpine.js.
- [x] **Testing**: Will add E2E tests for the new flow.
- [x] **IaC**: No new resources needed (reusing SubmissionTable), but might need to adjust API logic.

## Phase 0: Research & Prototyping

1.  **Dashboard Exam List**:
    - Verify how exams are currently loaded in \index.html\.
    - If it's hidden behind the modal, bring it to front.
2.  **Answer Persistence**:
    - Test if \SubmissionTable\ can be used for drafts.
    - Design the API change for \POST /api/answers\ to support updates.
3.  **Markdown Editor**:
    - Decide on a lightweight Markdown editor (e.g., EasyMDE) or just styled textarea.
    - *Decision*: Start with styled textarea + Markdown preview tab (simple).

## Phase 1: Design & Contracts

1.  **Data Model**:
    - Update \AnswerSubmission\ model to include optional \submission_id\ and \status\.
2.  **API Contract**:
    - \POST /api/answers\: Support \submission_id\ to update.
    - \GET /api/answers/{submission_id}\: Ensure it returns drafts.

## Phase 2: Implementation

### Step 1: Dashboard Simplification
- Edit \pp/templates/pages/index.html\.
- Remove Welcome Modal and Steps.
- Ensure Exam List is the primary view.

### Step 2: Backend - Answer Drafts
- Edit \pp/routers/answers.py\.
- Update \submit_answer\ to handle updates.
- Add \status\ field.

### Step 3: Problem Page - Layout & Input
- Edit \pp/templates/pages/problem.html\.
- Adjust layout classes (remove max-width constraints or increase them).
- Replace tabbed input with a single Markdown-friendly textarea (or keep tabs if "Question A/B/C" structure is strict).
    - *Note*: IPA exams have specific questions (ƒA, ƒC, ƒE). Keeping tabs might be better for structure, but user asked for "Markdown syntax support". I will enable Markdown in the existing textareas.
- Implement "Auto-save" calling the new API.
- Implement "Submit for Scoring".

### Step 4: E2E Testing
- Update \	ests/e2e/playwright/test_interview_flow.py\ or create new test.
- Verify Dashboard -> Problem -> Write -> Auto-save -> Submit.

## Phase 3: Review & Refine
- Verify against Success Criteria.
- Check mobile responsiveness.
