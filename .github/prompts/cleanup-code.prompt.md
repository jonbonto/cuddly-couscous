---
description: Reorganize code - move methods to proper locations, eliminate duplication, remove dead code
agent: Specialist - Code Quality
---

# Cleanup Code

## Context

Structural cleanup: methods in wrong files, duplicated logic, dead code, legacy patterns, unnecessary indirection.

## Task

Cleanup scope: `${input:scope:Enter path, 'staged', or 'all'}`

Review codebase for structural issues:
- Methods/functions in wrong files (move to logical locations)
- Duplicated logic (consolidate to single source)
- Dead code (unreachable, unused exports, commented code)
- Legacy "compatibility" patterns (remove them)
- Unnecessary indirection (wrappers that add no value)

Use `npm run debt:check` for automated detection.

For each issue: move/delete code, update all callers/imports, verify with `npx tsc --noEmit` and tests.

**Principles**: Fix forward (no deprecation wrappers), no dead code, one source of truth, right file for each method.

## Expected Output

| Category | Files Changed | Lines Removed | Verification |
|----------|---------------|---------------|-------------|
| {type} | {count} | {lines} | ✅ Pass |
