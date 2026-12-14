# FSRS-RETRIEVE-002 — Retrievability Decay & Memory Power Estimation

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Memory Science & Core Engine Team
**Approver:** Principal Algorithm Architect
**Related Issue:** FSRS-102
**Code Reference:** `packages/fsrs/src/index.ts` (`FSRS.retrievability`)

---

## 1. Description
Defines the mathematical forgetting curve that calculates a learner's current probability of recalling a flashcard based on elapsed days since the last review and the card's stored memory stability.

---

## 2. Context & Scope
Used to compute real-time forgetting states, calculate dynamic combat damage multipliers, and drive predictive interval calculations before card review submission.

---

## 3. Rule Specification

### Conditions (GIVEN / IF)
- Given a flashcard with `state`, `last_review`, and `stability`.
- At evaluation timestamp `now`.

### Expected Behavior (THEN)
```text
IF card.state == State.New OR card.last_review is undefined OR card.stability <= 0:
    retrievability = 0.0
ELSE:
    elapsed_days = max(0, (now - card.last_review) in days)
    retrievability = (1 + (19/81 * elapsed_days) / card.stability) ^ (-0.5)
```

- When $R(t) \ge 0.90$, memory is considered firmly consolidated.
- When $R(t) < 0.70$, the card is flagged as entering memory decay hazard zone.

---

## 4. Code & Implementation Traceability
- **Formula Implementation:** `packages/fsrs/src/index.ts` lines 56–66 (`retrievability`)
- **Type Declaration:** `@repo/types/src/index.ts` (`FSRSCard`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Memory Systems Engineer
* **Summary:** Initial specification of power decay retrievability curve.
* **Reason for Change:** Baseline documentation.
* **Related Issue:** FSRS-102
