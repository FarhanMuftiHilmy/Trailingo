# ARENA-MATCH-001 — 1v1 Duel Round Generation & Speed Bonus Allocation

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Competitive PvP & Matchmaking Team
**Approver:** Lead Competitive Systems Designer
**Related Issue:** ARENA-501
**Code Reference:** `apps/server/src/index.ts` (`POST /api/duel/queue`)

---

## 1. Description
Governs the matchmaking queue and procedural round generation for 1v1 Real-Time Recall Duels, including selecting 5 randomized flashcards and applying player gear time bonuses.

---

## 2. Context & Scope
Triggered when a player clicks "Find Opponent (Enter Queue)" in the 1v1 Grandmaster Recall Arena.

---

## 3. Rule Specification

### Conditions & Match Structure
- **Round Count:** Exactly 5 rapid-fire rounds per duel match.
- **Base Round Time Limit:** 15 seconds.
- **Player Gear Time Extension:** Added directly from equipped gear stats:
  $$\text{timeLimitSeconds} = 15 + \text{user.stats.timeBonusSeconds}$$

### Card Sampling Criteria
- Cards are randomly selected from the player's active decks.
- If total cards across decks $< 5$, cards may be sampled with repetition to guarantee a complete 5-round match.

---

## 4. Code & Implementation Traceability
- **Matchmaker Endpoint:** `apps/server/src/index.ts` lines 861–917 (`POST /api/duel/queue`)
- **Duel Models:** `@repo/types/src/index.ts` (`DuelMatch`, `DuelRound`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** PvP Systems Engineer
* **Summary:** Initial specification of 1v1 duel generation and time extensions.
* **Reason for Change:** Document competitive duel structures.
* **Related Issue:** ARENA-501
