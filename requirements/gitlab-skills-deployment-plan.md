# GitLab Skills Repository Deployment Plan

**Project**: Copilot Chatmode Skills Library with Interactive Web Interface
**Repository**: GitLab (with Pages deployment)
**Timeline**: 8-12 weeks
**Team Size**: 1-3 developers

## Executive Summary

Create a GitLab repository that:
1. Converts Claude skills → Copilot chatmode prompts
2. Provides structured skill storage with metadata
3. Deploys interactive documentation via GitLab Pages
4. Enables search, filtering, and browsing
5. Supports continuous integration for skill validation

---

## Project Structure

```
copilot-skills-library/
├── .gitlab-ci.yml                 # CI/CD pipeline
├── README.md                       # Repository documentation
├── LICENSE                         # MIT License
├── CONTRIBUTING.md                 # Contribution guidelines
│
├── skills/                         # Source skills (converted from Claude)
│   ├── development-workflow/
│   │   ├── test-driven-development/
│   │   │   ├── skill.json         # Metadata + config
│   │   │   ├── prompt.md          # Main chatmode prompt
│   │   │   ├── examples/          # Usage examples
│   │   │   │   ├── typescript.md
│   │   │   │   ├── python.md
│   │   │   │   └── java.md
│   │   │   └── templates/         # Code templates
│   │   ├── systematic-debugging/
│   │   ├── brainstorming/
│   │   └── ...
│   ├── git-workflow/
│   ├── testing/
│   ├── collaboration/
│   └── meta/
│
├── tools/                          # Build and conversion tools
│   ├── converter/                  # Claude → Copilot converter
│   │   ├── convert.ts             # Main conversion logic
│   │   ├── parsers/               # Parse Claude SKILL.md
│   │   ├── generators/            # Generate Copilot format
│   │   └── validators/            # Validate converted skills
│   ├── indexer/                   # Build search index
│   │   ├── build-index.ts         # Generate search index
│   │   └── schema.ts              # Index schema
│   └── stats/                     # Generate statistics
│       └── generate-stats.ts      # Skill analytics
│
├── scripts/                        # Utility scripts
│   ├── import-claude-skill.sh     # Import skill from GitHub
│   ├── validate-all.sh            # Validate all skills
│   ├── build.sh                   # Build website
│   └── deploy.sh                  # Deploy to GitLab Pages
│
├── docs/                           # Additional documentation
│   ├── getting-started.md
│   ├── skill-format.md
│   ├── conversion-guide.md
│   └── contributing-skills.md
│
└── website/                        # GitLab Pages site
    ├── public/                     # Built site (generated)
    ├── src/
    │   ├── index.html             # Main page
    │   ├── styles/
    │   │   ├── main.css           # Main styles
    │   │   └── components.css     # Component styles
    │   ├── scripts/
    │   │   ├── app.js             # Main application
    │   │   ├── search.js          # Search functionality
    │   │   ├── navigation.js      # Tab navigation
    │   │   └── filters.js         # Filtering logic
    │   ├── components/
    │   │   ├── skill-card.js      # Skill display component
    │   │   ├── search-bar.js      # Search component
    │   │   └── filter-panel.js    # Filter component
    │   └── data/
    │       ├── skills.json         # Generated skill index
    │       └── categories.json     # Category metadata
    ├── assets/
    │   ├── images/
    │   └── icons/
    └── templates/
        ├── skill-page.html         # Skill detail template
        └── category-page.html      # Category template
```

---

## Phase 1: Repository Setup (Week 1)

### 1.1 Initialize GitLab Repository

**Tasks**:
```bash
# Create repository
gitlab project create copilot-skills-library \
  --description "Comprehensive Copilot chatmode skills library" \
  --visibility public \
  --pages-enabled true

# Initialize local
git init
git remote add origin git@gitlab.com:username/copilot-skills-library.git

# Setup branch protection
# - main: protected, requires MR
# - develop: default branch for work
```

**Deliverables**:
- [ ] GitLab project created
- [ ] Branch protection rules configured
- [ ] Pages enabled
- [ ] Initial README.md
- [ ] LICENSE (MIT)
- [ ] .gitignore (Node, IDE files)

### 1.2 Project Documentation

**Create core docs**:

```markdown
# README.md structure
- Project overview
- Quick start guide
- Available skills catalog
- Usage examples
- Contributing guide
- License info
```

```markdown
# CONTRIBUTING.md
- How to add new skills
- Skill format requirements
- Testing requirements
- PR process
- Code of conduct
```

**Deliverables**:
- [ ] README.md
- [ ] CONTRIBUTING.md
- [ ] LICENSE
- [ ] CODE_OF_CONDUCT.md
- [ ] SECURITY.md

### 1.3 Directory Structure

**Create all directories**:
```bash
mkdir -p skills/{development-workflow,git-workflow,testing,collaboration,meta}
mkdir -p tools/{converter,indexer,stats}/{src,tests}
mkdir -p scripts
mkdir -p docs
mkdir -p website/{src,public,assets,templates}
mkdir -p website/src/{styles,scripts,components,data}
```

**Deliverables**:
- [ ] Complete directory structure
- [ ] Placeholder README.md in each category
- [ ] .gitkeep files where needed

---

## Phase 2: Conversion Tooling (Weeks 2-3)

### 2.1 Skill Format Definition

**Define the Copilot Chatmode Skill Format**:

