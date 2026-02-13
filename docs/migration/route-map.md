# Route Map (Current FastAPI + htmx)

This document captures the current HTML routes, API endpoints, and template dependencies to guide the Amplify + Next.js + Lambda migration.

## HTML Routes (Jinja2)

| Route | Purpose | Template | Notes |
| --- | --- | --- | --- |
| / | Top page (exam list) | app/templates/pages/index.html | Uses htmx partials |
| /exam/{exam_type}/{problem_id} | Problem view + answer | app/templates/pages/problem.html | problem_id is URL-encoded |
| /result/{submission_id} | Scoring result | app/templates/pages/result.html | Depends on scoring API |
| /modules | Modules (assets) management | app/templates/pages/modules.html | CRUD + rewrite |
| /designs | Design list | app/templates/pages/design_list.html | Uses status APIs |
| /design/{exam_type}/{problem_id} | Design wizard | app/templates/pages/design_wizard.html | problem_id is URL-encoded |
| /health | Health check | (JSON) | For ALB/liveness |

## API Routes

### Exams

| Method | Route | Purpose | Notes |
| --- | --- | --- | --- |
| GET | /api/exams | Exam list for frontend | Query: exam_type (default IS) |
| GET | /api/exams/detail | Problem detail | Query: exam_type, problem_id |
| GET | /api/exams/partial/list | HTML partial for exam list | htmx / Jinja2 partial |
| GET | /api/exams/status | All problems status | Query: exam_type |
| GET | /api/exams/{exam_type}/{problem_id}/status | Single problem status | For cards/OOUI |

### Answers

| Method | Route | Purpose | Notes |
| --- | --- | --- | --- |
| POST | /api/answers | Save answers | Body: AnswerSubmission |
| GET | /api/answers/{submission_id} | Get answer | Returns AnswerDetail |

### Scoring

| Method | Route | Purpose | Notes |
| --- | --- | --- | --- |
| POST | /api/scoring | Score submission | Body: submission_id, Bedrock |
| GET | /api/scoring/{submission_id} | Get scoring result | Requires status=scored |

### Modules (Assets)

| Method | Route | Purpose | Notes |
| --- | --- | --- | --- |
| GET | /api/modules | List modules | Demo user |
| POST | /api/modules | Create module | Demo user |
| GET | /api/modules/{module_id} | Module detail | Demo user |
| PUT | /api/modules/{module_id} | Update module | Demo user |
| DELETE | /api/modules/{module_id} | Delete module | Demo user |
| POST | /api/modules/seed | Seed demo data | Demo only |
| POST | /api/modules/rewrite | Rewrite content | Bedrock |

### Designs

| Method | Route | Purpose | Notes |
| --- | --- | --- | --- |
| GET | /api/designs/ | List designs | Demo user |
| GET | /api/designs/{exam_id} | Get design | Returns empty if missing |
| POST | /api/designs | Save design | Upsert |

### Interview

| Method | Route | Purpose | Notes |
| --- | --- | --- | --- |
| GET | /api/interview/sessions/{exam_id} | Get interview session | Auto-create if missing |
| POST | /api/interview/chat/{exam_id} | Stream chat | SSE (text/event-stream) |
| POST | /api/interview/generate/{exam_id} | Generate design proposal | Uses InterviewService |

## Templates and Partials

| Template | Type | Used By |
| --- | --- | --- |
| app/templates/pages/index.html | Page | / |
| app/templates/pages/problem.html | Page | /exam/... |
| app/templates/pages/result.html | Page | /result/... |
| app/templates/pages/modules.html | Page | /modules |
| app/templates/pages/design_list.html | Page | /designs |
| app/templates/pages/design_wizard.html | Page | /design/... |
| app/templates/components/problem_card.html | Partial | /api/exams/partial/list (with_status) |
| app/templates/components/interview_modal.html | Partial | Interview UI |

## Migration Notes (Draft)
- HTML routes will be re-implemented in Next.js (SSR).
- htmx partials should be replaced with Next.js server actions or API fetches.
- /api/exams/partial/list is HTML-only and can be retired after UI migration.
- /health should remain as a separate API endpoint for Lambda and monitoring.
