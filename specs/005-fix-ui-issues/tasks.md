# Tasks: Fix UI Issues

**Feature Branch**: `005-fix-ui-issues`
**Spec**: [spec.md](spec.md)

## Phase 1: Setup
*Goal: Prepare environment for UI fixes.*

- [x] T001 Verify local environment is running and accessible (see quickstart.md)

## Phase 2: Foundational
*Goal: Ensure base templates are ready for modification.*

- [x] T002 [P] Verify `app/templates/base.html` structure matches DaisyUI drawer requirements

## Phase 3: User Story 1 - Fix Side Menu Display (Priority: P1)
*Goal: Ensure navigation items are visible and correctly rendered in the sidebar.*

**Independent Test**: Load any page and verify sidebar content is visible.

- [x] T003 [US1] Fix sidebar visibility/z-index issues in `app/templates/base.html`
- [x] T004 [US1] Ensure sidebar text contrast is correct in `app/templates/base.html`

## Phase 4: User Story 2 - Update Answer Field Style (Priority: P2)
*Goal: Update the textarea style to have standard rounded corners.*

**Independent Test**: Check answer input on problem page.

- [x] T005 [US2] Update textarea border radius class in `app/templates/pages/problem.html`

## Phase 5: Polish & Verification
*Goal: Final verification of UI fixes.*

- [x] T006 Verify fixes on both desktop and mobile viewports
- [x] T007 Ensure no regression in other UI elements

## Dependencies

1. **Setup** (Phase 1) -> **Foundational** (Phase 2)
2. **Foundational** (Phase 2) -> **US1** (Phase 3) & **US2** (Phase 4) [Parallelizable]
3. **US1** & **US2** -> **Polish** (Phase 5)

## Parallel Execution Opportunities

- **US1** (Side Menu) and **US2** (Answer Input) modify different files and can be executed in parallel.

## Implementation Strategy

1. **MVP**: Fix the side menu (US1) as it is a critical usability issue.
2. **Enhancement**: Update the answer input style (US2).