```typescript
// tools/converter/types/skill.ts

interface CopilotSkill {
  metadata: SkillMetadata;
  prompt: SkillPrompt;
  examples?: Example[];
  templates?: Template[];
  resources?: Resource[];
}

interface SkillMetadata {
  id: string;                    // e.g., "test-driven-development"
  name: string;                  // Human-readable name
  version: string;               // Semantic version
  category: string;              // e.g., "development-workflow"
  tags: string[];                // Searchable tags
  author: {
    name: string;
    url?: string;
    originalSource?: string;     // Link to Claude skill
  };
  license: string;
  description: {
    short: string;               // One-liner
    long: string;                // Detailed description
  };
  copilotConfig: {
    triggers: TriggerConfig;
    priority: number;            // 0-100
    scope: string[];             // "workspace" | "file" | "selection"
  };
  requirements: {
    languages?: string[];        // Supported languages
    frameworks?: string[];       // Required frameworks
    vscodeExtensions?: string[]; // Recommended extensions
  };
  stats: {
    portability: number;         // 0-100
    complexity: "low" | "medium" | "high";
    estimatedValue: "low" | "medium" | "high";
  };
}

interface SkillPrompt {
  system: string;                // System-level instructions
  user: string;                  // User-facing prompt template
  context?: string;              // Additional context
  workflow?: WorkflowStep[];     // Step-by-step workflow
  rules?: Rule[];                // Hard rules
  examples?: string;             // Example conversations
}

interface WorkflowStep {
  phase: string;                 // e.g., "RED", "GREEN", "REFACTOR"
  description: string;
  actions: string[];
  verification: string;
  next?: string;
}

interface Example {
  language: string;
  scenario: string;
  code: string;
  explanation: string;
}

interface Template {
  name: string;
  language: string;
  content: string;
  variables: Record<string, string>;
}
```

**Deliverables**:
- [ ] TypeScript type definitions
- [ ] JSON schema for validation
- [ ] Format documentation

### 2.2 Claude Skill Parser

**Build parser for Claude SKILL.md format**:

```typescript
// tools/converter/src/parsers/claude-parser.ts

export class ClaudeSkillParser {
  /**
   * Parse Claude SKILL.md file
   */
  async parse(skillPath: string): Promise<ClaudeSkill> {
    const content = await fs.readFile(skillPath, 'utf-8');
    
    // Extract frontmatter
    const frontmatter = this.extractFrontmatter(content);
    
    // Parse markdown body
    const sections = this.parseMarkdown(content);
    
    // Extract resources
    const resources = await this.findResources(skillPath);
    
    return {
      name: frontmatter.name,
      description: frontmatter.description,
      body: sections,
      scripts: resources.scripts,
      references: resources.references,
      assets: resources.assets,
    };
  }
  
  private extractFrontmatter(content: string): Frontmatter {
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) throw new Error('No frontmatter found');
    
    return yaml.parse(match[1]);
  }
  
  private parseMarkdown(content: string): Section[] {
    // Use markdown parser to extract sections
    const tokens = marked.lexer(content);
    return this.organizeSections(tokens);
  }
  
  private async findResources(skillPath: string) {
    const dir = path.dirname(skillPath);
    
    return {
      scripts: await this.findFiles(dir, 'scripts'),
      references: await this.findFiles(dir, 'references'),
      assets: await this.findFiles(dir, 'assets'),
    };
  }
}
```

**Deliverables**:
- [ ] Parser implementation
- [ ] Unit tests
- [ ] Example parsed outputs

### 2.3 Copilot Prompt Generator

**Convert Claude skill → Copilot chatmode prompt**:

```typescript
// tools/converter/src/generators/copilot-generator.ts

export class CopilotPromptGenerator {
  /**
   * Generate Copilot chatmode prompt from Claude skill
   */
  generate(claudeSkill: ClaudeSkill): CopilotSkill {
    return {
      metadata: this.generateMetadata(claudeSkill),
      prompt: this.generatePrompt(claudeSkill),
      examples: this.extractExamples(claudeSkill),
      templates: this.generateTemplates(claudeSkill),
    };
  }
  
  private generateMetadata(skill: ClaudeSkill): SkillMetadata {
    return {
      id: skill.name,
      name: this.humanizeName(skill.name),
      version: "1.0.0",
      category: this.inferCategory(skill),
      tags: this.extractTags(skill),
      author: {
        name: "Ported from Claude Skills",
        originalSource: this.findOriginalSource(skill),
      },
      license: "MIT",
      description: {
        short: skill.description,
        long: this.extractLongDescription(skill),
      },
      copilotConfig: this.generateCopilotConfig(skill),
      requirements: this.extractRequirements(skill),
      stats: this.calculateStats(skill),
    };
  }
  
  private generatePrompt(skill: ClaudeSkill): SkillPrompt {
    return {
      system: this.generateSystemPrompt(skill),
      user: this.generateUserPrompt(skill),
      context: this.extractContext(skill),
      workflow: this.extractWorkflow(skill),
      rules: this.extractRules(skill),
      examples: this.formatExamples(skill),
    };
  }
  
  private generateSystemPrompt(skill: ClaudeSkill): string {
    // Convert Claude instructions to Copilot system prompt
    return `
You are GitHub Copilot Chat with the "${skill.name}" skill active.

## Skill Purpose
${skill.description}

## Key Responsibilities
${this.extractResponsibilities(skill)}

## Workflow
${this.formatWorkflow(skill)}

## Rules
${this.formatRules(skill)}

## Integration
${this.formatIntegration(skill)}
    `.trim();
  }
  
  private generateCopilotConfig(skill: ClaudeSkill): any {
    return {
      triggers: this.analyzeTriggers(skill),
      priority: this.calculatePriority(skill),
      scope: this.inferScope(skill),
    };
  }
  
  // Analyze Claude skill description to infer triggers
  private analyzeTriggers(skill: ClaudeSkill): TriggerConfig {
    const keywords = this.extractKeywords(skill.description);
    const patterns = this.inferPatterns(skill.body);
    
    return {
      keywords: {
        strong: keywords.filter(k => k.strength === 'strong'),
        medium: keywords.filter(k => k.strength === 'medium'),
        weak: keywords.filter(k => k.strength === 'weak'),
      },
      patterns: patterns,
      contexts: this.inferContexts(skill),
    };
  }
}
```

