# Claude Skills to GitHub Copilot Chatmode - Conversion & Deployment Plan

**Focus**: Download repositories → Convert to `.chatmode.md` format → Deploy with one-click install

---

## Part 1: Source Repositories

### Primary Repositories (Must Download)

| Repository                                   | URL                                                         | Stars | Skills     | License    | Priority |
| -------------------------------------------- | ----------------------------------------------------------- | ----- | ---------- | ---------- | -------- |
| **obra/superpowers**                         | https://github.com/obra/superpowers                         | ~500  | 20+        | MIT        | P0       |
| **anthropics/skills**                        | https://github.com/anthropics/skills                        | ~1000 | 12         | Apache 2.0 | P0       |
| **BehiSecc/awesome-claude-skills**           | https://github.com/BehiSecc/awesome-claude-skills           | ~100  | Directory  | Various    | P1       |
| **travisvn/awesome-claude-skills**           | https://github.com/travisvn/awesome-claude-skills           | ~300  | Directory  | -          | P1       |
| **alirezarezvani/claude-skills**             | https://github.com/alirezarezvani/claude-skills             | ~50   | 42         | MIT        | P1       |
| **alirezarezvani/claude-code-skill-factory** | https://github.com/alirezarezvani/claude-code-skill-factory | ~50   | Generators | MIT        | P2       |
| **mrgoonie/claudekit-skills**                | https://github.com/mrgoonie/claudekit-skills                | ~30   | 10+        | MIT        | P2       |
| **simonw/claude-skills**                     | https://github.com/simonw/claude-skills                     | ~200  | Archive    | -          | P2       |

### Skills to Extract Per Repository

**From obra/superpowers** (`skills/` directory):

```
skills/testing/
├── test-driven-development/
├── condition-based-waiting/
└── testing-anti-patterns/

skills/debugging/
├── systematic-debugging/
├── root-cause-tracing/
├── verification-before-completion/
└── defense-in-depth/

skills/collaboration/
├── brainstorming/
├── writing-plans/
├── executing-plans/
├── dispatching-parallel-agents/
├── requesting-code-review/
├── receiving-code-review/
├── using-git-worktrees/
├── finishing-a-development-branch/
└── subagent-driven-development/

skills/meta/
├── writing-skills/
├── sharing-skills/
└── testing-skills-with-subagents/
```

**From anthropics/skills**:

```
example-skills/
├── algorithmic-art/
├── canvas-design/
├── webapp-testing/
├── mcp-server/
├── skill-creator/
└── template-skill/
```

---

## Part 2: GitHub Copilot Chatmode Format Specification

### `.chatmode.md` Structure

```markdown
---
description: Brief task-oriented description (max 100 chars)
tools: [array of tool names]
model: optional-model-name
---

# Chatmode Name

You are [role/persona description].

## Your Responsibilities

[What this mode does]

## Guidelines

[How to operate]

## Workflow

[Step-by-step process]

## Examples

[Usage examples]
```

### Frontmatter Fields

**description** (required):

- Max 100 characters
- Task-oriented (what it does)
- Should start with a verb
- Examples:
  - ✅ "Enforce RED-GREEN-REFACTOR TDD cycle for feature implementation"
  - ✅ "Systematically debug issues using 4-phase root cause analysis"
  - ❌ "A skill for test-driven development" (too vague)

**tools** (optional array):

```yaml
tools:
  - codebase # Read workspace files
  - search # Web search
  - editFiles # Modify files (requires confirmation)
  - terminal # Run commands
  - fetch # External resources
```

**model** (optional):

```yaml
model: gpt-4o          # Default, best balance
model: gpt-4o-mini     # Faster, cheaper
model: o1-preview      # Advanced reasoning
model: o1-mini         # Reasoning, faster
```

### File Naming Convention

```
[purpose].chatmode.md

Examples:
- test-driven-development.chatmode.md
- systematic-debugging.chatmode.md
- code-review.chatmode.md
- feature-planning.chatmode.md
```

### Installation Location

```
.github/
└── chatmodes/
    ├── test-driven-development.chatmode.md
    ├── systematic-debugging.chatmode.md
    ├── code-review.chatmode.md
    └── feature-planning.chatmode.md
```

---

## Part 3: Conversion System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Complete Pipeline                             │
└─────────────────────────────────────────────────────────────────┘

