# COMBAT-CARD-BOOST-003 — Spaced Repetition Critical Combat Synergy

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Core Gamification & Learning Systems
**Approver:** Lead Game Designer
**Related Issue:** COMBAT-203
**Code Reference:** `apps/server/src/index.ts` (`POST /api/review/submit`)

---

## 1. Description
Bridges learning actions with combat power: whenever a player correctly reviews spaced repetition flashcards in their study decks, critical damage is computed and dealt directly to the active World Raid Boss.

---

## 2. Context & Scope
Applies whenever `POST /api/review/submit` is called with a card rating.

---

## 3. Rule Specification

### Review Damage Rating Multipliers
- **Grade 4 (Easy):** $\text{Base DMG} = \lfloor 1.5 \times \text{recallPower} \rfloor$
- **Grade 3 (Good):** $\text{Base DMG} = \lfloor 1.2 \times \text{recallPower} \rfloor$
- **Grade 2 (Hard):** $\text{Base DMG} = \lfloor 0.7 \times \text{recallPower} \rfloor$
- **Grade 1 (Again / Missed):** $\text{Base DMG} = 0$

### Critical Strike Formula
- A critical strike occurs **IF AND ONLY IF** $\text{random()} < \text{user.stats.critRate}$ **AND** $\text{rating} \ge \text{Good}$.
- When critical strikes trigger:
  $$\text{Final DMG} = \lfloor \text{Base DMG} \times \text{user.stats.critMultiplier} \rfloor$$
- Bonus XP: Successful critical hits award an additional $+15\text{ XP}$.

---

## 4. Code & Implementation Traceability
- **Damage Generator:** `apps/server/src/index.ts` lines 645–654 (`POST /api/review/submit`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Gamification Designer
* **Summary:** Initial specification of review-to-combat damage scaling.
* **Reason for Change:** Document spaced recall combat power integration.
* **Related Issue:** COMBAT-203
