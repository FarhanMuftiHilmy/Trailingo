# COMBAT-STRIKE-001 — Action Bar Skill Execution & Resource Allocations

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Game Systems & Combat Design Team
**Approver:** Lead Game Designer
**Related Issue:** COMBAT-201
**Code Reference:** `apps/server/src/index.ts` (`POST /api/boss/attack`)

---

## 1. Description
Governs player skill activations from the combat action bar during active Boss Raid encounters, enforcing mana costs, cooldowns, critical strike probability checks, and potion consumption constraints.

---

## 2. Context & Scope
Applies during active turns in boss raid encounters when the player selects an action: `recall_strike`, `chrono_burst`, `aegis_shield`, or `heal_potion`.

---

## 3. Rule Specification

### Conditions & Skill Matrix

| Skill Key | Resource Cost | Base Multiplier | Secondary Effect |
| :--- | :--- | :--- | :--- |
| **`recall_strike`** | None (0 Mana) | $1.0\times$ `recallPower` | $+15\text{ Mana}$ restored, $+1\text{ Combo}$ |
| **`chrono_burst`** | $60\text{ Mana}$ | $2.6\times$ `recallPower` | $+2\text{ Combo}$ |
| **`aegis_shield`** | $40\text{ Mana}$ | $0\text{ DMG}$ | $+90\text{ Player Shield}$ |
| **`heal_potion`** | 1 Consumable Tonic | $0\text{ DMG}$ | $+200\text{ Player HP}$ (capped at `maxHp`) |

### Expected Behavior (THEN)
1. **Critical Strike Evaluation:**
   ```text
   isCrit = random() < user.stats.critRate
   damageMultiplier = isCrit ? user.stats.critMultiplier : 1.0
   finalDamage = round(baseMultiplier * user.stats.recallPower * damageMultiplier)
   ```
2. **Mana Verification:**
   - If player attempts `chrono_burst` with $< 60$ Mana: reject with HTTP 400 (`Not enough Mana`).
   - If player attempts `aegis_shield` with $< 40$ Mana: reject with HTTP 400 (`Not enough Mana`).
3. **Consumable Verification:**
   - If player attempts `heal_potion` with $\le 0$ quantity of `item_elixir_vitality`: reject with HTTP 400.
   - Upon successful use, decrement potion inventory quantity by 1.

---

## 4. Code & Implementation Traceability
- **Skill Processor:** `apps/server/src/index.ts` lines 704–767 (`POST /api/boss/attack`)
- **Combat State Models:** `@repo/types/src/index.ts` (`CombatState`, `CombatLogEntry`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Combat Balance Designer
* **Summary:** Initial specification of action bar skills and mana costs.
* **Reason for Change:** Document standard raid boss action rules.
* **Related Issue:** COMBAT-201
