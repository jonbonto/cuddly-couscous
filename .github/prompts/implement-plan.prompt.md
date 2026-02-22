---
description: Implement plan with atomic state updates for seamless resumability
agent: Manager - Implement
argument-hint: Path to plan file (e.g., docs/plans/PLAN-007-feature.md)
---

# Implement Plan

**Plan**: `${input:planPath:Path to plan (e.g., docs/plans/PLAN-007-feature.md)}`

## Context

Implement a plan document step-by-step with atomic state updates. Tracks progress after every action, enabling seamless handoff if interrupted.

**Don't have a plan yet?** Use `/create-plan` first.

## Task

Implement plan with atomic state updates for resumability:

1. **State Recovery**: Parse Resumption Section, skip completed steps
2. **Step Execution**: Update Resumption before/after each step, use file manifest, run verification
3. **Self-Fix**: Max 2 attempts before escalating to specialists
4. **Phase Validation**: Run `npm run validate:iteration` after each phase
5. **Completion**: Final audit against spec, update status to COMPLETE

On interruption, resume from exact failure point using `/implement-plan`.

## Expected Output

- Plan Resumption Section updated throughout
- All steps verified before marking complete
- Deviation log (if any) with justification