**Deliverables**:
- [ ] Generator implementation
- [ ] Conversion rules documentation
- [ ] Quality tests

### 2.4 Skill Validator

**Validate converted skills**:

```typescript
// tools/converter/src/validators/skill-validator.ts

export class SkillValidator {
  private schema: JSONSchema;
  
  constructor() {
    this.schema = loadJsonSchema('skill-schema.json');
  }
  
  /**
   * Validate skill structure and content
   */
  async validate(skill: CopilotSkill): Promise<ValidationResult> {
    const results: ValidationIssue[] = [];
    
    // Schema validation
    results.push(...this.validateSchema(skill));
    
    // Content validation
    results.push(...this.validateContent(skill));
    
    // Metadata validation
    results.push(...this.validateMetadata(skill));
    
    // Prompt validation
    results.push(...this.validatePrompt(skill));
    
    return {
      valid: results.filter(r => r.severity === 'error').length === 0,
      issues: results,
    };
  }
  
  private validateSchema(skill: CopilotSkill): ValidationIssue[] {
    const validator = new Ajv();
    const valid = validator.validate(this.schema, skill);
    
    if (!valid) {
      return validator.errors.map(e => ({
        severity: 'error',
        message: e.message,
        path: e.instancePath,
      }));
    }
    
    return [];
  }
  
  private validateContent(skill: CopilotSkill): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    
    // Check prompt length
    if (skill.prompt.system.length > 10000) {
      issues.push({
        severity: 'warning',
        message: 'System prompt exceeds recommended length',
        path: '/prompt/system',
      });
    }
    
    // Check for placeholders
    if (skill.prompt.system.includes('TODO')) {
      issues.push({
        severity: 'error',
        message: 'Prompt contains TODO placeholder',
        path: '/prompt/system',
      });
    }
    
    // Check examples
    if (skill.examples && skill.examples.length === 0) {
      issues.push({
        severity: 'warning',
        message: 'No examples provided',
        path: '/examples',
      });
    }
    
    return issues;
  }
}
```

**Deliverables**:
- [ ] Validator implementation
- [ ] Validation rules
- [ ] Test suite

### 2.5 Conversion CLI Tool

**Create command-line tool for conversion**:

```typescript
// tools/converter/src/cli.ts

import { Command } from 'commander';

const program = new Command();

program
  .name('skill-converter')
  .description('Convert Claude skills to Copilot chatmode format')
  .version('1.0.0');

program
  .command('convert')
  .description('Convert a Claude skill')
  .argument('<input>', 'Path to Claude skill directory')
  .option('-o, --output <path>', 'Output directory')
  .option('--validate', 'Validate after conversion')
  .option('--dry-run', 'Show what would be converted without writing')
  .action(async (input, options) => {
    const parser = new ClaudeSkillParser();
    const generator = new CopilotPromptGenerator();
    const validator = new SkillValidator();
    
    // Parse Claude skill
    console.log(`Parsing Claude skill from ${input}...`);
    const claudeSkill = await parser.parse(input);
    
    // Generate Copilot skill
    console.log('Converting to Copilot format...');
    const copilotSkill = generator.generate(claudeSkill);
    
    // Validate if requested
    if (options.validate) {
      console.log('Validating...');
      const result = await validator.validate(copilotSkill);
      
      if (!result.valid) {
        console.error('Validation failed:');
        result.issues.forEach(issue => {
          console.error(`  ${issue.severity}: ${issue.message}`);
        });
        process.exit(1);
      }
      
      console.log('✓ Validation passed');
    }
    
    // Write output
    if (!options.dryRun) {
      const outputPath = options.output || './output';
      await writeSkill(outputPath, copilotSkill);
      console.log(`✓ Skill written to ${outputPath}`);
    }
  });

program
  .command('import')
  .description('Import skill from GitHub repository')
  .argument('<repo>', 'GitHub repository (owner/repo)')
  .argument('<skill>', 'Skill path in repository')
  .option('-o, --output <path>', 'Output directory')
  .action(async (repo, skill, options) => {
    // Clone repo, extract skill, convert
    console.log(`Importing ${skill} from ${repo}...`);
    
    const tempDir = await downloadSkill(repo, skill);
    // ... rest of conversion
  });

program
  .command('validate')
  .description('Validate a converted skill')
  .argument('<path>', 'Path to skill directory')
  .action(async (path) => {
    const validator = new SkillValidator();
    const skill = await loadSkill(path);
    const result = await validator.validate(skill);
    
    if (result.valid) {
      console.log('✓ Skill is valid');
    } else {
      console.error('✗ Validation failed');
      result.issues.forEach(issue => {
        console.error(`  ${issue.severity}: ${issue.message}`);
      });
      process.exit(1);
    }
  });

program.parse();
```

**Deliverables**:
- [ ] CLI tool implementation
- [ ] Usage documentation
- [ ] Integration tests

---

## Phase 3: Skill Porting (Weeks 3-6)

### 3.1 Automated Bulk Import

**Script to import all skills from obra/superpowers**:

```bash
#!/bin/bash
# scripts/import-claude-skills.sh

REPOS=(
  "obra/superpowers:skills"
  "anthropics/skills:example-skills"
  "BehiSecc/awesome-claude-skills:skills"
)

for repo_path in "${REPOS[@]}"; do
  IFS=':' read -r repo path <<< "$repo_path"
  
  echo "Importing from $repo/$path..."
  
  # Clone repository
  temp_dir=$(mktemp -d)
  git clone "https://github.com/$repo" "$temp_dir"
  
  # Find all SKILL.md files
  find "$temp_dir/$path" -name "SKILL.md" | while read skill_file; do
    skill_dir=$(dirname "$skill_file")
    skill_name=$(basename "$skill_dir")
    
    echo "  Converting $skill_name..."
    
    # Convert skill
    npm run convert -- "$skill_dir" \
      --output "./skills/imported/$skill_name" \
      --validate
  done
  
  # Cleanup
  rm -rf "$temp_dir"
done

echo "✓ Import complete"
```

