# Quick Reference: Claude Skills Portability for GitHub Copilot Chatmode

## Priority Matrix

| Skill Name                         | Source             | Portability | Priority | Effort | Value  | Status     |
| ---------------------------------- | ------------------ | ----------- | -------- | ------ | ------ | ---------- |
| **test-driven-development**        | obra/superpowers   | 100%        | P0       | Low    | High   | Start Here |
| **systematic-debugging**           | obra/superpowers   | 100%        | P0       | Low    | High   | Start Here |
| **brainstorming**                  | obra/superpowers   | 95%         | P0       | Low    | High   | Start Here |
| **writing-plans**                  | obra/superpowers   | 95%         | P0       | Low    | High   | Start Here |
| **requesting-code-review**         | obra/superpowers   | 90%         | P0       | Medium | High   | Start Here |
| **skill-creator**                  | anthropics/skills  | 95%         | P0       | Medium | High   | Foundation |
| **verification-before-completion** | obra/superpowers   | 100%        | P1       | Low    | High   | Phase 2    |
| **using-git-worktrees**            | obra/superpowers   | 85%         | P1       | Medium | High   | Phase 2    |
| **finishing-a-development-branch** | obra/superpowers   | 85%         | P1       | Medium | High   | Phase 2    |
| **receiving-code-review**          | obra/superpowers   | 90%         | P1       | Low    | Medium | Phase 2    |
| **condition-based-waiting**        | obra/superpowers   | 95%         | P1       | Low    | Medium | Phase 3    |
| **testing-anti-patterns**          | obra/superpowers   | 100%        | P1       | Low    | Medium | Phase 3    |
| **root-cause-tracing**             | obra/superpowers   | 100%        | P1       | Low    | High   | Phase 2    |
| **defense-in-depth**               | obra/superpowers   | 95%         | P1       | Medium | Medium | Phase 3    |
| **executing-plans**                | obra/superpowers   | 90%         | P1       | Medium | High   | Phase 2    |
| **SPARC-methodology**              | ruvnet/claude-flow | 95%         | P1       | Medium | High   | Phase 4    |
| **subagent-driven-development**    | obra/superpowers   | 70%         | P2       | High   | Medium | Phase 4    |
| **webapp-testing**                 | anthropics/skills  | 80%         | P1       | Medium | High   | Phase 3    |
| **review-implementing**            | BehiSecc/awesome   | 85%         | P2       | Medium | Medium | Phase 3    |
| **test-fixing**                    | BehiSecc/awesome   | 90%         | P1       | Low    | Medium | Phase 3    |
| **git-pushing**                    | BehiSecc/awesome   | 80%         | P2       | Medium | Medium | Phase 2    |
| **file-organizer**                 | BehiSecc/awesome   | 70%         | P2       | High   | Low    | Phase 4    |
| **mcp-server**                     | anthropics/skills  | 75%         | P2       | High   | Medium | Phase 4    |
| **repomix**                        | mrgoonie/claudekit | 80%         | P2       | Medium | Medium | Phase 4    |

## Priority Definitions

- **P0**: Must have - Core development workflow skills
- **P1**: Should have - Important workflow enhancements
- **P2**: Nice to have - Additional capabilities

## Effort Estimates

- **Low**: 1-3 days to port and test
- **Medium**: 1-2 weeks to adapt properly
- **High**: 2-4 weeks including significant rework

## Value Categories

- **High**: Daily use, significant workflow improvement
- **Medium**: Weekly use or moderate improvement
- **Low**: Occasional use or minor improvement

## Implementation Phases

### Phase 1: Foundation (Week 1-2)

**Goal**: Establish skill system and prove concept

Skills:

1. skill-creator (foundation for all others)
2. test-driven-development
3. systematic-debugging
4. brainstorming
5. writing-plans

**Deliverable**: Working skill loading system + 5 functional skills

### Phase 2: Core Workflows (Week 3-4)

