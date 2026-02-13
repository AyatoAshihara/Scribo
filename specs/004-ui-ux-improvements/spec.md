# Feature Specification: UI/UX Improvements & Answer Input

**Feature Branch**: `004-ui-ux-improvements`
**Created**: 2026-01-03
**Status**: Draft
**Input**: User description: "いくつか改修してほしい点がある - ダッシュボードページは試験一覧から始める... (Dashboard simplification, layout optimization, and answer input)"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Simplified Dashboard (Priority: P1)

As a learner, I want to see the list of exams immediately when I access the dashboard, without scrolling through introductory content, so that I can start practicing quickly.

**Why this priority**: Reduces friction for returning users and aligns with Object-Oriented UI principles by focusing on the primary object (Exams).

**Independent Test**: Can be tested by visiting the root/dashboard URL and verifying the content hierarchy.

**Acceptance Scenarios**:

1. **Given** I am on the dashboard page, **When** the page loads, **Then** I see the list of available exams as the primary content.
2. **Given** I am on the dashboard page, **When** I look for introductory text (App description, Learning Flow, First Time Guide), **Then** I do not see these sections.

---

### User Story 2 - Optimized Problem Page Layout & Answer Input (Priority: P1)

As a learner, I want to read the problem text and write my answer in a layout that uses the screen space effectively, so that I don't have to scroll excessively or switch contexts.

**Why this priority**: The current layout wastes space and makes the core task (reading and writing) difficult due to excessive scrolling.

**Independent Test**: Can be tested by opening a problem page and verifying the layout and input functionality.

**Acceptance Scenarios**:

1. **Given** I am on a Problem Page, **When** I view the page on a desktop, **Then** the horizontal margins are minimized to utilize more screen width.
2. **Given** I am on a Problem Page, **When** I view the content, **Then** I see the problem text and a text input area for my answer.
3. **Given** the problem text is long, **When** I scroll the problem text, **Then** the answer input area remains accessible (e.g., sticky or independent scroll), OR the layout allows side-by-side viewing to minimize page-level scrolling.
4. **Given** I have written an answer, **When** I want to save or proceed, **Then** there is a mechanism to do so (e.g., a "Save" or "Next" button) and the data is persisted to the server.

### Edge Cases

- What happens when the screen is narrow (mobile)?
    - The layout should stack (Problem on top, Answer below) but still minimize margins.
- What happens if the problem text is extremely short?
    - The layout should still look balanced.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Dashboard MUST display the Exam List as the main entry point.
- **FR-002**: Dashboard MUST NOT display static introductory content ("Scribo description", "Flow", "Guide").
- **FR-003**: Problem Page MUST include a text area that supports Markdown syntax for users to input their essay answer.
- **FR-004**: Problem Page layout MUST use a wide container (e.g., >90% width or full fluid width) to reduce dead space.
- **FR-005**: Problem Page MUST implement a layout that facilitates reading and writing simultaneously (e.g., 2-column layout on large screens).
- FR-006: The Problem text section MUST be scrollable independently if it exceeds the viewport height, or the page layout must minimize the need to scroll away from the answer input.
- **FR-007**: System MUST persist user answers to the backend database (DynamoDB) to ensure data safety across devices/sessions.
- **FR-008**: System MUST automatically save the user's answer periodically (e.g., every 30 seconds) and provide a manual "Save" button.
- **FR-009**: The Problem Page MUST provide a navigation link/button to the "Design Wizard" as an optional tool, without forcing the user to use it.
- **FR-010**: The Problem Page MUST provide a "Submit for Scoring" button that sends the answer to the AI scoring engine and displays the result.

### Key Entities *(include if feature involves data)*

- **Exam**: The examination paper being attempted.
- **Answer**: The user's text response to the exam problem (Persisted in DB).

## Clarifications

### Session 2026-01-03

- Q: Storage for answers? → A: Backend Persistence (DynamoDB).
- Q: Save trigger? → A: Auto-save + Manual Save.
- Q: Relationship with Design Wizard? → A: Independent / Parallel (Design Wizard remains a separate tool accessible from the Problem Page).
- Q: Input format? → A: Markdown.
- Q: Action after writing? → A: Submit for AI Scoring.

## Success Criteria

- **Efficiency**: Users can start an exam within 1 click from the dashboard.
- **Usability**: Problem text and Answer input are simultaneously visible on standard desktop screens (1920x1080) without needing to scroll the page body (internal scrolling allowed).
- **Space Utilization**: Content width occupies at least 90% of viewport width on desktop screens.

## Assumptions

- The "Answer Input" on the problem page is for the main essay or notes, and serves as the primary input method for this phase.
- The existing "Design Wizard" flow remains accessible, possibly as a subsequent step or an alternative tool.
- "Object-Oriented UI" in this context implies direct manipulation and presentation of the main objects (Exams) rather than a task-based or instructional landing page.