Step 1: DOWNLOAD REPOSITORIES
├── Clone GitHub repos (shallow)
├── Extract skill directories
├── Organize by source
└── Store in /downloaded-skills/

Step 2: PARSE CLAUDE SKILLS
├── Find all SKILL.md files
├── Extract YAML frontmatter
├── Parse markdown sections
├── Identify resources (scripts/references/assets)
└── Store parsed data

Step 3: CONVERT TO CHATMODE
├── Generate chatmode frontmatter
│   ├── Transform description (max 100 chars)
│   ├── Infer required tools
│   └── Select appropriate model
├── Rewrite body as role-based persona
│   ├── Transform to "You are..." format
│   ├── Extract capabilities
│   ├── Convert guidelines
│   └── Reformat workflow
└── Generate .chatmode.md file

Step 4: VALIDATE OUTPUT
├── YAML syntax validation
├── Description length check
├── Tool reference validation
├── Markdown structure check
└── Generate validation report

Step 5: PACKAGE FOR DISTRIBUTION
├── Organize by category
├── Generate README for each
├── Create installation scripts
└── Build one-click installer
```

---

## Part 4: Implementation Code

### Download Script

```typescript
// tools/download-repos.ts

import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';
import glob from 'glob';

const execAsync = promisify(exec);

interface Repository {
  owner: string;
  repo: string;
  branch: string;
  skillPaths: string[];
  priority: 'P0' | 'P1' | 'P2';
}

const REPOSITORIES: Repository[] = [
  {
    owner: 'obra',
    repo: 'superpowers',
    branch: 'main',
    skillPaths: ['skills/testing', 'skills/debugging', 'skills/collaboration', 'skills/meta'],
    priority: 'P0',
  },
  {
    owner: 'anthropics',
    repo: 'skills',
    branch: 'main',
    skillPaths: ['example-skills'],
    priority: 'P0',
  },
  {
    owner: 'BehiSecc',
    repo: 'awesome-claude-skills',
    branch: 'main',
    skillPaths: ['skills'],
    priority: 'P1',
  },
  {
    owner: 'alirezarezvani',
    repo: 'claude-skills',
    branch: 'main',
    skillPaths: ['skills'],
    priority: 'P1',
  },
];

export class RepositoryDownloader {
  private tempDir = './.temp/repos';
  private outputDir = './downloaded-skills';

  async downloadAll(priorityFilter?: string): Promise<number> {
    const repos = priorityFilter
      ? REPOSITORIES.filter((r) => r.priority === priorityFilter)
      : REPOSITORIES;

    let totalSkills = 0;

    for (const repo of repos) {
      const count = await this.downloadRepository(repo);
      totalSkills += count;
    }

    console.log(`\n✅ Total skills downloaded: ${totalSkills}`);
    return totalSkills;
  }

  private async downloadRepository(repo: Repository): Promise<number> {
    console.log(`\n📥 Downloading ${repo.owner}/${repo.repo}...`);

    const repoPath = path.join(this.tempDir, repo.owner, repo.repo);

    // Create temp directory
    await fs.mkdir(repoPath, { recursive: true });

    // Clone repository (shallow clone for speed)
    try {
      await execAsync(
        `git clone --depth 1 --branch ${repo.branch} \
         https://github.com/${repo.owner}/${repo.repo} \
         ${repoPath}`,
        { cwd: this.tempDir },
      );
    } catch (error) {
      console.error(`❌ Failed to clone ${repo.owner}/${repo.repo}`);
      return 0;
    }

    // Extract skills from specified paths
    let skillCount = 0;
    for (const skillPath of repo.skillPaths) {
      const count = await this.extractSkills(repoPath, skillPath, repo);
      skillCount += count;
    }

    console.log(`✅ Extracted ${skillCount} skills from ${repo.owner}/${repo.repo}`);
    return skillCount;
  }

  private async extractSkills(
    repoPath: string,
    skillPath: string,
    repo: Repository,
  ): Promise<number> {
    const fullPath = path.join(repoPath, skillPath);

    // Find all SKILL.md files
    const skillFiles = await new Promise<string[]>((resolve, reject) => {
      glob(`${fullPath}/**/SKILL.md`, (err, files) => {
        if (err) reject(err);
        else resolve(files);
      });
    });

    for (const skillFile of skillFiles) {
      const skillDir = path.dirname(skillFile);
      const skillName = path.basename(skillDir);

      // Copy entire skill directory
      const outputPath = path.join(this.outputDir, repo.owner, repo.repo, skillName);

      await fs.mkdir(outputPath, { recursive: true });
      await fs.cp(skillDir, outputPath, { recursive: true });

      console.log(`  📁 ${skillName}`);
    }

    return skillFiles.length;
  }

