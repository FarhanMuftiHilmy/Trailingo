# FSRS-DECK-003 — Deck Lifecycle & Default Card Parameter Initialization

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Product & Deck Experience
**Approver:** Frontend / Backend Tech Lead
**Related Issue:** FSRS-103
**Code Reference:** `apps/server/src/index.ts` (`POST /api/decks`, `POST /api/decks/:id/cards`)

---

## 1. Description
Specifies the requirements for creating decks and initializing fresh flashcards with standardized default FSRS parameters (`state = New`, `stability = 0`, `difficulty = 0`, `reps = 0`, `lapses = 0`).

---

## 2. Context & Scope
Applies when users or automated importers create new custom study decks or insert new flashcards.

---

## 3. Rule Specification

### Conditions (GIVEN / IF)
1. **Deck Creation:** Payload must contain a non-empty `title`.
2. **Card Creation:** Payload must contain valid `deckId`, non-empty `front`, and non-empty `back`.

### Expected Behavior (THEN)
- **Deck Defaults:**
  - `cardsCount = 0`, `dueCount = 0`, `newCount = 0`, `learningCount = 0`, `masteredCount = 0`.
  - Assigned unique ID prefixed with `deck_<timestamp>`.
- **Card Defaults:**
  - `state = State.New`.
  - `stability = 0`, `difficulty = 0`, `elapsed_days = 0`, `scheduled_days = 0`, `reps = 0`, `lapses = 0`.
  - `due` set to creation timestamp (available for immediate first study).

### Edge Cases
- Missing `title` on deck creation returns HTTP 400 Bad Request.
- Missing `front` or `back` on card creation returns HTTP 400 Bad Request.

---

## 4. Code & Implementation Traceability
- **Server Deck Endpoint:** `apps/server/src/index.ts` lines 538–562 (`POST /api/decks`)
- **Server Card Endpoint:** `apps/server/src/index.ts` lines 570–597 (`POST /api/decks/:id/cards`)
- **FSRS Factory:** `packages/fsrs/src/index.ts` lines 39–51 (`createEmptyCard`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** API Engineer
* **Summary:** Initial deck lifecycle and card factory validation rules.
* **Reason for Change:** Document standard deck and card creation invariants.
* **Related Issue:** FSRS-103
