---
description: Comprehensive tech debt analysis and prioritization
agent: Specialist - Code Quality
---

# Analyze Tech Debt

## Context

Comprehensive technical debt analysis using automated tools to identify unused code, circular dependencies, and maintenance burden.

## Task

Run tech debt detection and provide prioritized action plan:

1. Execute `npm run debt:check` (runs knip, ts-prune, depcheck, madge)
2. Analyze results: filter false positives, identify critical issues
3. Prioritize findings: P0 (blocks build) > P1 (>200 LOC or >1MB) > P2 (minor cleanup)
4. Create action plan with impact/effort estimates

See [copilot-instructions.md](../copilot-instructions.md#tech-debt-tools) for tool details.

## Expected Output

### Summary Stats
```
Tech Debt Analysis
==================
Unused files: N (X KB)
Unused exports: N
Unused dependencies: N (X MB)
Circular dependencies: N cycles

Estimated cleanup value: X KB code, Y MB deps
```

### Priority Matrix

| Priority | Count | Total Impact | Next Steps |
|----------|-------|--------------|------------|
| P0 | N | {size/risk} | Fix now |
| P1 | N | {size/risk} | Schedule for sprint |
| P2 | N | {size/risk} | Cleanup when convenient |

### Action Items

```markdown
## P0: Critical (Fix Now)
- [ ] Break circular dependency: src/moduleA ↔ src/moduleB
  - Effort: Medium
  - Impact: Blocks tree-shaking
  - Approach: Extract shared interface to src/interfaces/

## P1: High Priority (Next Sprint)
- [ ] Remove unused file: src/lib/legacy/old-api.ts (347 LOC)
  - Last modified: 6 months ago
  - No imports found
  - Action: Delete file, remove from index

- [ ] Remove unused dependency: unused-large-lib (2.3 MB)
  - Not imported anywhere
  - Last used: v0.2.0
  - Action: npm uninstall unused-large-lib

## P2: Medium Priority (Opportunistic Cleanup)
- [ ] Remove N unused exports in src/utils/
- [ ] Clean up N unused type definitions
```

### False Positives (Document)

List any findings that are intentional:
- Test utilities exported for reuse
- Public APIs not yet consumed
- Build-time only dependencies

## Automation

For CI/CD integration:
```yaml
# .github/workflows/tech-debt.yml
- name: Check tech debt
  run: npm run debt:check
  continue-on-error: true  # Don't fail builds, just report
```

Consider weekly automated reports or PR comments for visibility.
