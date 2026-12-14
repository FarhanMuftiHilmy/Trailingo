# COMBAT-RAID-002 — Boss Turn Retaliation & Shield Absorption

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Game Systems & Combat Design Team
**Approver:** Lead Game Designer
**Related Issue:** COMBAT-202
**Code Reference:** `apps/server/src/index.ts` (`POST /api/boss/attack`)

---

## 1. Description
Governs automated boss counter-attacks, turn cycling, special move execution, shield absorption calculations, and victory/defeat end-state triggers in raid encounters.

---

## 2. Context & Scope
Executes immediately following any non-fatal player action in a Boss Raid encounter.

---

## 3. Rule Specification

### Conditions & Turn Flow
1. **Victory Check (Player Phase):**
   ```text
   IF boss.currentHp <= 0:
       combatState.isVictory = true
       user.bossesDefeated += 1
       user.gold += boss.rewardGold
       user.currentXp += boss.rewardXp
       RETURN combatState (skip boss retaliation)
   ```

2. **Boss Retaliation Selection:**
   - The boss selects special move: $\text{moveIndex} = \text{combatState.turn} \pmod{\text{length}(\text{specialMoves})}$.
   - Raw retaliation damage: $\text{bossDamage} = \max(10, \text{bossMove.damage} - 5)$.

3. **Shield Absorption Order:**
   ```text
   IF playerShield > 0:
       IF playerShield >= bossDamage:
           playerShield -= bossDamage
           bossDamage = 0
       ELSE:
           bossDamage -= playerShield
           playerShield = 0
   
   IF bossDamage > 0:
       playerHp = max(0, playerHp - bossDamage)
   ```

4. **Defeat Check:**
   ```text
   IF playerHp <= 0:
       combatState.isDefeat = true
   ```

---

## 4. Code & Implementation Traceability
- **Retaliation & Shield Logic:** `apps/server/src/index.ts` lines 768–827 (`POST /api/boss/attack`)
- **Boss Models:** `@repo/types/src/index.ts` (`Boss`, `SpecialMove`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Combat Balance Designer
* **Summary:** Initial specification of shield absorption and boss retaliations.
* **Reason for Change:** Document turn cycle mechanics.
* **Related Issue:** COMBAT-202
