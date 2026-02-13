# Implementation Plan: Fix UI Issues

**Branch**: `005-fix-ui-issues` | **Date**: 2026-01-04 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/005-fix-ui-issues/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Fix two reported UI issues:
1.  **Side Menu**: Ensure navigation items are visible and correctly rendered in the sidebar.
2.  **Answer Input**: Update the textarea style to have standard rounded corners instead of fully rounded ones.

## Technical Context

**Language/Version**: Python 3.11, HTML, Alpine.js
**Primary Dependencies**: FastAPI, htmx, Tailwind CSS, DaisyUI
**Storage**: N/A
**Testing**: Manual verification, Playwright (optional)
**Target Platform**: Web (ECS Fargate)
**Project Type**: Web application
**Performance Goals**: N/A
**Constraints**: Must use existing Tailwind/DaisyUI classes.
**Scale/Scope**: Small UI fixes.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Strategic Learning Process**: N/A
- **II. Serverless & Stateless Architecture**: Compliant
- **III. Cognitive Load Minimization**: Compliant (Fixes improve UX)
- **IV. Two-Tier Testing Strategy**: Compliant
- **V. Infrastructure as Code**: N/A

## Project Structure

### Documentation (this feature)

```text
specs/005-fix-ui-issues/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
app/
├── templates/
│   ├── base.html        # Sidebar fix
│   └── pages/
│       └── problem.html # Answer input fix
```

**Structure Decision**: Modifying existing templates in `app/templates`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

N/A


| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
