---
description: Create or update GitHub Actions workflow
agent: Specialist - GitHub Actions
argument-hint: Workflow purpose (e.g., run tests on PR)
---

# Create/Update GitHub Actions Workflow

## Context

Use this prompt to create new or update existing GitHub Actions workflows. Follows security best practices including minimal permissions and SHA pinning.

## Task

`${input:action:Enter 'create' or 'update'}` workflow for: `${input:purpose:Describe workflow purpose (e.g., 'run tests on PR')}`

1. Gather requirements: triggers, secrets, permissions, branches
2. Review `.github/workflows/` for existing patterns
3. Apply security best practices from [github-actions.instructions.md](../instructions/github-actions.instructions.md)
4. Create/update workflow at `.github/workflows/{name}.yml`

Agent handles workflow structure and security validation.

## Expected Output

Workflow file at `.github/workflows/{name}.yml` with:
- Proper trigger configuration
- Security-compliant permissions
- SHA-pinned dependencies
- Clear job and step names