**Goal**: Complete essential development workflows

Skills:

1. verification-before-completion
2. root-cause-tracing
3. executing-plans
4. requesting-code-review
5. using-git-worktrees
6. finishing-a-development-branch
7. receiving-code-review
8. git-pushing

**Deliverable**: Complete git integration + quality gates

### Phase 3: Testing Excellence (Week 5-6)

**Goal**: Comprehensive testing support

Skills:

1. condition-based-waiting
2. testing-anti-patterns
3. test-fixing
4. webapp-testing
5. review-implementing
6. defense-in-depth

**Deliverable**: Full testing workflow support

### Phase 4: Advanced Features (Week 7-8)

**Goal**: Differentiated capabilities

Skills:

1. SPARC-methodology
2. mcp-server
3. subagent-driven-development
4. repomix
5. file-organizer

**Deliverable**: Advanced workflow patterns

## Skill Repositories Summary

| Repository                 | License    | Stars | Skills     | Focus           | Recommendation |
| -------------------------- | ---------- | ----- | ---------- | --------------- | -------------- |
| **obra/superpowers**       | MIT        | ~500  | 20+        | Dev workflows   | Primary source |
| **anthropics/skills**      | Apache 2.0 | ~1000 | 12         | Examples + Docs | Reference      |
| **travisvn/awesome**       | -          | ~300  | Directory  | Curation        | Discovery      |
| **BehiSecc/awesome**       | -          | ~100  | Directory  | Community       | Discovery      |
| **alirezarezvani/factory** | MIT        | ~50   | Generators | Tools           | Advanced       |

## Quick Start Checklist

### For Porting Your First Skill

- [ ] Read the skill-creator skill from anthropics/skills
- [ ] Choose a Tier 1 skill (test-driven-development recommended)
- [ ] Extract the workflow/methodology (ignore Claude-specific implementation)
- [ ] Create skill metadata (triggers, dependencies, priority)
- [ ] Write Copilot-compatible instructions
- [ ] Add VS Code integration points
- [ ] Test with real development scenarios
- [ ] Iterate based on feedback

### For Building the Skill System

- [ ] Design skill loading mechanism
- [ ] Implement trigger detection
- [ ] Create skill metadata schema
- [ ] Build progressive disclosure system
- [ ] Add VS Code API integrations
- [ ] Implement skill composition
- [ ] Add telemetry/metrics
- [ ] Write documentation

## Key Differences: Claude vs Copilot

| Aspect           | Claude Skills                   | Copilot Adaptation                    |
| ---------------- | ------------------------------- | ------------------------------------- |
| **Environment**  | Linux container with Python     | VS Code workspace, multi-language     |
| **File Access**  | Direct filesystem via tools     | VS Code File System API               |
| **Execution**    | Python scripts in skills folder | Generate code for user to run         |
| **Context**      | Markdown + YAML in SKILL.md     | JSON metadata + Markdown              |
| **Triggering**   | Description matching            | Intent detection + patterns           |
| **Dependencies** | Python packages                 | VS Code extensions, npm packages      |
| **Integration**  | Computer use tools              | VS Code APIs (Git, Testing, Terminal) |

## Anti-Patterns to Avoid

### ❌ Don't Do This

1. **Direct Python Script Translation**
   - Claude skills with Python scripts ≠ Copy-paste to Copilot
   - Instead: Extract the logic, implement in appropriate language

2. **Over-Specific Triggering**
   - Don't require exact keyword matches
   - Instead: Use intent detection and fuzzy matching

3. **Ignoring VS Code Integration**
   - Don't generate scripts for terminal only
   - Instead: Leverage VS Code APIs for better UX

4. **Monolithic Skills**
   - Don't create one giant skill for everything
   - Instead: Compose smaller, focused skills

5. **Claude-isms**
   - Don't reference Claude-specific features
   - Instead: Use generic terminology

### ✅ Do This Instead

