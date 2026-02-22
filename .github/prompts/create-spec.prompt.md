---
description: Discover requirements through JTBD methodology and create specification (WHAT to build)
agent: Manager - Spec
argument-hint: Feature or requirement to specify
---

# Create Specification

**Feature**: `${input:featureName:Describe the feature or requirement}`

## Context

Discover requirements through Jobs-to-be-Done methodology and create a formal specification. **SPEC = WHAT** to build with testable acceptance criteria.

**For implementation planning**: Use `/create-plan` after spec is approved.

## Task

Conduct discovery using Jobs-to-be-Done methodology and produce specification:

1. **Discovery (JTBD)**: Explore real need, trigger, forces, anxieties, success criteria
2. **Requirements Analysis**: Review code, existing patterns, affected files
3. **Specification**: User stories with MoSCoW priorities, testable acceptance criteria, Won't Have scope
4. **Specialist Review**: Invoke relevant specialists per discovery (max 3 iterations each)

Agent handles detailed JTBD interview and specialist orchestration per [manager-agents.instructions.md](../instructions/manager-agents.instructions.md).

## Expected Output

Spec file at `docs/specs/SPEC-{NNN}-{kebab-case-name}.md` with:
- Testable acceptance criteria for all stories
- MoSCoW priorities assigned
- Handoff section with affected domains and file lists for `/create-plan`
