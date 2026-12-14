# Business Rules Changelog

All notable changes to the Recall Arena business rules will be documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/).

---

## [2026-09-02] — Dramatic Melancholy Audio System

### Added
- **`ECON-INSTRUMENT-003` (v1.0.0)** — Dramatic Melancholy Relic Instrument & Acoustic Synthesis (`src/lib/melancholyAudio.ts`, `src/components/MelancholyInstrumentModal.tsx`).

---

## [2026-08-20] — Baseline Rules System Launch

### Initialized Domain Rules (v1.0.0)

#### Spaced Repetition (FSRS Engine)
- **`FSRS-SCHED-001` (v1.0.0)** — FSRS-5 Four-Grade State Transitions & Scheduling Interval Calculation (`packages/fsrs/src/index.ts`).
- **`FSRS-RETRIEVE-002` (v1.0.0)** — Retrievability Decay & Memory Power Estimation (`packages/fsrs/src/index.ts`).
- **`FSRS-DECK-003` (v1.0.0)** — Deck Lifecycle & Default Card Parameter Initialization (`apps/server/src/index.ts`).

#### Combat & Boss Raids
- **`COMBAT-STRIKE-001` (v1.0.0)** — Action Bar Skill Execution & Resource Cost Allocations (`apps/server/src/index.ts`).
- **`COMBAT-RAID-002` (v1.0.0)** — Boss Turn Retaliation & Shield Absorption Resolution (`apps/server/src/index.ts`).
- **`COMBAT-CARD-BOOST-003` (v1.0.0)** — Spaced Repetition Review Direct Combat Damage Synergy (`apps/server/src/index.ts`).

#### Progression & RPG Character
- **`PROG-LEVELUP-001` (v1.0.0)** — XP Threshold Exponential Curve & Attribute Level-Up Bonuses (`apps/server/src/index.ts`).
- **`PROG-REWARDS-002` (v1.0.0)** — Review Accuracy Reward Scaling (XP, Gold, and Streak Tracking) (`apps/server/src/index.ts`).

#### Economy & Equipment
- **`ECON-SHOP-001` (v1.0.0)** — Merchant Bazaar Item Purchase & Currency Verification (`apps/server/src/index.ts`).
- **`ECON-EQUIP-002` (v1.0.0)** — Single-Slot Gear Equipping & Stat Stacking Constraints (`apps/server/src/index.ts`).

#### Matchmaking & 1v1 Arena Duels
- **`ARENA-MATCH-001` (v1.0.0)** — 1v1 Duel Round Generation & Speed Bonus Allocation (`apps/server/src/index.ts`).
- **`ARENA-RATING-002` (v1.0.0)** — Duel Scoring, Win/Loss Delta & ELO Rating Bounds (`src/components/ArenaDuelView.tsx`).
