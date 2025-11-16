# Open Source Claude Skills for GitHub Copilot Chatmode

A comprehensive analysis of open source Claude skills that can be ported to GitHub Copilot chatmode, based on November 2025 research.

## Executive Summary

The Claude skills ecosystem has matured significantly since its October 2025 launch. There are now 100+ open source skills across multiple repositories, with the most valuable being development-focused workflow skills that align perfectly with Copilot's strengths. This document identifies high-portability candidates and adaptation strategies.

---

## Key Repositories

### 1. **anthropics/skills** (Official Repository)

- **URL**: https://github.com/anthropics/skills
- **License**: Apache 2.0 (example-skills), Source-available (document-skills)
- **Status**: Actively maintained by Anthropic
- **Contents**:
  - Example skills (Open Source)
  - Document manipulation skills (Source-available reference)
  - Skill creator templates

### 2. **obra/superpowers** (Community Flagship)

- **URL**: https://github.com/obra/superpowers
- **License**: MIT
- **Status**: Highly active community project
- **Contents**: 20+ battle-tested development workflow skills
- **Special Value**: These are the most production-proven skills for development workflows

### 3. **travisvn/awesome-claude-skills** (Curated Directory)

- **URL**: https://github.com/travisvn/awesome-claude-skills
- **Purpose**: Comprehensive directory of all available Claude skills
- **Value**: Discovery and tracking of community skills

### 4. **alirezarezvani/claude-code-skill-factory**

- **URL**: https://github.com/alirezarezvani/claude-code-skill-factory
- **Purpose**: Toolkit for generating production-ready skills at scale
- **Notable**: Includes 69 professional prompt presets

### 5. **alirezarezvani/claude-skills** (Domain Expert Collection)

- **URL**: https://github.com/alirezarezvani/claude-skills
- **Contents**: 42 production-ready skills across domains
- **Focus**: Marketing, executive leadership, product development, engineering

---

## Highly Portable Skills for Copilot Chatmode

### Tier 1: Workflow & Development Process (95-100% Portable)

These skills are language/tool-agnostic and focus on development methodology:

#### **From obra/superpowers:**

1. **test-driven-development**
   - Enforces RED-GREEN-REFACTOR cycle
   - Works with any testing framework
   - **Copilot Adaptation**: Can be directly ported with minimal changes to trigger patterns
   - **Value**: Forces disciplined testing workflows

2. **systematic-debugging**
   - 4-phase root cause analysis process
   - Framework-agnostic methodology
   - **Copilot Adaptation**: Perfect fit for Copilot's diagnostic capabilities
   - **Components**:
     - Reproduce the issue
     - Isolate the root cause
     - Fix the problem
     - Verify the solution

3. **condition-based-waiting** (Async Testing)
   - Patterns for handling async operations in tests
   - Language-agnostic principles
   - **Copilot Adaptation**: Direct port with language-specific examples

4. **testing-anti-patterns**
   - Identifies common testing mistakes
   - Framework-independent warnings
   - **Copilot Adaptation**: Can be enhanced with Copilot's code analysis

5. **root-cause-tracing**
   - Methodical problem identification
   - Works across any stack
   - **Copilot Adaptation**: Complements Copilot's error analysis

6. **verification-before-completion**
   - Ensures work is actually done before claiming completion
   - Multiple validation layers
   - **Copilot Adaptation**: Can integrate with Copilot's validation tools

7. **defense-in-depth**
   - Multi-layered testing and security practices
   - Universal security principles
   - **Copilot Adaptation**: Enhances Copilot's security suggestions

8. **brainstorming**
   - Socratic design refinement process
   - Interactive problem exploration
   - **Copilot Adaptation**: Works well with Copilot's conversational interface

9. **writing-plans**
   - Detailed implementation planning
   - Step-by-step breakdown methodology
   - **Copilot Adaptation**: Natural fit for Copilot's planning capabilities

10. **executing-plans**
    - Batch execution with checkpoints
    - Progress tracking
    - **Copilot Adaptation**: Can be adapted to Copilot's task execution

11. **requesting-code-review**
    - Pre-review checklists
    - Quality gate patterns
    - **Copilot Adaptation**: Integrates with GitHub PR workflows

