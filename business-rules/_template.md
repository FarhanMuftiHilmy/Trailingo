# RULE-DOMAIN-001 — Rule Name

**Version:** 1.0.0
**Status:** Draft | Active | Deprecated
**Effective From:** YYYY-MM-DD
**Owner:** Domain Team / Role (e.g., Core Engine, Game Economy, Combat Balance)
**Approver:** Lead Architect / Product Owner
**Related Issue:** PROJ-123
**Code Reference:** `path/to/source/file.ts` (`functionOrMethodName`)

---

## 1. Description
A clear, non-technical or semi-technical summary explaining the purpose and business intent of this rule.

---

## 2. Context & Scope
Explain when, where, and to whom this rule applies. Mention any preconditions, affected entities, or system boundaries.

---

## 3. Rule Specification

### Conditions (IF / GIVEN)
Specify the criteria, inputs, or event triggers that activate this rule.
- Condition 1: ...
- Condition 2: ...

### Expected Behavior (THEN / ACTION)
Specify the exact outcomes, state mutations, validations, or calculations that must occur.

```text
IF condition_1 AND condition_2
THEN execute_action_a
ELSE execute_action_b
```

### Edge Cases & Exceptions
- **Exception 1:** Description of edge case and how it is handled.
- **Exception 2:** Fallback behavior if prerequisites are missing.

---

## 4. Code & Implementation Traceability
- **Primary Implementation:** `path/to/file.ts` (Lines XX–YY or Function name)
- **Unit / Integration Tests:** `path/to/test.ts`
- **Data Models Involved:** `EntityName` in `@repo/types`

---

## 5. Change History

### v1.0.0 — YYYY-MM-DD
* **Author:** Name / Role
* **Summary:** Initial rule specification.
* **Reason for Change:** Initial baseline definition for domain logic.
* **Related Issue / PR:** PROJ-123 / PR #1
