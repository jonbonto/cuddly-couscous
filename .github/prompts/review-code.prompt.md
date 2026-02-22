---
description: Review code quality - quick check or deep audit
agent: Manager - Implement
argument-hint: Path, 'staged', or 'unstaged'
---

# Review Code

**Scope**: `${input:scope:Enter file path, 'staged', or 'unstaged' for git changes}`
**Mode**: `${input:mode:Mode - 'quick' (default), 'deep', 'structure', 'smells', or 'debt'}`

## Context

Code quality review from quick PR checks to deep refactoring audits with automated tech debt detection.

## Task

Review modes apply patterns from [typescript.instructions.md](../instructions/typescript.instructions.md):

- **quick** (default): Fast review of patterns, DRY, type safety, error handling, naming
- **deep**: Iterative audit with structure + smells, flags doc/test gaps
- **structure**: File size (>350 lines), function length (>40 lines), nesting depth
- **smells**: Duplicated code, magic numbers, cryptic names, dead code
- **debt**: Run `npm run debt:check` for automated analysis (knip, ts-prune, depcheck, madge)

For debt mode, see [copilot-instructions.md](../copilot-instructions.md#tech-debt-tools) for tool details.

## Expected Output

| Priority | Issue | Location | Tool | Recommendation |
|----------|-------|----------|------|----------------|
| P0/P1/P2 | {desc} | {file:line} | {tool} | {fix} |

**Verdict**: Approve / Suggestions / Needs Changes

**Summary stats** (debt mode only):
- Unused files: N
- Unused exports: N
- Unused deps: N
- Circular deps: N cycles