12. **receiving-code-review**
    - Responding to feedback systematically
    - Structured response patterns
    - **Copilot Adaptation**: Natural GitHub integration

13. **using-git-worktrees**
    - Parallel development branch management
    - Git workflow optimization
    - **Copilot Adaptation**: Direct port with Git integration

14. **finishing-a-development-branch**
    - Merge/PR decision workflow
    - Quality checks before merge
    - **Copilot Adaptation**: Integrates with GitHub workflow

15. **subagent-driven-development**
    - Fast iteration with quality gates
    - Multi-agent coordination patterns
    - **Copilot Adaptation**: Could map to multi-file editing patterns

#### **From anthropics/skills:**

16. **skill-creator**
    - Meta-skill for creating skills
    - Universal pattern applicable to any system
    - **Copilot Adaptation**: Can be adapted for Copilot chatmode skill creation

17. **webapp-testing**
    - Playwright-based web testing workflows
    - UI verification and debugging
    - **Copilot Adaptation**: Direct port - Playwright works everywhere

18. **mcp-server**
    - Guide for creating MCP servers
    - External API integration patterns
    - **Copilot Adaptation**: Relevant for extending Copilot with external tools

#### **From community repositories:**

19. **SPARC Methodology** (from ruvnet/claude-flow)
    - Specification → Pseudocode → Architecture → Refinement → Completion
    - Five-phase development methodology
    - **Copilot Adaptation**: Can be implemented as a structured workflow

20. **review-implementing** (from BehiSecc/awesome-claude-skills)
    - Evaluate code implementation plans
    - Align with specifications
    - **Copilot Adaptation**: Complements Copilot's code review features

21. **test-fixing** (from BehiSecc/awesome-claude-skills)
    - Detect failing tests
    - Propose patches systematically
    - **Copilot Adaptation**: Natural fit for Copilot's debugging

---

### Tier 2: Development Tools & Integrations (70-85% Portable)

These skills work with specific tools but the patterns are transferable:

22. **git-pushing** (from BehiSecc/awesome-claude-skills)
    - Automate git operations
    - Repository interaction patterns
    - **Adaptation Needed**: Adjust for Copilot's Git integration

23. **file-organizer** (from BehiSecc/awesome-claude-skills)
    - Intelligently organize files and folders
    - Pattern recognition for file structures
    - **Adaptation Needed**: Adapt to VS Code's file system APIs

24. **repomix** (from mrgoonie/claudekit-skills)
    - Package repositories into AI-friendly files
    - Codebase analysis preparation
    - **Copilot Adaptation**: Useful for context generation

25. **turborepo** (from mrgoonie/claudekit-skills)
    - Monorepo build system patterns
    - JavaScript/TypeScript focused
    - **Copilot Adaptation**: Directly applicable to JS/TS projects

26. **ffmpeg** (from mrgoonie/claudekit-skills)
    - Multimedia processing workflows
    - Command-line patterns
    - **Copilot Adaptation**: Can generate ffmpeg commands

27. **imagemagick** (from mrgoonie/claudekit-skills)
    - Image processing workflows
    - Batch operation patterns
    - **Copilot Adaptation**: Command generation skill

---

### Tier 3: Creative & Content Skills (50-70% Portable)

These are valuable but may require significant adaptation:

28. **content-research-writer** (from BehiSecc/awesome-claude-skills)
    - Research, citations, content iteration
    - Quality content creation
    - **Adaptation Needed**: Copilot's context is code-focused

29. **article-extractor** (from BehiSecc/awesome-claude-skills)
    - Extract article text and metadata
    - Web content processing
    - **Adaptation Needed**: Requires web access integration

30. **meeting-insights-analyzer** (from BehiSecc/awesome-claude-skills)
    - Transform transcripts into insights
    - Communication pattern analysis
    - **Adaptation Needed**: Limited applicability in coding context

---

### Tier 4: Scientific & Specialized (40-60% Portable)

These are highly specialized but may be valuable for specific domains:

31. **scientific-packages** (from BehiSecc/awesome-claude-skills)
    - 58 specialized Python packages
    - Bioinformatics, cheminformatics
    - **Adaptation Needed**: Very domain-specific

32. **scientific-databases** (from BehiSecc/awesome-claude-skills)
    - Access to 26 scientific databases
    - PubMed, PubChem, UniProt, etc.
    - **Adaptation Needed**: Requires API integration