**Deliverables**:
- [ ] Import script
- [ ] Automated conversion pipeline
- [ ] Error handling and logging

### 3.2 Manual Skill Curation

**For each imported skill**:

1. **Review conversion quality**
   - Check prompt coherence
   - Verify examples
   - Test trigger patterns

2. **Categorize appropriately**
   - Move to correct category folder
   - Update metadata
   - Add tags

3. **Enhance with Copilot-specific details**
   - Add VS Code integration notes
   - Include language-specific examples
   - Document workspace requirements

4. **Create comprehensive examples**
   - At least 3 usage examples per skill
   - Cover common scenarios
   - Show error handling

**Checklist per skill**:
- [ ] Conversion reviewed
- [ ] Category assigned
- [ ] Metadata complete
- [ ] Examples added (min 3)
- [ ] Templates created (if applicable)
- [ ] Documentation written
- [ ] Validated

### 3.3 Skill Categories

Organize into categories:

```
skills/
├── development-workflow/
│   ├── test-driven-development/
│   ├── systematic-debugging/
│   ├── brainstorming/
│   ├── writing-plans/
│   └── executing-plans/
│
├── git-workflow/
│   ├── using-git-worktrees/
│   ├── finishing-development-branch/
│   ├── git-pushing/
│   └── requesting-code-review/
│
├── testing/
│   ├── condition-based-waiting/
│   ├── testing-anti-patterns/
│   ├── test-fixing/
│   └── webapp-testing/
│
├── collaboration/
│   ├── receiving-code-review/
│   ├── dispatching-parallel-agents/
│   └── subagent-driven-development/
│
└── meta/
    ├── skill-creator/
    ├── writing-skills/
    └── sharing-skills/
```

**Deliverables**:
- [ ] All skills ported (30+ skills)
- [ ] Categorized properly
- [ ] Examples for each
- [ ] Documentation complete

---

## Phase 4: Search & Index (Week 4)

### 4.1 Search Index Builder

**Generate searchable index**:

```typescript
// tools/indexer/src/build-index.ts

interface SearchIndex {
  skills: SkillIndexEntry[];
  categories: CategoryIndex;
  tags: TagIndex;
  metadata: IndexMetadata;
}

interface SkillIndexEntry {
  id: string;
  name: string;
  category: string;
  tags: string[];
  description: string;
  searchText: string;         // Concatenated searchable text
  triggers: string[];          // Trigger keywords
  languages: string[];
  portability: number;
  complexity: string;
  path: string;                // Relative path to skill
}

export class SearchIndexBuilder {
  async buildIndex(): Promise<SearchIndex> {
    const skills = await this.scanSkills('./skills');
    
    return {
      skills: skills.map(s => this.createIndexEntry(s)),
      categories: this.buildCategoryIndex(skills),
      tags: this.buildTagIndex(skills),
      metadata: {
        version: '1.0.0',
        buildDate: new Date().toISOString(),
        totalSkills: skills.length,
      },
    };
  }
  
  private async scanSkills(dir: string): Promise<CopilotSkill[]> {
    const skills: CopilotSkill[] = [];
    
    // Recursively find all skill.json files
    const skillFiles = await glob(`${dir}/**/skill.json`);
    
    for (const file of skillFiles) {
      const skill = await this.loadSkill(file);
      skills.push(skill);
    }
    
    return skills;
  }
  
  private createIndexEntry(skill: CopilotSkill): SkillIndexEntry {
    return {
      id: skill.metadata.id,
      name: skill.metadata.name,
      category: skill.metadata.category,
      tags: skill.metadata.tags,
      description: skill.metadata.description.short,
      searchText: this.buildSearchText(skill),
      triggers: this.extractTriggers(skill),
      languages: skill.metadata.requirements.languages || [],
      portability: skill.metadata.stats.portability,
      complexity: skill.metadata.stats.complexity,
      path: this.getRelativePath(skill),
    };
  }
  
  private buildSearchText(skill: CopilotSkill): string {
    // Combine all searchable text
    return [
      skill.metadata.name,
      skill.metadata.description.short,
      skill.metadata.description.long,
      skill.metadata.tags.join(' '),
      skill.prompt.system,
      skill.prompt.user,
    ].join(' ').toLowerCase();
  }
  
  private buildCategoryIndex(skills: CopilotSkill[]): CategoryIndex {
    const categories: Record<string, CategoryInfo> = {};
    
    for (const skill of skills) {
      const cat = skill.metadata.category;
      
      if (!categories[cat]) {
        categories[cat] = {
          name: cat,
          displayName: this.humanizeCategory(cat),
          skillCount: 0,
          skills: [],
        };
      }
      
      categories[cat].skillCount++;
      categories[cat].skills.push(skill.metadata.id);
    }
    
    return categories;
  }
  
  private buildTagIndex(skills: CopilotSkill[]): TagIndex {
    const tags: Record<string, string[]> = {};
    
    for (const skill of skills) {
      for (const tag of skill.metadata.tags) {
        if (!tags[tag]) {
          tags[tag] = [];
        }
        tags[tag].push(skill.metadata.id);
      }
    }
    
    return tags;
  }
}

// CLI command
async function main() {
  const builder = new SearchIndexBuilder();
  const index = await builder.buildIndex();
  
  // Write to website data directory
  await fs.writeFile(
    './website/src/data/skills.json',
    JSON.stringify(index, null, 2)
  );
  
  console.log(`✓ Index built: ${index.skills.length} skills`);
}
```

**Deliverables**:
- [ ] Index builder implementation
- [ ] Generated skills.json
- [ ] Category index
- [ ] Tag index

### 4.2 Search Implementation

**Client-side search using Fuse.js**:

