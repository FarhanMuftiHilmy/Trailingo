# FSRS-SCHED-001 — FSRS-5 Four-Grade State Transitions & Scheduling

**Version:** 1.0.0
**Status:** Active
**Effective From:** 2026-08-20
**Owner:** Memory Science & Core Engine Team
**Approver:** Principal Algorithm Architect
**Related Issue:** FSRS-101
**Code Reference:** `packages/fsrs/src/index.ts` (`FSRS.review`)

---

## 1. Description
Governs the interval scheduling, difficulty update, stability recalculation, and state transitions of flashcards evaluated across four standard memory retention grades: **Again (1)**, **Hard (2)**, **Good (3)**, and **Easy (4)** using the Free Spaced Repetition Scheduler v5 (FSRS-5) model.

---

## 2. Context & Scope
Applies whenever a user or background system records a review submission against a flashcard in any deck within Recall Arena.

---

## 3. Rule Specification

### Conditions (GIVEN / IF)
- Given a flashcard with current state $S \in \{\text{New}, \text{Learning}, \text{Review}, \text{Relearning}\}$, stability $s$, difficulty $d$, and retrievability $r$.
- When a user submits review grade $g \in \{1 (\text{Again}), 2 (\text{Hard}), 3 (\text{Good}), 4 (\text{Easy})\}$.

### Expected Behavior (THEN)
1. **New Card Initialization:**
   ```text
   IF card.state == State.New:
       initial_stability = max(0.1, w[g - 1])
       initial_difficulty = constrain(w[4] - exp(w[5] * (g - 1)) + 1, [1.0, 10.0])
       
       IF g == Again:
           new_state = State.Learning
           scheduled_days = 0 (due in 10 minutes)
       ELSE IF g == Hard:
           new_state = State.Learning
           scheduled_days = 1 day
       ELSE:
           new_state = State.Review
           scheduled_days = nextInterval(initial_stability)
   ```

2. **Existing Card (Learning / Review / Relearning):**
   ```text
   IF card.state != State.New:
       delta_difficulty = -w[6] * (g - 3)
       new_difficulty = constrain(w[7] * initDifficulty(Good) + (1 - w[7]) * (d + delta_difficulty), [1.0, 10.0])
       
       IF g == Again:
           lapses += 1
           new_state = State.Relearning
           new_stability = nextForgetStability(new_difficulty, s, r)
           scheduled_days = 0 (due in 10 minutes)
       ELSE:
           new_state = State.Review
           new_stability = nextRecallStability(new_difficulty, s, r, g)
           scheduled_days = nextInterval(new_stability)
   ```

3. **Interval Calculation:**
   $$\text{Interval} = \min\left(\text{maximumInterval}, \max\left(1, \left\lfloor \frac{\text{stability}}{\text{FACTOR}} \cdot \left(\text{requestRetention}^{1/\text{DECAY}} - 1\right) \right\rceil\right)\right)$$
   Where $\text{FACTOR} = 19/81$, $\text{DECAY} = -0.5$, $\text{requestRetention} = 0.9$, $\text{maximumInterval} = 36500$.

### Edge Cases & Exceptions
- **Zero Stability Fallback:** If calculated stability is $\le 0$, it is clamped to minimum $0.1$.
- **Difficulty Clamping:** Difficulty is strictly bounded to the interval $[1.00, 10.00]$.

---

## 4. Code & Implementation Traceability
- **Core Scheduler:** `packages/fsrs/src/index.ts` lines 140–235 (`review`)
- **Interval Transformer:** `packages/fsrs/src/index.ts` lines 129–137 (`nextInterval`)
- **Shared Enums:** `@repo/types/src/index.ts` (`Rating`, `State`)

---

## 5. Change History

### v1.0.0 — 2026-08-20
* **Author:** Memory Systems Engineer
* **Summary:** Initial formalization of FSRS-5 state machine and interval calculations.
* **Reason for Change:** Establish baseline documentation for spaced repetition core.
* **Related Issue:** FSRS-101
