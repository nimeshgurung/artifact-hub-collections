# Tag Consolidation - Software Engineering Focus

## Overview

Reduced the chatmode tag taxonomy from 71+ unique tags to 5 focused tags relevant for software engineering workflows.

## New Tag Taxonomy

### 1. **CI CD Pipeline** (4 chatmodes)

Build, deployment, version control, and integration workflows.

- senior-devops
- finishing-a-development-branch
- using-git-worktrees
- sharing-skills

### 2. **Testing** (8 chatmodes)

Test-driven development, quality assurance, and validation patterns.

- test-driven-development
- testing-anti-patterns
- testing-skills-with-subagents
- condition-based-waiting
- webapp-testing
- senior-qa
- verification-before-completion

### 3. **Code Quality** (18 chatmodes)

Code review, debugging, architecture, and development practices.

- code-reviewer
- receiving-code-review
- requesting-code-review
- systematic-debugging
- root-cause-tracing
- defense-in-depth
- senior-security
- senior-secops
- senior-architect
- senior-backend
- senior-frontend
- senior-fullstack
- dispatching-parallel-agents
- subagent-driven-development
- using-superpowers
- gdpr-dsgvo-expert
- information-security-manager-iso27001
- isms-audit-expert

### 4. **Product** (31 chatmodes)

Product management, design, documentation, and business workflows.

- agile-product-owner
- product-manager-toolkit
- product-strategist
- brainstorming
- writing-plans
- executing-plans
- ux-researcher-designer
- ui-design-system
- docx, pdf, pptx, xlsx (document handling)
- canvas-design
- brand-guidelines
- internal-comms
- theme-factory
- slack-gif-creator
- ceo-advisor, cto-advisor
- content-creator
- marketing-demand-acquisition
- marketing-strategy-pmm
- (plus various compliance/regulatory roles)

### 5. **AI Engineering** (11 chatmodes)

LLM tooling, prompt engineering, ML/AI development, and AI-specific workflows.

- mcp-builder
- senior-prompt-engineer
- senior-ml-engineer
- senior-data-scientist
- senior-data-engineer
- senior-computer-vision
- skill-creator
- writing-skills
- artifacts-builder
- template-skill
- algorithmic-art

## Implementation Details

### Files Updated

- 72 individual `metadata.json` files in `chatmodes/generated/` and `chatmodes/examples/`
- 72 individual `metadata.json` files in `frontend/public/chatmodes/`
- 2 `index.json` files (main chatmodes and frontend public)

### Changes Made

1. **tags** field: Replaced multi-tag arrays with single-tag arrays matching the new taxonomy
2. **category** field: Updated to match the new tag value for consistency

### Before Example

```json
{
  "category": "general",
  "tags": ["general", "test-driven-development", "chatmode"]
}
```

### After Example

```json
{
  "category": "Testing",
  "tags": ["Testing"]
}
```

## Rationale

The previous 71-tag system covered too broad a spectrum including:

- Executive/C-level roles (CEO, CTO advisors)
- Medical device compliance (FDA, MDR, QMS)
- Marketing and content creation
- Various specialized engineering roles
- Creative tooling (GIF creators, design themes)

The new 5-tag system focuses on core software engineering concerns:

- **Pipeline**: How code moves from development to production
- **Testing**: How we validate correctness
- **Quality**: How we maintain standards and architecture
- **Product**: How we plan and design features
- **AI Engineering**: How we build and integrate AI systems

This consolidation makes it easier for software engineers to:

- Find relevant chatmodes quickly
- Filter by their current phase of work
- Navigate without being overwhelmed by off-topic categories

## Ingestion Pipeline Updates

To ensure **new chatmodes automatically follow the new taxonomy**, the converter pipeline has been updated:

### Modified Files

1. **`packages/types/src/index.ts`**
   - Updated `SkillCategory` type to include the 5 new tags as primary values
   - Kept legacy categories for backward compatibility

2. **`tools/converter/src/pilot.ts`**
   - `mapCategory()`: Now maps raw category strings to the new 5-tag taxonomy using keyword detection
   - `ensureTags()`: Enforces single-tag policy and validates against the new taxonomy
   - Automatically defaults to "Product" for unmapped/general categories

### How It Works

When a new skill is ingested:

```typescript
// Input: raw skill with category "testing" or tags ["qa", "automation"]
// Output: { category: "Testing", tags: ["Testing"] }

// Input: raw skill with category "devops" or tags ["ci", "cd"]
// Output: { category: "CI CD Pipeline", tags: ["CI CD Pipeline"] }

// Input: raw skill with category "general" or no tags
// Output: { category: "Product", tags: ["Product"] }
```

The converter uses keyword matching to intelligently map categories:

- **Testing**: "test", "qa"
- **CI CD Pipeline**: "ci", "cd", "pipeline", "deploy", "devops"
- **Code Quality**: "code", "quality", "review", "architect", "debug", "security"
- **AI Engineering**: "ai", "ml", "prompt", "mcp", "llm"
- **Product**: "product", "ux", "design", "plan", "agile"

## UI Changes

### Removed Difficulty Filtering

The difficulty-based filtering system has been removed from the frontend because:

- 71 of 72 chatmodes were marked "introductory" - not a useful discriminator
- The new tag-based system (5 categories) provides better granularity for filtering
- Difficulty was redundant with the more meaningful category/tag system

**Removed Components:**

- Difficulty filter radio buttons in FilterPanel
- Difficulty badges on chatmode cards
- `difficultyIndex` from useChatmodesData hook
- All difficulty-related CSS styles

**Simplified UI:**

- Users now filter exclusively by tags (the 5 software engineering categories)
- Cleaner card layout without difficulty badges
- More prominent tag display for better categorization

## Future Considerations

While many chatmodes were retained in the "Product" category despite not being strictly software-engineering focused (e.g., compliance, marketing, creative tools), they remain available for users who need them. A future iteration could:

- Add an "active/archived" status to de-emphasize non-engineering chatmodes
- Create separate collections for different domains (medical, marketing, etc.)
- Add secondary tags for more granular filtering within the 5 main categories
- Implement stricter ingestion filters to exclude off-topic skills entirely