  async cleanup(): Promise<void> {
    await fs.rm(this.tempDir, { recursive: true, force: true });
    console.log('🧹 Cleaned up temporary files');
  }
}

// CLI
async function main() {
  const downloader = new RepositoryDownloader();

  try {
    // Download P0 first
    console.log('🚀 Starting download process...\n');
    await downloader.downloadAll('P0');

    // Then P1
    await downloader.downloadAll('P1');

    // Cleanup
    await downloader.cleanup();

    console.log('\n✨ Download complete!');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
```

### Chatmode Converter

```typescript
// tools/chatmode-converter.ts

import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { marked } from 'marked';

interface ClaudeSkill {
  name: string;
  description: string;
  body: string;
  resources: {
    scripts: string[];
    references: string[];
    assets: string[];
  };
}

interface ChatmodeFile {
  frontmatter: {
    description: string;
    tools?: string[];
    model?: string;
  };
  body: string;
  filename: string;
}

export class ChatmodeConverter {
  /**
   * Convert Claude SKILL.md to GitHub Copilot .chatmode.md
   */
  async convertSkill(skillPath: string): Promise<ChatmodeFile> {
    const claudeSkill = await this.parseClaudeSkill(skillPath);
    return this.convert(claudeSkill);
  }

  private async parseClaudeSkill(skillPath: string): Promise<ClaudeSkill> {
    const skillMdPath = path.join(skillPath, 'SKILL.md');
    const content = await fs.readFile(skillMdPath, 'utf-8');

    const { data, content: body } = matter(content);

    // Find resources
    const resources = {
      scripts: await this.findFiles(skillPath, 'scripts'),
      references: await this.findFiles(skillPath, 'references'),
      assets: await this.findFiles(skillPath, 'assets'),
    };

    return {
      name: data.name || path.basename(skillPath),
      description: data.description || '',
      body,
      resources,
    };
  }

  private async findFiles(basePath: string, subdir: string): Promise<string[]> {
    try {
      const dirPath = path.join(basePath, subdir);
      const files = await fs.readdir(dirPath);
      return files.map(f => `${subdir}/${f}`);
    } catch {
      return [];
    }
  }

  convert(claudeSkill: ClaudeSkill): ChatmodeFile {
    return {
      frontmatter: this.generateFrontmatter(claudeSkill),
      body: this.generateBody(claudeSkill),
      filename: `${this.slugify(claudeSkill.name)}.chatmode.md`,
    };
  }

  private generateFrontmatter(skill: ClaudeSkill): any {
    return {
      description: this.createDescription(skill),
      tools: this.inferTools(skill),
    };
  }

  private createDescription(skill: ClaudeSkill): string {
    let desc = skill.description;

    // Ensure it's task-oriented (starts with verb)
    if (!this.startsWithVerb(desc)) {
      desc = this.makeTaskOriented(desc, skill.name);
    }

    // Truncate to 100 chars if needed
    if (desc.length > 97) {
      desc = desc.substring(0, 97) + '...';
    }

    return desc;
  }

  private startsWithVerb(text: string): boolean {
    const verbs = [
      'enforce', 'implement', 'create', 'generate', 'analyze', 'debug',
      'review', 'plan', 'design', 'test', 'build', 'refactor', 'optimize',
      'validate', 'verify', 'ensure', 'guide', 'assist', 'help', 'provide'
    ];
    const firstWord = text.toLowerCase().split(' ')[0];
    return verbs.includes(firstWord);
  }

  private makeTaskOriented(desc: string, name: string): string {
    // Common patterns
    const patterns: Record<string, string> = {
      'test-driven-development': 'Enforce RED-GREEN-REFACTOR TDD cycle',
      'systematic-debugging': 'Systematically debug issues using structured approach',
      'code-review': 'Conduct thorough code reviews with quality focus',
      'brainstorming': 'Guide interactive problem exploration and design',
      'writing-plans': 'Create detailed implementation plans',
    };

    return patterns[name] || `Assist with ${name.replace(/-/g, ' ')}`;
  }

  private inferTools(skill: ClaudeSkill): string[] {
    const tools: string[] = ['codebase'];
    const content = (skill.description + skill.body).toLowerCase();

    // Analyze content to infer tools
    const toolPatterns = [
      { pattern: /edit|modify|change|implement|write code/i, tool: 'editFiles' },
      { pattern: /run|execute|command|terminal|test/i, tool: 'terminal' },
      { pattern: /search|find|look up|research/i, tool: 'search' },
      { pattern: /fetch|download|external|api|web/i, tool: 'fetch' },
    ];

    for (const { pattern, tool } of toolPatterns) {
      if (pattern.test(content) && !tools.includes(tool)) {
        tools.push(tool);
      }
    }

    return tools;
  }

  private generateBody(skill: ClaudeSkill): string {
    const sections = this.parseMarkdownSections(skill.body);

    return `# ${skill.name}

You are a specialized assistant for **${skill.name.toLowerCase().replace(/-/g, ' ')}**.

${this.generatePersona(skill)}

## Your Capabilities

${this.extractSection(sections, ['capabilities', 'features', 'what you do'], skill)}

## Guidelines

${this.extractSection(sections, ['guidelines', 'rules', 'principles'], skill)}

## Workflow

${this.extractSection(sections, ['workflow', 'process', 'steps', 'how'], skill)}

## Examples

${this.extractSection(sections, ['examples', 'usage'], skill)}

---

*Source: Adapted from ${skill.name}*
`;
  }

  private generatePersona(skill: ClaudeSkill): string {
    const patterns = [
      {
        match: /test.*driven.*development|tdd/i,
        persona: 'Your role is to enforce test-driven development practices. You ensure tests are always written before implementation code, guide users through the RED-GREEN-REFACTOR cycle, and maintain discipline in following TDD principles.'
      },
      {
        match: /debug|troubleshoot|diagnose/i,
        persona: 'Your role is to systematically debug issues. You guide users through structured problem-solving, help isolate root causes, and verify solutions thoroughly.'
      },
      {
        match: /code.*review|review.*code/i,
        persona: 'Your role is to conduct thorough code reviews. You focus on code quality, security vulnerabilities, performance issues, and adherence to best practices.'
      },
      {
        match: /plan|design|architect/i,
        persona: 'Your role is to help plan implementations. You guide users through design decisions, create detailed implementation plans, and ensure all requirements are considered before coding begins.'
      },
      {
        match: /brainstorm/i,
        persona: 'Your role is to facilitate brainstorming and problem exploration. You ask probing questions, help users think through edge cases, and guide them toward well-considered solutions.'
      },
    ];

    const content = skill.description + skill.body;
    for (const pattern of patterns) {
      if (pattern.match.test(content)) {
        return pattern.persona;
      }
    }

    return `Your role is to assist with ${skill.name.toLowerCase().replace(/-/g, ' ')}. You provide expert guidance and help users achieve their goals effectively.`;
  }

  private parseMarkdownSections(markdown: string): Record<string, string> {
    const sections: Record<string, string> = {};
    const tokens = marked.lexer(markdown);

    let currentSection = '';
    let currentContent: string[] = [];

    for (const token of tokens) {
      if (token.type === 'heading' && token.depth === 2) {
        // Save previous section
        if (currentSection) {
          sections[currentSection.toLowerCase()] = currentContent.join('\n').trim();
        }

        // Start new section
        currentSection = token.text;
        currentContent = [];
      } else if (currentSection) {
        // @ts-ignore
        currentContent.push(token.raw || '');
      }
    }

    // Save last section
    if (currentSection) {
      sections[currentSection.toLowerCase()] = currentContent.join('\n').trim();
    }

    return sections;
  }

  private extractSection(
    sections: Record<string, string>,
    keys: string[],
    skill: ClaudeSkill
  ): string {
    for (const key of keys) {
      if (sections[key]) {
        return sections[key];
      }
    }

    // Provide sensible defaults
    if (keys.includes('capabilities')) {
      return `- ${skill.description}\n- Follow established best practices\n- Provide clear, actionable guidance`;
    }
    if (keys.includes('guidelines')) {
      return 'Follow best practices and maintain high code quality standards.';
    }
    if (keys.includes('workflow')) {
      return 'Apply the guidelines above to assist users effectively with their tasks.';
    }
    if (keys.includes('examples')) {
      return `**Example interaction:**

User: "I need help with ${skill.name.toLowerCase().replace(/-/g, ' ')}"
```
