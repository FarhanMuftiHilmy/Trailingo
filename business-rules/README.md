# Business Rules Documentation & Versioning System

Welcome to the **Recall Arena Business Rules Documentation System**. This directory acts as the single source of truth for all domain logic, algorithms, game balance formulas, progression systems, and operational constraints across the Recall Arena platform.

---

## 1. Why Business Rules Are Versioned

In complex software systems, business logic frequently drifts between product requirements, code implementation, and design documentation. By storing business rules alongside code in Markdown within the repository:

1. **Git-Native Traceability:** Every rule change is tracked via standard Git commits, PRs, diffs, timestamps, and author identities.
2. **Auditability & History:** Teams can inspect the exact business rules that were active at any historical commit or release tag.
3. **Cross-Functional Alignment:** Product Managers, Domain Experts, Game Designers, and Engineers review the same plain-language specifications before and during code implementation.
4. **Code-to-Rule Traceability:** Every rule links directly to its source code implementation (e.g., in `@repo/fsrs`, `@repo/server`, or `@repo/web`), preventing undocumented assumptions.
5. **Deterministic Change Management:** Changes to critical rules (such as FSRS-5 scheduling weights or ELO matchmaking calculations) require semantic version increments and explicit PR approvals.

---

## 2. Directory Structure by Domain

Rules are organized into modular domain subdirectories:

```text
/business-rules/
├── _template.md                     # Standardized template for new rules
├── README.md                        # System documentation and governance guide
├── CHANGELOG.md                     # Global log of all rule updates
├── spaced-repetition/               # FSRS-5 algorithm, retention curves, flashcards
│   ├── FSRS-SCHED-001.md            # FSRS-5 4-Grade State Transitions & Scheduling
│   ├── FSRS-RETRIEVE-002.md         # Retrievability & Decay Power Function
│   └── FSRS-DECK-003.md             # Deck Lifecycle & Default Parameters
├── combat/                          # Boss raids, combat action bar, turn engine
│   ├── COMBAT-STRIKE-001.md         # Action Bar Skill Execution & Resource Cost
│   ├── COMBAT-RAID-002.md           # Boss Turn Retaliation & Shield Absorption
│   └── COMBAT-CARD-BOOST-003.md     # Spaced Repetition Critical Combat Synergy
├── progression/                     # Leveling curve, XP, streaks, user stats
│   ├── PROG-LEVELUP-001.md          # XP Threshold Curve & Attribute Level Ups
│   └── PROG-REWARDS-002.md          # Review Accuracy XP, Gold, & Streak Rewards
├── economy/                         # Currencies, equipment, inventory bazaar
│   ├── ECON-SHOP-001.md             # Merchant Bazaar & Gold Transaction Safety
│   └── ECON-EQUIP-002.md            # Equipment Slot Constraints & Stat Stacking
└── matchmaking/                     # 1v1 PvP duels, timers, scoring & ELO
    ├── ARENA-MATCH-001.md           # 1v1 Duel Round Generation & Speed Bonuses
    └── ARENA-RATING-002.md          # Duel Scoring, Win/Loss Delta & ELO Bounds
```

---

## 3. Semantic Versioning for Business Rules

Every business rule must follow **Semantic Versioning (`MAJOR.MINOR.PATCH`)**:

| Version Increment | Type | Description | Examples |
| :--- | :--- | :--- | :--- |
| **PATCH** (`x.y.Z`) | Clarification / Documentation | Wording clarifications, typo fixes, or adding code references without altering any business logic or conditions. | Clarifying that "Again" represents rating 1 in documentation comments. |
| **MINOR** (`x.Y.0`) | Backward-Compatible Rule Change | Adding a new non-breaking condition, extending a valid parameter range, adding a new item type, or optional bonus multiplier. | Introducing an optional speed bonus calculation for fast duel submissions. |
| **MAJOR** (`X.0.0`) | Breaking / Material Rule Change | Fundamental formula alterations, changing state transition outcomes, altering default leveling curves, or modifying ELO deduction rates. | Migrating from SM-2 to FSRS-5 algorithm weights, or increasing XP level threshold multiplier from 1.35 to 1.50. |

