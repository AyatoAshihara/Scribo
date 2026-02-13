# Feature Specification: Fix UI Issues

**Feature Branch**: `005-fix-ui-issues`
**Created**: 2026-01-04
**Status**: Draft
**Input**: User description: "解答欄が丸くなっているのをやめたい\nサイドメニューに何も表示されていないバグを解消したい"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fix Side Menu Display (Priority: P1)

The side menu (navigation drawer) is currently not displaying its content correctly, appearing empty to the user. It should display the application's navigation links and other relevant information to allow users to navigate the application.

**Why this priority**: Navigation is essential for the user to move around the application. An empty sidebar breaks the core usability.

**Independent Test**: Can be tested by loading any page (e.g., the dashboard or exam page) and verifying that the sidebar contains visible navigation items.

**Acceptance Scenarios**:

1. **Given** the user is on any page of the application, **When** the page loads, **Then** the side menu (drawer) should be visible on the left side (for large screens) or accessible via the menu button.
2. **Given** the side menu is visible, **When** the user looks at it, **Then** they should see navigation links (e.g., "ダッシュボード", "準備モジュール") and the application logo/title.
3. **Given** the side menu is visible, **When** the user clicks a navigation link, **Then** they should be navigated to the corresponding page.

---

### User Story 2 - Update Answer Field Style (Priority: P2)

The answer input field (textarea) in the exam page has an excessive border radius (rounded corners) that the user finds undesirable. The style should be updated to have a more standard, less rounded appearance (e.g., slightly rounded or square corners).

**Why this priority**: Improves the visual experience and matches user preference for the writing interface.

**Independent Test**: Can be tested by navigating to an exam problem page and inspecting the answer input textarea.

**Acceptance Scenarios**:

1. **Given** the user is on the exam problem page (`/problem/...`), **When** they view the answer input area (textarea), **Then** the corners of the textarea should be slightly rounded (e.g., `rounded-md` or `rounded-lg`) or square, rather than fully rounded (pill-shaped).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application sidebar MUST display the navigation menu items (Dashboard, Assets, etc.) clearly.
- **FR-002**: The sidebar content MUST be visible against the background (correct contrast).
- **FR-003**: The answer input textarea on the problem page MUST have a reduced border radius (not fully rounded).

### Key Entities *(include if feature involves data)*

- **Sidebar**: The navigation drawer component defined in `base.html`.
- **Answer Input**: The textarea element in `problem.html`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sidebar navigation items are visible and clickable on all pages.
- **SC-002**: Answer input field has a border radius that is visually distinct from "fully rounded" (e.g., `border-radius` <= 8px).
- **SC-003**: User confirms the UI issues are resolved.

