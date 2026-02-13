# Technical Debt Log

## Phase 1 (OOUI-H2) - 2026-02-08

### Known Issues & Technical Debt

#### HIGH Priority - Performance

**[DEBT-1] DynamoDB Scan Operation**
- **File**: `app/routers/exams.py:340-348`
- **Issue**: Using `scan()` instead of efficient `query()` with GSI
- **Impact**: 
  - Poor performance for large datasets
  - High DynamoDB costs (scan reads all items)
  - Scales poorly with data growth
- **Recommended Fix**:
  ```python
  # Create GSI: exam_type (PK) + problem_id (SK)
  # Then replace scan() with:
  submission_response = submission_table.query(
      IndexName='exam_type-problem_id-index',
      KeyConditionExpression=Key('exam_type').eq(exam_type) & Key('problem_id').eq(problem_id)
  )
  ```
- **Effort**: 2-3 hours (GSI creation + code update + testing)
- **Priority**: Address before production scale testing

#### HIGH Priority - Error Handling

**[DEBT-2] Silent Failure in Status Checks**
- **File**: `app/routers/exams.py:318-363`
- **Issue**: Exceptions caught but only printed, no proper error response
- **Impact**: 
  - Users won't know if data fetch failed
  - Partial data returned without indication of failure
  - Difficult to debug production issues
- **Recommended Fix**:
  ```python
  try:
      design_response = designs_table.get_item(...)
  except ClientError as e:
      logger.error(f"DynamoDB error: {e}", exc_info=True)
      raise HTTPException(status_code=503, detail="Service temporarily unavailable")
  except Exception as e:
      logger.exception(f"Unexpected error: {e}")
      raise HTTPException(status_code=500, detail="Internal server error")
  ```
- **Effort**: 1-2 hours
- **Priority**: Address before Phase 2

#### MEDIUM Priority - Security/Multi-tenancy

**[DEBT-3] Hardcoded DEMO_USER_ID**
- **File**: `app/routers/exams.py:27`
- **Issue**: No multi-user support, authentication bypass
- **Impact**: 
  - All users share same data
  - Security risk in production
  - No user isolation
- **Recommended Fix**: Implement authentication middleware and extract user ID from JWT token
- **Effort**: 4-6 hours (authentication system + middleware + testing)
- **Priority**: Address before production deployment

#### MEDIUM Priority - Input Validation

**[DEBT-4] Missing Input Validation**
- **File**: `app/routers/exams.py:295-298`
- **Issue**: No validation for `exam_type` and `problem_id` parameters
- **Impact**: Invalid values could cause unexpected behavior
- **Recommended Fix**:
  ```python
  from enum import Enum
  
  class ExamType(str, Enum):
      IS = "IS"
      PM = "PM"
      SA = "SA"
  
  @router.get("/{exam_type}/{problem_id}/status")
  async def get_problem_status(
      exam_type: ExamType,
      problem_id: str = Path(..., min_length=1, max_length=100)
  ):
  ```
- **Effort**: 1 hour
- **Priority**: Address in Phase 2

#### MEDIUM Priority - Performance

**[DEBT-5] No Response Caching**
- **File**: `app/routers/exams.py:295-366`
- **Issue**: Status API called for every card on every page load
- **Impact**: 
  - Unnecessary load on DynamoDB
  - Slow page loads (10+ cards = 10+ API calls)
  - Higher AWS costs
- **Recommended Fix**: Add Cache-Control headers with 5-minute TTL
- **Effort**: 30 minutes
- **Priority**: Address in Phase 2 or 3

#### LOW Priority - Code Quality

**[DEBT-6] Large Function**
- **File**: `app/routers/exams.py:295-391` (97 lines)
- **Issue**: `get_problem_status()` exceeds 50-line guideline
- **Impact**: Reduced readability and testability
- **Recommended Fix**: Extract helper functions:
  - `check_design_exists(user_id, exam_id) -> Tuple[bool, str]`
  - `check_answer_exists(exam_type, problem_id) -> Tuple[bool, str, str]`
  - `check_result_exists(items) -> Tuple[bool, int, str]`