```javascript
// website/src/scripts/search.js

import Fuse from 'fuse.js';

class SkillSearch {
  constructor(skills) {
    this.fuse = new Fuse(skills, {
      keys: [
        { name: 'name', weight: 2 },
        { name: 'description', weight: 1.5 },
        { name: 'tags', weight: 1 },
        { name: 'searchText', weight: 0.5 },
      ],
      threshold: 0.3,
      includeScore: true,
    });
  }
  
  search(query) {
    if (!query.trim()) {
      return null;
    }
    
    return this.fuse.search(query);
  }
  
  filter(filters) {
    // Filter by category, tags, language, etc.
    return this.skills.filter(skill => {
      if (filters.category && skill.category !== filters.category) {
        return false;
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const hasTag = filters.tags.some(tag => 
          skill.tags.includes(tag)
        );
        if (!hasTag) return false;
      }
      
      if (filters.language) {
        if (!skill.languages.includes(filters.language)) {
          return false;
        }
      }
      
      if (filters.portability) {
        if (skill.portability < filters.portability) {
          return false;
        }
      }
      
      return true;
    });
  }
}

// Initialize search
let skillSearch;

async function initSearch() {
  const response = await fetch('/data/skills.json');
  const data = await response.json();
  
  skillSearch = new SkillSearch(data.skills);
  
  // Setup search input handler
  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', handleSearch);
}

function handleSearch(event) {
  const query = event.target.value;
  const results = skillSearch.search(query);
  
  displayResults(results);
}
```

**Deliverables**:
- [ ] Search implementation
- [ ] Filter system
- [ ] Results display

---

## Phase 5: Website Frontend (Weeks 5-6)

### 5.1 HTML Structure

```html
<!-- website/src/index.html -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Copilot Skills Library</title>
  <link rel="stylesheet" href="/styles/main.css">
</head>
<body>
  <header class="header">
    <div class="container">
      <h1 class="logo">
        <span class="icon">🤖</span>
        Copilot Skills Library
      </h1>
      <nav class="nav">
        <a href="#browse">Browse</a>
        <a href="#categories">Categories</a>
        <a href="#about">About</a>
        <a href="https://gitlab.com/username/copilot-skills-library" target="_blank">
          GitLab
        </a>
      </nav>
    </div>
  </header>

  <main class="main">
    <!-- Hero Section -->
    <section class="hero">
      <div class="container">
        <h2>Professional Skills for GitHub Copilot Chatmode</h2>
        <p class="subtitle">
          30+ battle-tested development workflow skills, ported from Claude
          and optimized for Copilot Chat.
        </p>
        
        <!-- Search Bar -->
        <div class="search-container">
          <input 
            type="search" 
            id="search-input" 
            placeholder="Search skills..."
            class="search-input"
          />
          <button class="search-button">
            <span class="icon">🔍</span>
          </button>
        </div>
      </div>
    </section>

    <!-- Tab Navigation -->
    <section class="tabs-section">
      <div class="container">
        <div class="tabs" role="tablist">
          <button 
            class="tab active" 
            role="tab" 
            data-tab="all"
            aria-selected="true"
          >
            All Skills
          </button>
          <button class="tab" role="tab" data-tab="workflow">
            Development Workflow
          </button>
          <button class="tab" role="tab" data-tab="git">
            Git Workflow
          </button>
          <button class="tab" role="tab" data-tab="testing">
            Testing
          </button>
          <button class="tab" role="tab" data-tab="collaboration">
            Collaboration
          </button>
        </div>
        
        <!-- Filter Panel -->
        <div class="filters">
          <details class="filter-group">
            <summary>Language</summary>
            <label><input type="checkbox" value="typescript"> TypeScript</label>
            <label><input type="checkbox" value="python"> Python</label>
            <label><input type="checkbox" value="java"> Java</label>
          </details>
          
          <details class="filter-group">
            <summary>Portability</summary>
            <input type="range" min="0" max="100" value="0" id="portability-filter">
            <output id="portability-value">0%+</output>
          </details>
          
          <details class="filter-group">
            <summary>Complexity</summary>
            <label><input type="checkbox" value="low"> Low</label>
            <label><input type="checkbox" value="medium"> Medium</label>
            <label><input type="checkbox" value="high"> High</label>
          </details>
        </div>
      </div>
    </section>

    <!-- Skills Grid -->
    <section class="skills-section">
      <div class="container">
        <div id="skills-grid" class="skills-grid">
          <!-- Dynamically populated skill cards -->
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container">
      <p>
        Ported from <a href="https://github.com/obra/superpowers">obra/superpowers</a>
        and <a href="https://github.com/anthropics/skills">anthropics/skills</a>
      </p>
      <p>Licensed under MIT • Built with ❤️ for the developer community</p>
    </div>
  </footer>

  <script type="module" src="/scripts/app.js"></script>
</body>
</html>
```

### 5.2 Skill Card Component

```html
<!-- website/templates/skill-card.html -->
<template id="skill-card-template">
  <article class="skill-card">
    <div class="skill-header">
      <h3 class="skill-name">
        <a href="#" class="skill-link"></a>
      </h3>
      <span class="skill-category badge"></span>
    </div>
    
    <p class="skill-description"></p>
    
    <div class="skill-meta">
      <span class="portability">
        <span class="icon">📊</span>
        <span class="value"></span>% portable
      </span>
      <span class="complexity">
        <span class="icon">⚙️</span>
        <span class="value"></span>
      </span>
    </div>
    
    <div class="skill-tags"></div>
    
    <div class="skill-actions">
      <button class="btn-primary">View Details</button>
      <button class="btn-secondary">Copy Prompt</button>
    </div>
  </article>
</template>
```

