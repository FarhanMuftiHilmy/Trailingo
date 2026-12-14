# PROG-LEVELUP-001 — XP Threshold Exponential Curve & Attribute Level-Up Bonuses

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Progression & RPG Balancing Team
**Approver:** Lead System Designer
**Related Issue:** PROG-301
**Code Reference:** `apps/server/src/index.ts` (`POST /api/review/submit`)

---

## 1. Description
Governs player account level advancement, calculating the exponential experience threshold for subsequent levels and allocating permanent stat gains upon level-up.

---

## 2. Context & Scope
Evaluated whenever XP is credited to the player from card reviews, boss victories, or 1v1 arena duel completions.

---

## 3. Rule Specification

### Conditions & Level Up Trigger
- Whenever $\text{currentXp} \ge \text{nextLevelXp}$:
  1. Increment level: $\text{level} \leftarrow \text{level} + 1$.
  2. Rollover excess XP: $\text{currentXp} \leftarrow \text{currentXp} - \text{nextLevelXp}$.
  3. Increase next level XP threshold:
     $$\text{nextLevelXp} \leftarrow \lfloor \text{nextLevelXp} \times 1.35 \rfloor$$

### Permanent Attribute Gains per Level-Up
- **Vitality:** $+30\text{ Max HP}$ (and full restore $\text{currentHp} = \text{maxHp}$).
- **Mana:** $+20\text{ Max Mana}$ (and full restore $\text{currentMana} = \text{maxMana}$).
- **Recall Power:** $+8\text{ Recall Attack Power}$.
- **Premium Currency:** $+5\text{ Gems}$.

---

## 4. Code & Implementation Traceability
- **Level Up Engine:** `apps/server/src/index.ts` lines 664–678 (`POST /api/review/submit`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Progression Designer
* **Summary:** Initial specification of level progression curve and attribute gains.
* **Reason for Change:** Document XP scaling mechanics.
* **Related Issue:** PROG-301