---

## 4. How to Create a New Rule

1. **Copy the Template:**
   ```bash
   cp business-rules/_template.md business-rules/<domain>/<RULE-ID>.md
   ```
2. **Assign a Unique Rule ID:**
   Use the pattern `<DOMAIN>-<TOPIC>-<3-DIGIT-SEQUENCE>`:
   * `FSRS-` for Spaced Repetition logic.
   * `COMBAT-` for Boss raids and turn mechanics.
   * `PROG-` for Leveling, XP, and stats.
   * `ECON-` for Currencies, inventory, and shop.
   * `ARENA-` for 1v1 PvP, timers, and ratings.
3. **Fill Required Fields:**
   * Rule ID, Name, Version (`1.0.0`), Status (`Draft` or `Active`), Effective Date.
   * Owner & Approver roles.
   * Related ticket/issue (e.g., `RECALL-101`).
   * Conditions (`IF`), Expected Action (`THEN`), and Edge Cases.
   * Code references to the implementing module and function.
4. **Log the Initial Version:**
   Add entry in the rule's `Change History` section as well as the root `/business-rules/CHANGELOG.md`.

---

## 5. How to Modify an Existing Rule

> **CRITICAL RULE:** **NEVER overwrite or delete historical changes.** Previous versions must remain documented in the `Change History` section of the rule file.

1. **Update Rule Metadata:**
   * Bump `Version` according to SemVer rules (PATCH, MINOR, or MAJOR).
   * Update `Effective From` to the release/deployment date.
   * Update `Related Issue` with the active tracking ticket.
2. **Update Rule Specification:**
   * Modify the Conditions (`IF`) and Behavior (`THEN`) sections to reflect the new desired logic.
3. **Append to `Change History`:**
   Add a new version block at the top of the `Change History` table/section documenting:
   * The new version number and date.
   * Summary of what changed.
   * Rationale / Reason for change.
   * Author and Reviewer.
   * Related Jira/GitLab/GitHub ticket or PR link.
4. **Update Root `CHANGELOG.md`:**
   Add an entry under the corresponding date/version in `/business-rules/CHANGELOG.md`.

---

## 6. Pull Request & Review Governance

All business rule changes must be proposed and reviewed through the standard Git Pull Request / Merge Request workflow:

```text
[Feature Branch]  ──(Rule Edit + Code Edit)──>  [Pull Request]  ──(Domain Review)──>  [Main Branch]
```

### Review Checklist for PR Authors & Reviewers:
- [ ] **SemVer Accuracy:** Has the version increment (PATCH/MINOR/MAJOR) been accurately determined based on the impact?
- [ ] **Change History Logged:** Is the change history section updated without overwriting past history?
- [ ] **Code Alignment:** Does the PR include matching code changes in the referenced modules, or link to the corresponding code PR?
- [ ] **Issue Linked:** Is the Jira/GitLab/GitHub issue ID included in both metadata and commit messages?
- [ ] **Approver Sign-off:** Has the designated domain owner/approver signed off on the PR?

---

## 7. Connecting Rule Changes to Jira / GitLab / GitHub Issues

To maintain end-to-end traceability between product backlogs and operational systems:

1. **Issue ID Convention:** Always reference the issue key in the header:
   ```markdown
   **Related Issue:** RECALL-402
   ```
2. **Git Commit Message Format:**
   ```text
   feat(business-rules): [RECALL-402] update FSRS retention target to 0.85 (FSRS-SCHED-001 v1.1.0)
   ```
3. **PR Description:**
   Include the `Rule ID`, `Old Version -> New Version`, and a summary of business impact in the PR description.
