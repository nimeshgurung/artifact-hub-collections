# Improved Chatmode Descriptions (100-char optimized)

These descriptions are optimized for VS Code's 100-character limit while maintaining clarity and utility.

## Current Issues

- VS Code chatmodes have a **100-character hard limit** on descriptions
- Claude skills allow up to 1024 characters
- Current truncation cuts descriptions mid-sentence, losing critical context

## Recommended Changes

Update the `description:` field in each `SKILL.md` file to be ≤100 characters:

### obra/superpowers Skills

#### test-driven-development
**Current** (213 chars):
```
Use when implementing any feature or bugfix, before writing implementation code - write the test first, watch it fail, write minimal code to pass; ensures tests actually verify behavior by requiring failure first
```

**Improved** (86 chars):
```
Write tests first, watch them fail, then implement. Enforces test-first workflow.
```

#### systematic-debugging
**Current** (230 chars):
```
Use when encountering any bug, test failure, or unexpected behavior, before proposing fixes - four-phase framework (root cause investigation, pattern analysis, hypothesis testing, implementation) that ensures understanding before attempting solutions
```

**Improved** (93 chars):
```
Four-phase debugging framework: investigate, analyze patterns, test hypotheses, implement.
```

#### brainstorming
**Current** (251 chars):
```
Use when creating or developing, before writing code or implementation plans - refines rough ideas into fully-formed designs through collaborative questioning, alternative exploration, and incremental validation. Don't use during clear 'mechanical' processes
```

**Improved** (88 chars):
```
Refine rough ideas into designs through questioning and exploration before coding.
```

#### writing-plans
**Current** (254 chars):
```
Use when design is complete and you need detailed implementation tasks for engineers with zero codebase context - creates comprehensive implementation plans with exact file paths, complete code examples, and verification steps assuming engineer has minimal domain knowledge
```

**Improved** (99 chars):
```
Create detailed implementation plans with file paths, code examples, and verification steps.
```

#### executing-plans
**Current** (194 chars):
```
Use when partner provides a complete implementation plan to execute in controlled batches with review checkpoints - loads plan, reviews critically, executes tasks in batches, reports for review between batches
```

**Improved** (90 chars):
```
Execute implementation plans in batches with review checkpoints between each batch.
```

#### requesting-code-review
**Current** (207 chars):
```
Use when completing tasks, implementing major features, or before merging to verify work meets requirements - dispatches superpowers:code-reviewer subagent to review implementation against plan or requirements before proceeding
```

**Improved** (88 chars):
```
Review implementation against requirements before merging using code review agent.
```

#### verification-before-completion
**Current** (198 chars):
```
Use when about to claim work is complete, fixed, or passing, before committing or creating PRs - requires running verification commands and confirming output before making any success claims; evidence before assertions always
```

**Improved** (86 chars):
```
Run verification commands and confirm output before claiming work complete.
```

#### condition-based-waiting
**Current** (208 chars):
```
Use when tests have race conditions, timing dependencies, or inconsistent pass/fail behavior - replaces arbitrary timeouts with condition polling to wait for actual state changes, eliminating flaky tests from timing guesses
```

**Improved** (88 chars):
```
Replace arbitrary timeouts with condition polling to eliminate flaky async tests.
```

#### testing-anti-patterns
**Current** (233 chars):
```
Use when writing or changing tests, adding mocks, or tempted to add test-only methods to production code - prevents testing mock behavior, production pollution with test-only methods, and mocking without understanding dependencies
```

**Improved** (84 chars):
```
Prevent testing anti-patterns: mock abuse, test-only production code pollution.
```

#### defense-in-depth
**Current** (176 chars):
```
Use when invalid data causes failures deep in execution, requiring validation at multiple system layers - validates at every layer data passes through to make bugs structurally impossible
```

**Improved** (76 chars):
```
Validate data at every layer to make bugs structurally impossible.
```

#### root-cause-tracing
**Current** (230 chars):
```
Use when errors occur deep in execution and you need to trace back to find the original trigger - systematically traces bugs backward through call stack, adding instrumentation when needed, to identify source of invalid data or incorrect behavior
```

**Improved** (87 chars):
```
Trace bugs backward through call stack to identify source of invalid data or behavior.
```

#### using-git-worktrees
**Current** (191 chars):
```
Use when starting feature work that needs isolation from current workspace or before executing implementation plans - creates isolated git worktrees with smart directory selection and safety verification
```

**Improved** (76 chars):
```
Create isolated git worktrees for feature work with safety verification.
```

#### finishing-a-development-branch
**Current** (181 chars):
```
Use when implementation is complete, all tests pass, and you need to decide how to integrate the work - guides completion of development work by presenting structured options for merge, PR, or cleanup
```

**Improved** (82 chars):
```
Guide branch completion with structured options for merge, PR, or cleanup.
```

#### subagent-driven-development
**Current** (196 chars):
```
Use when executing implementation plans with independent tasks in the current session - dispatches fresh subagent for each task with code review between tasks, enabling fast iteration with quality gates
```

**Improved** (84 chars):
```
Dispatch subagents for independent tasks with code review between iterations.
```

### anthropics/skills

#### skill-creator
**Current** (144 chars):
```
Guide for creating effective skills. This skill should be used when users want to create a new skill (or update an existing skill) that extends Claude's capabilities
```

**Improved** (63 chars):
```
Guide for creating and updating effective Claude/Copilot skills.
```

#### mcp-builder
**Current** (142 chars):
```
Guide for creating high-quality MCP (Model Context Protocol) servers that enable LLMs to interact with external services through well-designed tools
```

**Improved** (75 chars):
```
Create MCP servers enabling LLMs to interact with external services.
```

#### webapp-testing
**Current** (varies):
```
Automated browser testing using Playwright for web applications
```

**Improved** (64 chars):
```
Automated browser testing with Playwright for web applications.
```

## Implementation

To apply these changes:

1. Update each `SKILL.md` file's `description:` frontmatter field
2. Re-run the converter: `pnpm --filter @chatmode/scripts generate`
3. Verify the truncation is no longer needed

Or keep the smart truncation and accept that some context is lost.

## Notes

- The 100-char limit is a **VS Code requirement** and cannot be changed
- Claude skills use up to 1024 chars for better matching accuracy
- We're optimizing for clarity within constraints
- Each description follows the pattern: `[action verb] + [what it does] + [when/how]`