```javascript
// website/src/components/skill-card.js

export class SkillCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  
  set skill(data) {
    this._skill = data;
    this.render();
  }
  
  render() {
    const template = document.getElementById('skill-card-template');
    const clone = template.content.cloneNode(true);
    
    // Populate data
    clone.querySelector('.skill-link').textContent = this._skill.name;
    clone.querySelector('.skill-link').href = `#skill/${this._skill.id}`;
    clone.querySelector('.skill-category').textContent = this._skill.category;
    clone.querySelector('.skill-description').textContent = this._skill.description;
    clone.querySelector('.portability .value').textContent = this._skill.portability;
    clone.querySelector('.complexity .value').textContent = this._skill.complexity;
    
    // Add tags
    const tagsContainer = clone.querySelector('.skill-tags');
    this._skill.tags.forEach(tag => {
      const tagEl = document.createElement('span');
      tagEl.className = 'tag';
      tagEl.textContent = tag;
      tagsContainer.appendChild(tagEl);
    });
    
    // Add event listeners
    clone.querySelector('.btn-primary').addEventListener('click', () => {
      this.showDetails();
    });
    
    clone.querySelector('.btn-secondary').addEventListener('click', () => {
      this.copyPrompt();
    });
    
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(clone);
  }
  
  showDetails() {
    window.location.hash = `#skill/${this._skill.id}`;
  }
  
  async copyPrompt() {
    const response = await fetch(`/skills/${this._skill.path}/prompt.md`);
    const prompt = await response.text();
    
    await navigator.clipboard.writeText(prompt);
    
    // Show toast notification
    showToast('Prompt copied to clipboard!');
  }
}

customElements.define('skill-card', SkillCard);
```

### 5.3 Tab Navigation

```javascript
// website/src/scripts/navigation.js

export class TabNavigation {
  constructor() {
    this.tabs = document.querySelectorAll('[role="tab"]');
    this.currentTab = 'all';
    
    this.setupTabs();
  }
  
  setupTabs() {
    this.tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        this.switchTab(e.target.dataset.tab);
      });
    });
    
    // Handle URL hash
    window.addEventListener('hashchange', () => {
      this.handleHashChange();
    });
  }
  
  switchTab(tabId) {
    // Update active state
    this.tabs.forEach(tab => {
      const isActive = tab.dataset.tab === tabId;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive);
    });
    
    this.currentTab = tabId;
    
    // Filter skills
    this.filterSkills();
    
    // Update URL
    window.history.pushState(null, '', `#${tabId}`);
  }
  
  filterSkills() {
    const skills = window.skillsData.skills;
    
    let filtered = skills;
    
    if (this.currentTab !== 'all') {
      filtered = skills.filter(skill => 
        skill.category === this.currentTab
      );
    }
    
    // Apply additional filters
    filtered = this.applyFilters(filtered);
    
    // Render
    renderSkills(filtered);
  }
  
  applyFilters(skills) {
    // Language filters
    const languages = this.getSelectedLanguages();
    if (languages.length > 0) {
      skills = skills.filter(skill => 
        languages.some(lang => skill.languages.includes(lang))
      );
    }
    
    // Portability filter
    const minPortability = this.getPortabilityThreshold();
    skills = skills.filter(skill => 
      skill.portability >= minPortability
    );
    
    // Complexity filter
    const complexities = this.getSelectedComplexities();
    if (complexities.length > 0) {
      skills = skills.filter(skill =>
        complexities.includes(skill.complexity)
      );
    }
    
    return skills;
  }
}
```

### 5.4 CSS Styling

```css
/* website/src/styles/main.css */

:root {
  --primary: #0969da;
  --secondary: #6e7781;
  --success: #1a7f37;
  --background: #ffffff;
  --surface: #f6f8fa;
  --border: #d0d7de;
  --text: #24292f;
  --text-muted: #57606a;
  
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.6;
  color: var(--text);
  background: var(--background);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--spacing-lg);
}

/* Header */
.header {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: var(--spacing-lg) 0;
}

.logo {
  font-size: 1.5rem;
  font-weight: 600;
}

.nav {
  display: flex;
  gap: var(--spacing-lg);
  margin-top: var(--spacing-md);
}

.nav a {
  color: var(--text);
  text-decoration: none;
  font-weight: 500;
}

.nav a:hover {
  color: var(--primary);
}

/* Hero */
.hero {
  text-align: center;
  padding: var(--spacing-xl) 0;
}

.hero h2 {
  font-size: 2.5rem;
  margin-bottom: var(--spacing-md);
}

.subtitle {
  font-size: 1.25rem;
  color: var(--text-muted);
  margin-bottom: var(--spacing-xl);
}

/* Search */
.search-container {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  gap: var(--spacing-sm);
}

.search-input {
  flex: 1;
  padding: var(--spacing-md);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 1rem;
}

.search-button {
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
}

/* Tabs */
.tabs {
  display: flex;
  gap: var(--spacing-sm);
  margin: var(--spacing-xl) 0;
  border-bottom: 1px solid var(--border);
}

.tab {
  padding: var(--spacing-md) var(--spacing-lg);
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  font-size: 1rem;
  color: var(--text-muted);
  transition: all 0.2s;
}

.tab:hover {
  color: var(--text);
}

.tab.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
  font-weight: 500;
}

/* Filters */
.filters {
  display: flex;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
  flex-wrap: wrap;
}

.filter-group {
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
}

.filter-group summary {
  cursor: pointer;
  font-weight: 500;
  margin-bottom: var(--spacing-sm);
}

/* Skills Grid */
.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
}

/* Skill Card */
.skill-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  transition: transform 0.2s, box-shadow 0.2s;
}

.skill-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.skill-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-md);
}

.skill-name {
  font-size: 1.25rem;
}

.skill-link {
  color: var(--primary);
  text-decoration: none;
}

.badge {
  font-size: 0.75rem;
  padding: var(--spacing-xs) var(--spacing-sm);
  background: var(--primary);
  color: white;
  border-radius: var(--radius-sm);
  text-transform: uppercase;
}

