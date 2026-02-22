---
description: Audit codebase against specification and plan (VERIFY implementation)
agent: Manager - Implementation Audit
argument-hint: Spec or plan path (e.g., docs/specs/SPEC-001-feature.md)
---

# Audit Implementation

## Context

Use this prompt to verify that the codebase correctly implements a specification and follows the implementation plan. **SPEC = WHAT** was expected. **PLAN = HOW** it should be built. **AUDIT = VERIFY** it was done correctly.

## Task

Audit implementation for: `${input:specOrPlanPath:Enter spec or plan path (e.g., docs/specs/SPEC-001-feature.md)}`
**Depth**: `${input:verificationDepth:Verification depth - 'quick', 'standard' (default), or 'comprehensive'}`

Agent verifies acceptance criteria, plan steps, and runs verification commands. Specialist depth varies by mode:
- **quick**: Criteria and commands only, no specialists
- **standard**: Above + Test and Code Quality specialists
- **comprehensive**: Above + all relevant specialists (Docs, Accessibility, Performance)

Findings written to plan's Audit Section with PASS/FAIL/PARTIAL verdict.

## Expected Output

| Section | Content |
|---------|---------|
| **Verdict** | PASS / PARTIAL / FAIL |
| **Acceptance Rate** | {N}% ({passed}/{total} criteria) |
| **Step Completion** | {N}% ({complete}/{total} steps) |
| **Gaps** | Critical/Major/Minor issues with recommendations |

Complete Audit Section appended to plan document.