33. **csv-data-summarizer** (from BehiSecc/awesome-claude-skills)
    - Automatic CSV analysis
    - Data quality assessment
    - **Copilot Adaptation**: Useful for data analysis workflows

---

## NOT Portable (Reference Only)

### Document Manipulation Skills

From anthropics/skills document-skills folder:

- **docx**: Microsoft Word document manipulation
- **pdf**: PDF creation and manipulation
- **pptx**: PowerPoint presentation creation
- **xlsx**: Excel spreadsheet manipulation

**Why Not Portable**: These are source-available (not open source) and heavily depend on Claude's Python environment with specific libraries (python-docx, pdfplumber, python-pptx, openpyxl). Copilot would need entirely different implementations.

**What to Learn From Them**: The workflow patterns, decision trees, and quality standards are valuable references for creating similar capabilities in Copilot's environment.

---

## Porting Strategy

### Phase 1: Core Development Workflows (Start Here)

**Priority Skills to Port:**

1. test-driven-development
2. systematic-debugging
3. brainstorming
4. writing-plans
5. requesting-code-review

**Why**: These provide immediate value and are framework-agnostic.

### Phase 2: Git & Collaboration

**Priority Skills:**

1. using-git-worktrees
2. finishing-a-development-branch
3. git-pushing
4. receiving-code-review

**Why**: Natural fit with GitHub integration.

### Phase 3: Testing Workflows

**Priority Skills:**

1. condition-based-waiting
2. testing-anti-patterns
3. test-fixing
4. verification-before-completion

**Why**: Complements Copilot's test generation.

### Phase 4: Advanced Patterns

**Priority Skills:**

1. SPARC methodology
2. subagent-driven-development
3. defense-in-depth
4. mcp-server (for extensions)

**Why**: Differentiates your Copilot skills from basic prompting.

---

## Adaptation Patterns

### Pattern 1: Direct Port (for methodology skills)

```markdown
# Example: TDD Skill

## Original (Claude)

Triggers: When implementing features, writing code, adding functionality
Dependencies: Claude's bash tool, file system access

## Adapted (Copilot)

Triggers: When user mentions "TDD", "test first", or starts implementing features
Dependencies: Copilot's ability to edit multiple files, run terminal commands
Integration: VS Code Testing API, language-specific test frameworks
```

### Pattern 2: Tool Substitution (for technical skills)

```markdown
# Example: Webapp Testing

## Original (Claude)

Uses: Playwright via Python scripts in skill folder
Executes: Python scripts with subprocess

## Adapted (Copilot)

Uses: Playwright via TypeScript/JavaScript
Generates: Test files that user can run in VS Code
Integration: VS Code Test Explorer, debugging tools
```

### Pattern 3: Workflow Translation (for process skills)

```markdown
# Example: Code Review Request

## Original (Claude)

Process:

1. Run tests
2. Check linting
3. Review changes
4. Generate PR description
5. Create pull request

## Adapted (Copilot)

Process:

1. Integrate with VS Code Git
2. Run pre-commit hooks
3. Generate PR template
4. Use GitHub CLI or API
5. Provide review checklist
```

---

## Technical Considerations

### Context Window Management

**Claude Skills Approach:**

- Progressive disclosure: metadata → SKILL.md → resources
- Skills trigger based on frontmatter description
- Full content loaded only when relevant

**Copilot Chatmode Adaptation:**

- Similar progressive pattern
- Use VS Code's context APIs
- Implement smart skill triggering based on user intent and workspace context

### Skill Structure Translation

**Claude Format:**

```
skill-name/
├── SKILL.md (required)
│   ├── YAML frontmatter
│   └── Markdown instructions
├── scripts/ (optional)
├── references/ (optional)
└── assets/ (optional)
```

**Suggested Copilot Format:**

```
skill-name/
├── skill.json (metadata, triggers, dependencies)
├── instructions.md (main workflow)
├── examples/ (code examples)
└── templates/ (code templates)
```

### Triggering Mechanisms

**Claude:**

- Automatic based on description matching task
- Manual via skill name mention
- Always-on for certain foundational skills

**Copilot Suggestions:**

- Intent detection from user messages
- Keyword/pattern matching
- Context-aware (current file, workspace type)
- Manual invocation via chat commands