.skill-description {
  color: var(--text-muted);
  margin-bottom: var(--spacing-md);
}

.skill-meta {
  display: flex;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
  font-size: 0.875rem;
  color: var(--text-muted);
}

.skill-tags {
  display: flex;
  gap: var(--spacing-xs);
  flex-wrap: wrap;
  margin-bottom: var(--spacing-md);
}

.tag {
  font-size: 0.75rem;
  padding: var(--spacing-xs) var(--spacing-sm);
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.skill-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.btn-primary,
.btn-secondary {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.btn-primary {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}

.btn-secondary {
  background: white;
  color: var(--text);
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-secondary:hover {
  background: var(--surface);
}

/* Footer */
.footer {
  background: var(--surface);
  border-top: 1px solid var(--border);
  padding: var(--spacing-xl) 0;
  text-align: center;
  color: var(--text-muted);
}

.footer a {
  color: var(--primary);
  text-decoration: none;
}

/* Responsive */
@media (max-width: 768px) {
  .hero h2 {
    font-size: 2rem;
  }
  
  .skills-grid {
    grid-template-columns: 1fr;
  }
  
  .tabs {
    overflow-x: auto;
    flex-wrap: nowrap;
  }
}
```

**Deliverables**:
- [ ] Complete HTML structure
- [ ] Component implementations
- [ ] CSS styling
- [ ] Responsive design
- [ ] Interactive features

---

## Phase 6: CI/CD Pipeline (Week 6)

### 6.1 GitLab CI Configuration

```yaml
# .gitlab-ci.yml

variables:
  NODE_VERSION: "20"

stages:
  - validate
  - build
  - test
  - deploy

# Install dependencies
.node-template: &node-template
  image: node:${NODE_VERSION}
  cache:
    key: ${CI_COMMIT_REF_SLUG}
    paths:
      - node_modules/
      - .npm/
  before_script:
    - npm ci --cache .npm --prefer-offline

# Validate all skills
validate:skills:
  <<: *node-template
  stage: validate
  script:
    - npm run validate:all
  artifacts:
    reports:
      junit: validation-report.xml
    paths:
      - validation-report.json
  rules:
    - changes:
        - skills/**/*

# Lint code
lint:
  <<: *node-template
  stage: validate
  script:
    - npm run lint
  rules:
    - changes:
        - tools/**/*
        - website/**/*

# Build search index
build:index:
  <<: *node-template
  stage: build
  script:
    - npm run build:index
  artifacts:
    paths:
      - website/src/data/skills.json
      - website/src/data/categories.json
  rules:
    - changes:
        - skills/**/*

# Build website
build:website:
  <<: *node-template
  stage: build
  script:
    - npm run build:website
  artifacts:
    paths:
      - website/public/
  dependencies:
    - build:index

# Run tests
test:unit:
  <<: *node-template
  stage: test
  script:
    - npm run test:unit
  coverage: '/All files[^|]*\|[^|]*\s+([\d\.]+)/'
  artifacts:
    reports:
      junit: junit.xml
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml

test:integration:
  <<: *node-template
  stage: test
  script:
    - npm run test:integration

test:e2e:
  image: mcr.microsoft.com/playwright:v1.40.0-focal
  stage: test
  script:
    - npm run test:e2e
  artifacts:
    when: always
    paths:
      - test-results/
      - playwright-report/

# Deploy to GitLab Pages
pages:
  stage: deploy
  script:
    - cp -r website/public/* public/
  artifacts:
    paths:
      - public
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  dependencies:
    - build:website

# Deploy preview for MRs
preview:
  <<: *node-template
  stage: deploy
  script:
    - npm run build:website
    - echo "Preview available at https://${CI_PROJECT_ROOT_NAMESPACE}.gitlab.io/-/${CI_PROJECT_NAME}/-/jobs/${CI_JOB_ID}/artifacts/website/public/index.html"
  artifacts:
    paths:
      - website/public/
    expire_in: 7 days
  environment:
    name: preview/$CI_COMMIT_REF_SLUG
    url: https://${CI_PROJECT_ROOT_NAMESPACE}.gitlab.io/-/${CI_PROJECT_NAME}/-/jobs/${CI_JOB_ID}/artifacts/website/public/index.html
    on_stop: cleanup:preview
  rules:
    - if: $CI_MERGE_REQUEST_ID

cleanup:preview:
  stage: deploy
  script:
    - echo "Cleaning up preview"
  environment:
    name: preview/$CI_COMMIT_REF_SLUG
    action: stop
  rules:
    - if: $CI_MERGE_REQUEST_ID
      when: manual
```

### 6.2 Package.json Scripts

```json
{
  "name": "copilot-skills-library",
  "version": "1.0.0",
  "scripts": {
    "validate:all": "node tools/validator/validate-all.js",
    "validate:skill": "node tools/validator/validate-skill.js",
    "convert": "node tools/converter/cli.js convert",
    "import": "node tools/converter/cli.js import",
    "build:index": "node tools/indexer/build-index.js",
    "build:website": "node tools/website/build.js",
    "build": "npm run build:index && npm run build:website",
    "dev": "npm run build:index && npm run serve",
    "serve": "http-server website/public -p 8080",
    "test:unit": "vitest run",
    "test:integration": "vitest run --config vitest.integration.config.ts",
    "test:e2e": "playwright test",
    "test": "npm run test:unit && npm run test:integration",
    "lint": "eslint . && prettier --check .",
    "format": "prettier --write .",
    "stats": "node tools/stats/generate-stats.js"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "ajv": "^8.12.0",
    "commander": "^11.0.0",
    "eslint": "^8.50.0",
    "fuse.js": "^7.0.0",
    "glob": "^10.3.0",
    "gray-matter": "^4.0.3",
    "http-server": "^14.1.1",
    "js-yaml": "^4.1.0",
    "marked": "^9.0.0",
    "playwright": "^1.40.0",
    "prettier": "^3.0.0",
    "typescript": "^5.2.0",
    "vitest": "^1.0.0"
  }
}
```

**Deliverables**:
- [ ] CI/CD pipeline configured
- [ ] All stages working
- [ ] Automated deployment
- [ ] Preview environments for MRs

---

## Phase 7: Documentation & Polish (Week 7)

### 7.1 Comprehensive Documentation

**Create docs**:

1. **README.md** - Project overview
2. **CONTRIBUTING.md** - How to contribute
3. **docs/getting-started.md** - Quick start
4. **docs/skill-format.md** - Skill format spec
5. **docs/conversion-guide.md** - Claude → Copilot guide
6. **docs/deployment.md** - Deployment guide
7. **docs/api.md** - JSON structure docs

### 7.2 Usage Examples

Create example usage for top skills:

```markdown
# Example: Using the TDD Skill

## In Copilot Chat

You: "I need to implement user authentication"

Copilot (with TDD skill): 
"Let's follow TDD. First, I'll write a failing test for authentication..."

[Shows test code]

"Now let me run this test to confirm it fails..."

[Runs test, shows failure]

"Perfect! That's the RED phase. Now I'll implement the minimal code..."
```

### 7.3 Video Walkthrough

Create screen recordings:
- [ ] Repository tour
- [ ] Using skills in Copilot
- [ ] Adding a new skill
- [ ] Website features demo

**Deliverables**:
- [ ] All documentation complete
- [ ] Examples for each skill
- [ ] Video walkthroughs
- [ ] Screenshots

---

## Phase 8: Testing & Launch (Week 8)

### 8.1 Quality Assurance

**Test checklist**:
- [ ] All skills validate correctly
- [ ] Search works accurately
- [ ] Filters function properly
- [ ] Tab navigation smooth
- [ ] Mobile responsive
- [ ] Cross-browser compatible
- [ ] Performance optimized
- [ ] Accessibility compliant (WCAG AA)

### 8.2 Performance Optimization

**Optimize**:
- [ ] Minify CSS/JS
- [ ] Optimize images
- [ ] Enable compression
- [ ] Add service worker for offline
- [ ] Lazy load skill details
- [ ] Cache search index

### 8.3 Launch Preparation

**Pre-launch**:
- [ ] Final testing
- [ ] Documentation review
- [ ] Social media graphics
- [ ] Launch announcement draft
- [ ] Community outreach plan

**Launch**:
- [ ] Deploy to GitLab Pages
- [ ] Announce on Twitter/LinkedIn
- [ ] Post to Reddit (r/github, r/programming)
- [ ] Share in Discord communities
- [ ] Submit to awesome lists

**Post-launch**:
- [ ] Monitor analytics
- [ ] Respond to issues
- [ ] Gather feedback
- [ ] Plan improvements

---

## Timeline Summary

| Week | Phase | Key Deliverables |
|------|-------|------------------|
| 1 | Repository Setup | GitLab project, structure, docs |
| 2-3 | Conversion Tooling | Parser, generator, validator, CLI |
| 3-6 | Skill Porting | 30+ skills converted and curated |
| 4 | Search & Index | Search index, filter system |
| 5-6 | Website Frontend | HTML, CSS, JS, components |
| 6 | CI/CD Pipeline | Automated build and deploy |
| 7 | Documentation | Complete docs, examples, videos |
| 8 | Testing & Launch | QA, optimization, launch |

---

## Success Metrics

Track these KPIs:

### Repository Metrics
- Stars on GitLab
- Forks
- Merge requests
- Contributors

### Website Metrics
- Page views
- Unique visitors
- Average session duration
- Skills viewed
- Prompts copied

### Community Metrics
- GitHub/Reddit discussions
- Issues opened
- Pull requests submitted
- Social media mentions

---

## Budget Estimate

### Time Investment
- Developer time: 320-480 hours (8-12 weeks × 40 hours)
- Design time: 40 hours
- Testing time: 80 hours
- **Total**: 440-600 hours

### Infrastructure Costs
- GitLab Pages: Free
- Domain (optional): $12/year
- Development tools: Free (open source)
- **Total**: $0-12/year

---

## Risk Management

### Risks & Mitigation

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Claude skills change frequently | High | Medium | Version skills, track upstream |
| Conversion quality issues | High | Medium | Manual review, validation |
| Low adoption | Medium | Medium | Marketing, documentation |
| Performance issues | Medium | Low | Optimization, CDN |
| Security vulnerabilities | High | Low | Automated scanning, reviews |

---

## Future Enhancements

### Phase 2 Features (Post-Launch)

1. **Skill Editor**
   - Web-based skill creator
   - Live preview
   - Validation as you type

2. **Community Contributions**
   - Submit skills via web form
   - Voting system
   - Skill ratings

3. **API**
   - RESTful API for skill retrieval
   - VS Code extension integration
   - Copilot extension

4. **Analytics Dashboard**
   - Usage statistics
   - Popular skills
   - Trending categories

5. **Skill Collections**
   - Curated skill packs
   - Project-specific sets
   - Language-specific collections

---

## Conclusion

This plan provides a comprehensive roadmap to:
1. Convert 30+ Claude skills to Copilot format
2. Build automated conversion tooling
3. Create an interactive, searchable website
4. Deploy via GitLab Pages with CI/CD
5. Enable community contributions

The project is structured for incremental delivery, with each phase building on the previous. The modular architecture allows for future enhancements while maintaining quality and usability.

**Next Steps**:
1. Review and approve this plan
2. Set up GitLab repository
3. Begin Phase 1: Repository Setup
4. Start building conversion tooling

---

**Plan Version**: 1.0
**Date**: November 5, 2025
**Author**: Development Team
**Status**: Ready for Implementation
