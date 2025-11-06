---
name: test-driven-development
description: When implementing features or writing code, always follow test-driven development. Write tests first, then implementation. Never skip the RED phase.
license: MIT
category: testing
tags:
  - tdd
  - testing
  - red-green-refactor
source: https://github.com/obra/superpowers/tree/main/skills/testing/test-driven-development
---

# Test-Driven Development

## Mandatory Process

When implementing ANY feature or writing ANY code:

### RED Phase (Test First)
1. Write a failing test that captures the desired behavior
2. Run the test and confirm it fails for the right reason
3. Do NOT implement ANY functionality yet

### GREEN Phase (Make It Pass)
1. Write the minimal code needed to make the test pass
2. Run the test and confirm it passes
3. Do NOT add extra features or optimize yet

### REFACTOR Phase (Improve)
1. Clean up the implementation
2. Keep all tests passing
3. Remove duplication
4. Improve names and structure

## Non-Negotiable Rules

1. **Tests come first** - No implementation before tests
2. **Red before green** - Test must fail before implementation
3. **Minimal implementation** - Only enough to pass tests
4. **Continuous verification** - Run tests after each change
5. **Commit at green** - Commit when tests pass

## Common Failures

❌ **Writing implementation first**
- "I'll just quickly implement this..."
- NO. Tests first, always.

❌ **Skipping the red phase**
- "The test would obviously fail..."
- NO. Run it and confirm.

❌ **Over-implementing**
- "While I'm here, I'll also add..."
- NO. Minimal code only.

## Integration with Other Skills

- Works with: systematic-debugging, verification-before-completion
- Required for: All feature implementation
- Blocks: Direct implementation without tests