- **Effort**: 1-2 hours
- **Priority**: Nice to have

### Decisions Made

**[DECISION-1] Template Rendering Approach**
- **Context**: Need to render Alpine.js cards with status loading
- **Options Considered**:
  1. Server-side rendering with full status data
  2. Client-side rendering with Alpine.js + API calls
  3. Hybrid: Template with inline status data
- **Decision**: Client-side rendering (Option 2)
- **Rationale**: 
  - Progressive enhancement (works without JS)
  - Reduces server load (parallel API calls from client)
  - Better UX with loading states
  - Easier to add caching later
- **Trade-offs**: More API calls, but better perceived performance

**[DECISION-2] Fallback to Inline HTML**
- **Context**: Template rendering might fail in some environments
- **Decision**: Keep try-except with fallback to inline HTML
- **Rationale**: 
  - Production resilience
  - Gradual migration path
  - Debugging aid during development
- **Trade-offs**: Code duplication, but acceptable for reliability

### Removed Code (Refactoring)

**[REMOVED-1] Debug Print Statements**
- **File**: `app/routers/exams.py`
- **Lines Removed**: ~10 lines of print() statements
- **Reason**: Not appropriate for production code
- **Impact**: Cleaner logs, no performance overhead

**[REMOVED-2] Duplicate Endpoint**
- **File**: `app/routers/exams.py:296-346`
- **Endpoint**: `/cards-with-status`
- **Reason**: Functionality merged into `/partial/list?with_status=true`
- **Impact**: -51 lines of code, eliminated duplication

**[REMOVED-3] Emoji Characters**
- **File**: `app/routers/exams.py`
- **Characters**: ✅, ❌ in debug output
- **Reason**: Violates project guideline "No emojis in codebase"
- **Impact**: Better consistency with project standards

### Metrics

**Code Reduction**:
- Lines removed: ~61
- Functions consolidated: 1 (get_exam_cards_with_status → get_exams_partial)
- Debug statements removed: 6

**Known Issues to Address**:
- HIGH priority: 2 items
- MEDIUM priority: 3 items
- LOW priority: 1 item

**Next Actions** (Before Phase 2):
1. Add proper error handling with HTTP status codes
2. Add input validation for exam_type
3. Document DynamoDB scan as tracked technical debt

**Production Readiness Blockers**:
1. DynamoDB scan performance issue (DEBT-1)
2. Authentication/multi-tenancy (DEBT-3)
3. Response caching (DEBT-5)

---

## Review Status

- Code Review: ⚠️ APPROVED WITH WARNINGS
- Technical Debt: 6 items tracked
- Production Ready: ❌ NO (3 blockers)
- Phase 2 Ready: ✅ YES (with conditions)


---

## DEBT-7: Client-side N+1 Status Fetching Pattern

**Priority**: 🔴 HIGH  
**Component**: `app/templates/components/problem_card.html`, `app/routers/exams.py`  
**Impact**: Performance, Scalability, Testability  
**Created**: 2026-02-08  
**Discovered During**: Phase 1 (OOUI-H2) E2E testing

### Problem

Each problem card independently fetches its status via API, causing **N+1 query problem**.

**Impact:**
- 10 cards = 10 API requests on page load
- Each API does DynamoDB scan (multiplied slowness)  
- E2E tests unstable (async timing issues)
- Does not scale: 50+ cards = unusable

### Recommended Fix: Server-Side Rendering with Batch Query

Fetch all statuses in single query, render server-side.

**Benefits:** 1 request, stable tests, fast load  
**Time:** 2-3 hours

### Schedule

Implement before Phase 2 (recommended)

### Temporary Workaround

- E2E tests marked PENDING
- Performance budget: ≤10 cards
- Refactor after Phase 2