1. **Extract Methodology**
   - Focus on the workflow pattern
   - Adapt implementation to Copilot's strengths

2. **Context-Aware Triggering**
   - Use workspace context, file types, user intent
   - Multiple trigger patterns per skill

3. **Native Integration**
   - Use VS Code Testing API for test skills
   - Use VS Code Git API for git skills
   - Use language servers for code analysis

4. **Composable Design**
   - Small, single-purpose skills
   - Clear composition rules
   - Dependency management

5. **Universal Language**
   - Generic AI assistant terminology
   - Cross-platform workflows
   - Language-agnostic where possible

## Resources for Deep Dive

### Must-Read

1. [obra/superpowers README](https://github.com/obra/superpowers)
   - Best practices from production use
   - 20+ battle-tested skills

2. [Anthropic's Skill Creation Guide](https://github.com/anthropics/skills/tree/main/skill-creator)
   - Official methodology
   - Progressive disclosure patterns

3. [Claude Code Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices)
   - TDD workflows
   - Image/diagram usage
   - Custom commands

### Recommended Reading

1. [Superpowers Blog Post](https://blog.fsck.com/2025/10/09/superpowers/)
   - Philosophy and design
   - Real-world usage patterns

2. [TDD with Claude Code](https://thenewstack.io/claude-code-and-the-art-of-test-driven-development/)
   - Practical TDD implementation
   - Human-AI collaboration patterns

3. [Skills Engineering Post](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
   - Technical architecture
   - Token efficiency strategies

### Tools

1. [tdd-guard](https://github.com/nizos/tdd-guard)
   - Automated TDD enforcement
   - Language: TypeScript/Python/PHP/Go/Rust
   - Inspiration for quality gates

2. [claude-code-skill-factory](https://github.com/alirezarezvani/claude-code-skill-factory)
   - Skill generation toolkit
   - 69 professional prompts
   - Advanced patterns

## Sample Skill: TDD for Copilot

```json
{
  "name": "test-driven-development",
  "version": "1.0.0",
  "description": "Enforces RED-GREEN-REFACTOR TDD cycle when implementing features",
  "author": "Your Name",
  "license": "MIT",

  "triggers": {
    "keywords": ["TDD", "test first", "write tests", "test driven", "red green refactor"],
    "patterns": [
      "implement .* feature",
      "add .* functionality",
      "create .* component",
      "build .* module"
    ],
    "contexts": {
      "file_patterns": ["*.test.*", "*_test.*", "*.spec.*"],
      "workspace_types": ["node", "python", "java", "csharp"],
      "before": ["code_generation", "feature_start"],
      "on_mention": true
    }
  },

  "config": {
    "mandatory": true,
    "priority": "high",
    "composable": true,
    "progressive_disclosure": true
  },

  "dependencies": {
    "vscode_apis": ["testing", "terminal", "workspace"],
    "min_vscode_version": "1.80.0"
  },

  "workflow": {
    "phases": ["RED", "GREEN", "REFACTOR"],
    "requires_tests_first": true,
    "verification_required": true
  }
}
```

## Next Steps

1. **Immediate**: Review obra/superpowers skills in detail
2. **Week 1**: Port skill-creator and test-driven-development
3. **Week 2**: Build skill loading infrastructure
4. **Week 3-4**: Port core workflow skills (P0)
5. **Month 2**: Complete Phase 2 and 3 skills
6. **Month 3**: Advanced features and community feedback

## Questions to Consider

1. **Licensing**: All ported skills should maintain original licenses (MIT/Apache 2.0)
2. **Attribution**: How to credit original authors?
3. **Distribution**: npm package? VS Code extension? GitHub repo?
4. **Updates**: How to sync with upstream skill improvements?
5. **Community**: Open contribution process?

---

**Quick Reference Version**: 1.0
**Last Updated**: November 5, 2025
**Best Used With**: Full analysis document (claude-skills-for-copilot-chatmode.md)
