# HTMX Flow Map (Next.js Replacement Plan)

## Purpose
HTMX dependency inventory and Next.js replacement plan for Phase 2-4.

## Current HTMX Inventory

### Global
- HTMX scripts loaded in base template.
  - Source: /app/templates/base.html
- HTMX error handler in app script.
  - Source: /app/static/js/app.js

### Page: Index (Dashboard)
- Dynamic exam list loaded via HTMX.
  - Source: /app/templates/pages/index.html
  - Trigger: initial load and tab switches
  - Endpoint: /api/exams/partial/list?exam_type=IS|PM|SA&with_status=true
  - Loading UI: #loading-indicator (htmx-indicator)

### Page: Design List (Modal)
- Exam list inside modal loaded via HTMX.
  - Source: /app/templates/pages/design_list.html
  - Trigger: initial load and tab switches
  - Endpoint: /api/exams/partial/list?exam_type=IS|PM|SA&mode=select_design
  - Loading UI: #modal-loading (htmx-indicator)

### Page: Problem (Answer)
- Problem detail + answer submission handled in Alpine.js.
  - Source: /app/templates/pages/problem.html
  - Endpoints:
    - /api/exams/detail?exam_type=...&problem_id=...
    - /api/answers (draft/submitted)
    - /api/scoring (submit -> scoring)

### Page: Design Wizard
- Design view/edit handled in Alpine.js.
  - Source: /app/templates/pages/design_wizard.html
  - Endpoints:
    - /api/designs/{exam_id}
    - /api/designs (save)

### Page: Result
- Scoring result handled in Alpine.js.
  - Source: /app/templates/pages/result.html
  - Endpoint: /api/scoring/{submission_id}

## Replacement Plan (Next.js)

### Shared Client Component: ExamList
- Inputs: examType, variant (dashboard|select-design), withStatus
- Data sources:
  - /api/exams?exam_type=IS|PM|SA
  - /api/exams/status?exam_type=IS|PM|SA (for status badges)
- Behavior:
  - Fetch exams on mount and when examType changes
  - If withStatus=true, fetch status and merge by problem_id
  - Provide loading, empty, error states

### Page: Index (Dashboard)
- Replace HTMX list with ExamList client component.
- Replace tab click handler with state update + refetch.
- Keep existing layout and sc-* components.

### Page: Design List Modal
- Replace HTMX list in modal with ExamList client component.
- Render list items as "select design" variant:
  - CTA: "設計" link
  - Compact list layout (existing design list style)

### Page: Problem (Answer)
- Replace Alpine + HTMX with Next.js client page.
- Fetch problem detail via /api/exams/detail.
- Save answers (draft/submitted) via /api/answers.
- Trigger scoring via /api/scoring and link to result page.

### Page: Design Wizard
- Replace Alpine view with Next.js client page.
- Load/save design via /api/designs.
- Show JSON editors for breakdown/structure/module_map.

### Page: Result
- Replace Alpine view with Next.js client page.
- Fetch /api/scoring/{submission_id} and show question breakdown.

## API Considerations

### Current
- /api/exams/partial/list returns HTML and is used only by HTMX.

### Proposed (Optional Optimization)
- New endpoint: /api/exams/list?exam_type=IS&include_status=true
  - Returns JSON with merged status to avoid 2 calls.
  - Backward compatible: keep existing partial endpoint until cutover complete.

## UX/UI Guidance (Applied Rules)

### Object-Oriented UI (OOUI)
- Primary object: "問題" (Problem)
- Collection view: list/grid of problems with status
- Actions belong to the object (問題カード内の "解答" / "設計")

### HIG Principles
- Immediate feedback on tab switch (loading state)
- Errors appear in the list area, not as global alerts
- Keep selection state visible (active tab)

### Interaction Design
- No extra motion unless explicitly requested
- Use existing loading spinners and skeletons if available

### Baseline UI Constraints
- Use existing sc-* components and Mint Green tokens
- No new gradients, no new fonts, no new animation

## Decommission Plan
- After Next.js replacement:
  - Remove HTMX scripts from base template
  - Remove HTMX config/error handler in app/static/js/app.js
  - Remove /api/exams/partial/list usage in templates
  - Keep /api/exams/partial/list until migration completion
