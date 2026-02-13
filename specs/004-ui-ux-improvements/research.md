# Research: UI/UX Improvements & Answer Input

## 1. Dashboard Simplification

**Current State**:
- `index.html` contains a "Welcome Modal", "Hero Section", "Learning Flow", and "Stats".
- Exam list is loaded via htmx into `#exam-list`.

**Decision**:
- Remove all introductory sections.
- Keep the "Exam List" header and tabs.
- Ensure the exam list loads immediately.
- **Rationale**: User wants immediate access (OOUI).

## 2. Answer Persistence (Auto-save)

**Current State**:
- `problem.html` uses `localStorage` via Alpine.js.
- `answers.py` `POST /api/answers` creates a NEW submission every time.
- `SubmissionTable` uses `submission_id` as PK.

**Challenge**:
- How to identify "my draft" without authentication?
- `SubmissionTable` is designed for final submissions.

**Decision**:
- **Frontend**: Generate a `submission_id` (UUID) on the client side (or fetch from server) and store it in `localStorage` keyed by `problem_id`.
- **Backend**: Update `POST /api/answers` to accept an optional `submission_id`.
    - If provided and exists: Update the record.
    - If not provided: Create new.
- **Status Field**: Add `status` ("draft", "submitted") to distinguish.
- **Rationale**: Reuses existing table without schema changes (NoSQL flexibility).

## 3. Markdown Support

**Current State**:
- `textarea` in `problem.html`.

**Decision**:
- Keep `textarea` but enable Markdown syntax.
- Add a simple "Preview" tab or toggle to render Markdown (using a library like `marked.js` or just server-side rendering if needed, but client-side is faster).
- **Rationale**: User asked for "Markdown syntax support", not necessarily a full WYSIWYG.

## 4. Layout Optimization

**Current State**:
- `problem.html` uses `max-w-7xl` (or similar) and `grid-cols-1 lg:grid-cols-2`.
- Margins are large.

**Decision**:
- Change container to `max-w-[95%]` or `w-full px-4`.
- Ensure `h-[calc(100vh-8rem)]` is effective for independent scrolling.
- **Rationale**: Maximizes screen real estate for reading/writing.
