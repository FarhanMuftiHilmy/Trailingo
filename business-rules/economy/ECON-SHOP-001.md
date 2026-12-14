# ECON-SHOP-001 — Merchant Bazaar Item Purchase & Currency Verification

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Game Economy Team
**Approver:** Lead Economy Designer
**Related Issue:** ECON-401
**Code Reference:** `apps/server/src/index.ts` (`POST /api/inventory/buy`)

---

## 1. Description
Governs the purchasing of consumable potions, artifacts, and equipment from the Scholarly Merchant Bazaar, ensuring strict gold currency balance checks and stackable inventory management.

---

## 2. Context & Scope
Evaluated whenever a player submits a purchase request for an item in the bazaar.

---

## 3. Rule Specification

### Conditions & Verification
```text
cost = item.goldCost || 100

IF user.gold < cost:
    REJECT with HTTP 400 ("Insufficient gold")
```

### Expected Behavior (THEN)
1. Deduct gold: $\text{user.gold} \leftarrow \text{user.gold} - \text{cost}$.
2. If `item.type == 'potion'` and already exists in inventory:
   - Increment stack quantity: $\text{existing.quantity} \leftarrow \text{existing.quantity} + 1$.
3. If non-consumable item or not yet owned:
   - Add new item instance to inventory with `isEquipped = false`.

---

## 4. Code & Implementation Traceability
- **Bazaar Purchase Handler:** `apps/server/src/index.ts` lines 957–975 (`POST /api/inventory/buy`)
- **Inventory Types:** `@repo/types/src/index.ts` (`InventoryItem`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Economy Analyst
* **Summary:** Initial specification of bazaar purchase transactions.
* **Reason for Change:** Document currency and inventory invariants.
* **Related Issue:** ECON-401
