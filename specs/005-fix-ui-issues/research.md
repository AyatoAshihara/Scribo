# Research: Fix UI Issues

**Feature**: Fix UI Issues (005-fix-ui-issues)
**Status**: Complete

## Decision Log

### 1. Side Menu Visibility
- **Problem**: User reports side menu is empty/not displaying.
- **Analysis**: The `base.html` file contains the drawer structure. The `drawer-side` class is used.
- **Decision**: Verify and adjust `z-index` and visibility classes in `app/templates/base.html`. Ensure `text-base-content` is correctly applied and visible against `bg-base-100`.
- **Rationale**: Standard DaisyUI drawer implementation.

### 2. Answer Input Styling
- **Problem**: Answer input textarea is too rounded.
- **Analysis**: The `textarea` class in DaisyUI applies default border radius.
- **Decision**: Add `rounded-md` or `rounded-lg` to the textarea in `app/templates/pages/problem.html` to override the default pill/large radius if present, or ensure it's not using a class that forces pill shape.
- **Rationale**: Matches user preference for a more standard text input look.

## Unknowns & Clarifications
- **Resolved**: No external dependencies or complex logic involved.