---

## Skill Development Priorities by Use Case

### For Individual Developers

**High Priority:**

1. test-driven-development
2. systematic-debugging
3. code review skills
4. git workflow skills

**Why**: Daily workflow enhancement

### For Teams

**High Priority:**

1. All individual developer skills
2. brainstorming
3. writing-plans
4. SPARC methodology
5. collaboration patterns

**Why**: Standardizes team practices

### For Open Source Projects

**High Priority:**

1. Contributing workflow skills
2. Code review patterns
3. Documentation skills
4. Testing enforcement

**Why**: Onboarding and quality consistency

---

## Implementation Roadmap

### Week 1-2: Foundation

- Port skill-creator pattern
- Implement skill loading system
- Create 3 pilot skills (TDD, debugging, brainstorming)

### Week 3-4: Core Workflows

- Port all Tier 1 workflow skills
- Test with real development scenarios
- Gather feedback

### Week 5-6: Git Integration

- Port Git-related skills
- Integrate with VS Code Git APIs
- Add GitHub CLI support

### Week 7-8: Testing Framework

- Port testing-related skills
- Integrate with language-specific test runners
- Add quality gates

### Week 9-10: Polish & Documentation

- Refine triggering logic
- Write comprehensive docs
- Create example projects

---

## Resources & References

### Official Documentation

- [Claude Skills Announcement](https://www.anthropic.com/news/skills)
- [Equipping Agents with Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- [Skills API Documentation](https://docs.claude.com/en/api/skills)

### Key Repositories

- [anthropics/skills](https://github.com/anthropics/skills)
- [obra/superpowers](https://github.com/obra/superpowers)
- [travisvn/awesome-claude-skills](https://github.com/travisvn/awesome-claude-skills)

### Community Articles

- [Superpowers for Claude Code](https://blog.fsck.com/2025/10/09/superpowers/)
- [Claude Code Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices)

### Tools

- [tdd-guard](https://github.com/nizos/tdd-guard) - Automated TDD enforcement
- [claude-code-skill-factory](https://github.com/alirezarezvani/claude-code-skill-factory) - Skill generation toolkit

---

## Success Metrics

Track these to measure skill effectiveness:

1. **Adoption Rate**: How many developers use the skills?
2. **Triggering Accuracy**: How often do skills trigger appropriately?
3. **Task Completion**: Do skills actually improve workflow completion?
4. **Code Quality**: Measurable improvements in test coverage, bug rates?
5. **Developer Satisfaction**: Survey feedback on usefulness

---

## Conclusion

The Claude skills ecosystem provides a wealth of proven patterns that can enhance GitHub Copilot chatmode. The highest-value opportunities are:

1. **Development workflow skills** (TDD, debugging, planning) - These are universal
2. **Git/GitHub integration skills** - Natural fit for Copilot's environment
3. **Testing enforcement skills** - Fill a gap in current AI coding tools

By focusing on methodology over implementation, you can create a portable skills library that works across multiple AI coding assistants while providing real value to developers.

The key insight: **Skills are not about AI capabilities—they're about encoding human expertise and best practices into reusable, systematic workflows.**

---

## Appendix: Skill Metadata Comparison

### Claude Skill Frontmatter

```yaml
---
name: test-driven-development
description: Enforces RED-GREEN-REFACTOR TDD cycle when implementing features
---
```

### Suggested Copilot Skill Metadata

```json
{
  "name": "test-driven-development",
  "version": "1.0.0",
  "description": "Enforces RED-GREEN-REFACTOR TDD cycle when implementing features",
  "triggers": {
    "keywords": ["TDD", "test first", "write tests"],
    "patterns": ["implement.*feature", "add.*functionality"],
    "contexts": ["before_code_generation", "on_feature_start"]
  },
  "dependencies": {
    "vscode": "^1.80.0",
    "apis": ["testing", "terminal"]
  },
  "languages": ["*"],
  "priority": "high",
  "category": "development-workflow"
}
```

This metadata enables:

- Smart triggering based on context
- Dependency checking
- Language-specific adaptations
- Priority ordering when multiple skills could apply

---

**Document Version**: 1.0
**Last Updated**: November 5, 2025
**Research Sources**: GitHub, Anthropic documentation, community repositories
