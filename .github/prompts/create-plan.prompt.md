---
description: Create implementation plan from specification (HOW to build)
agent: Manager - Plan
argument-hint: Path to spec file (e.g., docs/specs/SPEC-001-feature.md)
---

# Create Implementation Plan

**Specification**: `${input:specPath:Path to spec (e.g., docs/specs/SPEC-001-feature.md)}`

## Context

Create an actionable implementation plan from an approved specification. **SPEC = WHAT**. **PLAN = HOW**.

**Don't have a spec yet?** Use `/create-spec` first.

## Task

Consume spec handoff and produce executable implementation plan:

1. **Specification Intake**: Parse goals, acceptance criteria, handoff section (trust spec's analysis)
2. **Plan Development**: Numbered steps with file refs, verification commands, story links (S1, S2), complexity estimates
3. **Specialist Consultation**: Only invoke specialists in spec's "Affected Domains" (max 3 iterations each)
4. **Handoff Preparation**: Complete Resumption Section, document rollback strategy

Agent handles step sequencing and specialist orchestration per [manager-agents.instructions.md](../instructions/manager-agents.instructions.md).

## Expected Output

Plan file at `docs/plans/PLAN-{NNN}-{kebab-case-name}.md` with:
- Numbered steps with verification commands
- File manifest (F1, F2, etc.) for traceability
- Resumption Section ready for execution
