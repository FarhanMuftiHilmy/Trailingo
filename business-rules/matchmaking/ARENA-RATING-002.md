# ARENA-RATING-002 — Duel Scoring, Win/Loss Delta & ELO Rating Bounds

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Competitive PvP & Matchmaking Team
**Approver:** Lead Competitive Systems Designer
**Related Issue:** ARENA-502
**Code Reference:** `src/components/ArenaDuelView.tsx` (`handleAnswer`, rating delta logic)

---

## 1. Description
Governs the round-by-round point scoring, speed bonuses, match winner determination, and post-match ELO rating adjustments.

---

## 2. Context & Scope
Evaluated during active 1v1 PvP duel rounds and finalized upon completion of the 5th round.

---

## 3. Rule Specification

### Round Scoring Formula
```text
IF rating >= Rating.Good (Correct Recall):
    speedBonus = max(0, timeLeftSeconds * 10)
    roundPoints = 100 + speedBonus
ELSE (Missed or Timeout):
    roundPoints = 0
```

### Match Resolution & ELO Rating Deltas
- **Victory Condition:** $\text{playerScore} \ge \text{opponentScore}$
  - Rating Delta: $+25\text{ ELO Points}$.
  - Counter: $\text{user.pvpWins} \leftarrow \text{user.pvpWins} + 1$.
- **Defeat Condition:** $\text{playerScore} < \text{opponentScore}$
  - Rating Delta: $-12\text{ ELO Points}$ (floor at $1000\text{ ELO}$).
  - Counter: $\text{user.pvpLosses} \leftarrow \text{user.pvpLosses} + 1$.

---

## 4. Code & Implementation Traceability
- **Duel View & Round Engine:** `src/components/ArenaDuelView.tsx` lines 71–113 (`handleAnswer`)
- **Rating Tier Thresholds:** `src/components/ArenaDuelView.tsx` lines 150–165

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** PvP Systems Engineer
* **Summary:** Initial specification of duel scoring, speed bonuses, and ELO rating adjustments.
* **Reason for Change:** Document competitive PvP rating calculations.
* **Related Issue:** ARENA-502
