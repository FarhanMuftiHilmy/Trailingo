# PROG-REWARDS-002 — Review Accuracy Reward Scaling (XP, Gold & Streak Tracking)

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Economy & Retention Systems Team
**Approver:** Product Growth Lead
**Related Issue:** PROG-302
**Code Reference:** `apps/server/src/index.ts` (`POST /api/review/submit`)

---

## 1. Description
Governs the base rewards granted per flashcard review based on the accuracy grade submitted, including XP gains, gold rewards, and total review counter increments.

---

## 2. Context & Scope
Applies on every individual flashcard review across all decks.

---

## 3. Rule Specification

### Accuracy Reward Matrix

| Submitted Grade | Base XP | Base Gold | Total Review Increment |
| :--- | :--- | :--- | :--- |
| **Good (3) or Easy (4)** | $+25\text{ XP}$ | $+8\text{ Gold}$ | $+1\text{ Total Review}$ |
| **Hard (2)** | $+15\text{ XP}$ | $+2\text{ Gold}$ | $+1\text{ Total Review}$ |
| **Again (1)** | $+5\text{ XP}$ | $+2\text{ Gold}$ | $+1\text{ Total Review}$ |

- **Critical Strike Bonus:** If the review scores a critical strike, award $+15\text{ Bonus XP}$.

---

## 4. Code & Implementation Traceability
- **Reward Calculator:** `apps/server/src/index.ts` lines 655–663 (`POST /api/review/submit`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Retention Designer
* **Summary:** Initial specification of flashcard accuracy rewards.
* **Reason for Change:** Document standard reward payouts.
* **Related Issue:** PROG-302
