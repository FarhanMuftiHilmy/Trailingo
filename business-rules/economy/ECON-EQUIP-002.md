# ECON-EQUIP-002 — Single-Slot Gear Equipping & Stat Stacking Constraints

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Game Systems & Inventory Team
**Approver:** Lead Game Designer
**Related Issue:** ECON-402
**Code Reference:** `apps/server/src/index.ts` (`POST /api/inventory/equip`)

---

## 1. Description
Enforces exclusive single-slot equipment mechanics across four designated gear slots: **Weapon**, **Armor**, **Artifact**, and **Relic**, ensuring previous items in the same slot are unequipped automatically.

---

## 2. Context & Scope
Triggered whenever a player toggles equipment state from the armory inventory UI.

---

## 3. Rule Specification

### Equipment Slots & Exclusivity

| Item Type | Equipment Target Slot | Exclusivity Rule |
| :--- | :--- | :--- |
| **`weapon`** | `equippedItems.weaponId` | Exactly 1 active weapon |
| **`armor`** | `equippedItems.armorId` | Exactly 1 active armor |
| **`artifact`** | `equippedItems.artifactId` | Exactly 1 active artifact |
| **`relic`** | `equippedItems.relicId` | Exactly 1 active relic |
| **`potion`** | None (Consumable) | Non-equippable |

### Expected Behavior (THEN)
1. Verify `itemId` exists in player inventory (otherwise return HTTP 404).
2. Set target slot reference in `equippedItems` to `item.id`.
3. Iterate inventory: set `isEquipped = true` for selected item and `isEquipped = false` for all other items sharing the same `type`.

---

## 4. Code & Implementation Traceability
- **Equip Handler:** `apps/server/src/index.ts` lines 929–955 (`POST /api/inventory/equip`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Inventory Systems Engineer
* **Summary:** Initial specification of single-slot gear exclusivity.
* **Reason for Change:** Document equipment slot rules.
* **Related Issue:** ECON-402
