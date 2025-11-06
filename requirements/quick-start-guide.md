# Quick Start Implementation Guide

**Get Started in 1 Hour** - Begin implementing the Copilot Skills Library

## Prerequisites

- Node.js 20+ installed
- GitLab account
- Git configured
- Basic TypeScript knowledge
- VS Code (recommended)

---

## Step-by-Step: First Hour

### Minute 0-10: Initialize Repository

```bash
# Create local directory
mkdir copilot-skills-library
cd copilot-skills-library

# Initialize git
git init

# Create GitLab project (via CLI or web)
# https://gitlab.com/projects/new

# Add remote
git remote add origin git@gitlab.com:YOUR_USERNAME/copilot-skills-library.git

# Create initial structure
mkdir -p skills/{development-workflow,git-workflow,testing,collaboration,meta}
mkdir -p tools/{converter,indexer,stats}
mkdir -p website/src/{styles,scripts,components,data}
mkdir -p scripts docs

# Create .gitignore
cat > .gitignore << 'EOF'
node_modules/
.npm/
.DS_Store
*.log
coverage/
.vscode/
website/public/
*.tgz
.env
EOF

# Initial commit
git add .
git commit -m "Initial repository structure"
git push -u origin main
```

### Minute 10-20: Setup Node.js Project

```bash
# Initialize package.json
npm init -y

# Install core dependencies
npm install --save-dev \
  typescript \
  @types/node \
  commander \
  glob \
  js-yaml \
  gray-matter \
  marked \
  ajv

# Install dev tools
npm install --save-dev \
  eslint \
  prettier \
  vitest \
  @typescript-eslint/parser \
  @typescript-eslint/eslint-plugin

# Create TypeScript config
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022"],
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "allowJs": true,
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["tools/**/*", "scripts/**/*"],
  "exclude": ["node_modules", "dist"]
}
EOF

# Add scripts to package.json
npm pkg set scripts.build="tsc"
npm pkg set scripts.dev="tsc --watch"
npm pkg set scripts.lint="eslint . && prettier --check ."
npm pkg set scripts.format="prettier --write ."
npm pkg set scripts.test="vitest"

# Commit
git add .
git commit -m "Setup Node.js project with TypeScript"
git push
```

### Minute 20-30: Create Conversion Tool Skeleton

```bash
# Create tool structure
mkdir -p tools/converter/src/{parsers,generators,validators}

# Create main CLI file
cat > tools/converter/src/cli.ts << 'EOF'
#!/usr/bin/env node
import { Command } from 'commander';
import { version } from '../../../package.json';

const program = new Command();

program
  .name('skill-converter')
  .description('Convert Claude skills to Copilot chatmode format')
  .version(version);

program
  .command('convert')
  .description('Convert a Claude skill')
  .argument('<input>', 'Path to Claude skill directory')
  .option('-o, --output <path>', 'Output directory', './output')
  .option('--validate', 'Validate after conversion')
  .option('--dry-run', 'Show what would be converted')
  .action(async (input, options) => {
    console.log(`Converting ${input}...`);
    console.log('Options:', options);
    
    // TODO: Implement conversion
    console.log('✓ Conversion complete (stub)');
  });

program
  .command('import')
  .description('Import skill from GitHub')
  .argument('<repo>', 'GitHub repository (owner/repo)')
  .argument('<skill>', 'Skill path in repository')
  .option('-o, --output <path>', 'Output directory')
  .action(async (repo, skill, options) => {
    console.log(`Importing ${skill} from ${repo}...`);
    
    // TODO: Implement import
    console.log('✓ Import complete (stub)');
  });

program.parse();
EOF

# Make executable
chmod +x tools/converter/src/cli.ts

# Add to package.json
npm pkg set scripts.convert="tsx tools/converter/src/cli.ts convert"
npm pkg set scripts.import="tsx tools/converter/src/cli.ts import"

# Install tsx for running TypeScript
npm install --save-dev tsx

# Test it
npm run convert -- --help
```

### Minute 30-40: Port Your First Skill (Manual)

```bash
# Create TDD skill directory
mkdir -p skills/development-workflow/test-driven-development/{examples,templates}

# Create skill.json with metadata
cat > skills/development-workflow/test-driven-development/skill.json << 'EOF'
{
  "id": "test-driven-development",
  "version": "1.0.0",
  "name": "Test-Driven Development",
  "category": "development-workflow",
  "tags": ["tdd", "testing", "workflow", "quality"],
  "description": {
    "short": "Enforces RED-GREEN-REFACTOR TDD cycle for feature implementation",
    "long": "Prevents implementation without tests by guiding through systematic test-first development workflow"
  },
  "author": {
    "name": "Ported from obra/superpowers",
    "originalSource": "https://github.com/obra/superpowers"
  },
  "license": "MIT",
  "stats": {
    "portability": 100,
    "complexity": "low",
    "estimatedValue": "high"
  }
}
EOF

# Create basic prompt
cat > skills/development-workflow/test-driven-development/prompt.md << 'EOF'
# Test-Driven Development (TDD)

You are helping the user follow test-driven development principles.

## Workflow

### RED Phase
1. Write a failing test
2. Run the test to confirm it fails
3. Do NOT implement yet

### GREEN Phase
1. Write minimal code to pass
2. Run tests
3. Confirm all pass

### REFACTOR Phase
1. Improve code quality
2. Keep tests passing
3. Remove duplication

## Rules

- Tests ALWAYS come first
- Never skip the RED phase
- Minimal implementation only
- Run tests frequently

## Example

User: "I need to add authentication"

Response:
"Let's follow TDD. First, I'll write a test for authentication:

[test code]

This test will fail because authenticate() doesn't exist yet.
Let me run it to confirm...

[RED phase complete]

Now I'll implement the minimal code to make it pass..."
EOF

# Commit first skill
git add skills/
git commit -m "Add TDD skill (manual port)"
git push
```

### Minute 40-50: Create Basic Website

```bash
# Create index.html
cat > website/src/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Copilot Skills Library</title>
  <link rel="stylesheet" href="styles/main.css">
</head>
<body>
  <header>
    <h1>🤖 Copilot Skills Library</h1>
    <p>Professional skills for GitHub Copilot Chatmode</p>
  </header>

  <main>
    <div id="skills-container">
      <h2>Available Skills</h2>
      <div id="skills-list">
        <!-- Will be populated by JavaScript -->
      </div>
    </div>
  </main>

  <script type="module" src="scripts/app.js"></script>
</body>
</html>
EOF

# Create basic CSS
cat > website/src/styles/main.css << 'EOF'
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, system-ui, sans-serif;
  line-height: 1.6;
  color: #333;
  background: #f5f5f5;
}

header {
  background: #0969da;
  color: white;
  padding: 2rem;
  text-align: center;
}

main {
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 1rem;
}

#skills-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}

.skill-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.skill-card h3 {
  color: #0969da;
  margin-bottom: 0.5rem;
}

.skill-card p {
  color: #666;
}
EOF

# Create basic JavaScript
cat > website/src/scripts/app.js << 'EOF'
// Load and display skills
async function loadSkills() {
  try {
    const response = await fetch('/data/skills.json');
    const data = await response.json();
    
    displaySkills(data.skills);
  } catch (error) {
    console.error('Error loading skills:', error);
    displayError();
  }
}

function displaySkills(skills) {
  const container = document.getElementById('skills-list');
  
  container.innerHTML = skills.map(skill => `
    <div class="skill-card">
      <h3>${skill.name}</h3>
      <p>${skill.description}</p>
      <span class="badge">${skill.category}</span>
    </div>
  `).join('');
}

function displayError() {
  const container = document.getElementById('skills-list');
  container.innerHTML = '<p>Error loading skills. Coming soon!</p>';
}

// Initialize
loadSkills();
EOF

# Create placeholder data
mkdir -p website/src/data
cat > website/src/data/skills.json << 'EOF'
{
  "skills": [
    {
      "id": "test-driven-development",
      "name": "Test-Driven Development",
      "category": "Development Workflow",
      "description": "Enforces RED-GREEN-REFACTOR TDD cycle",
      "portability": 100
    }
  ]
}
EOF

# Commit website
git add website/
git commit -m "Add basic website structure"
git push
```

### Minute 50-60: Setup GitLab Pages

```bash
# Create .gitlab-ci.yml
cat > .gitlab-ci.yml << 'EOF'
image: node:20

stages:
  - build
  - deploy

cache:
  paths:
    - node_modules/

build:
  stage: build
  script:
    - npm ci
    - npm run build || echo "Build step placeholder"
  artifacts:
    paths:
      - website/src/

pages:
  stage: deploy
  script:
    - mkdir -p public
    - cp -r website/src/* public/
  artifacts:
    paths:
      - public
  only:
    - main
EOF

# Commit and push
git add .gitlab-ci.yml
git commit -m "Add GitLab CI/CD for Pages deployment"
git push

# Your site will be available at:
# https://YOUR_USERNAME.gitlab.io/copilot-skills-library/
```

---

## What You've Accomplished

In one hour, you've:

✅ Created GitLab repository with proper structure
✅ Setup Node.js/TypeScript project
✅ Built conversion tool skeleton
✅ Manually ported your first skill (TDD)
✅ Created basic website
✅ Deployed to GitLab Pages

---

## Next Steps (Hour 2-4)

### Hour 2: Implement Parser

```typescript
// tools/converter/src/parsers/claude-parser.ts
import fs from 'fs/promises';
import matter from 'gray-matter';

export interface ClaudeSkill {
  name: string;
  description: string;
  body: string;
  resources: {
    scripts: string[];
    references: string[];
    assets: string[];
  };
}

export class ClaudeSkillParser {
  async parse(skillPath: string): Promise<ClaudeSkill> {
    // Read SKILL.md
    const content = await fs.readFile(`${skillPath}/SKILL.md`, 'utf-8');
    
    // Parse frontmatter
    const { data, content: body } = matter(content);
    
    // Find resources
    const resources = await this.findResources(skillPath);
    
    return {
      name: data.name,
      description: data.description,
      body,
      resources,
    };
  }
  
  private async findResources(skillPath: string) {
    const resources = {
      scripts: [],
      references: [],
      assets: [],
    };
    
    // Check for resources directories
    try {
      const dirs = ['scripts', 'references', 'assets'];
      
      for (const dir of dirs) {
        const dirPath = `${skillPath}/${dir}`;
        try {
          const files = await fs.readdir(dirPath);
          resources[dir] = files.map(f => `${dir}/${f}`);
        } catch {
          // Directory doesn't exist
        }
      }
    } catch (error) {
      console.error('Error finding resources:', error);
    }
    
    return resources;
  }
}
```

### Hour 3: Implement Generator

```typescript
// tools/converter/src/generators/copilot-generator.ts
import { ClaudeSkill } from '../parsers/claude-parser';

export interface CopilotSkill {
  metadata: any;
  prompt: string;
}

export class CopilotPromptGenerator {
  generate(claudeSkill: ClaudeSkill): CopilotSkill {
    return {
      metadata: {
        id: this.slugify(claudeSkill.name),
        name: claudeSkill.name,
        version: '1.0.0',
        category: 'imported',
        description: {
          short: claudeSkill.description,
          long: this.extractFirstParagraph(claudeSkill.body),
        },
        tags: this.extractTags(claudeSkill.body),
        stats: {
          portability: 80,
          complexity: 'medium',
          estimatedValue: 'medium',
        },
      },
      prompt: this.generatePrompt(claudeSkill),
    };
  }
  
  private generatePrompt(skill: ClaudeSkill): string {
    return `# ${skill.name}

${skill.description}

## Instructions

${skill.body}

## Usage

When the user's query relates to ${skill.name.toLowerCase()}, 
activate this skill and follow the instructions above.
`;
  }
  
  private slugify(text: string): string {
    return text.toLowerCase().replace(/\s+/g, '-');
  }
  
  private extractFirstParagraph(text: string): string {
    const paragraphs = text.split('\n\n');
    return paragraphs[0] || '';
  }
  
  private extractTags(text: string): string[] {
    // Simple tag extraction - improve this
    const commonWords = ['test', 'debug', 'git', 'workflow'];
    return commonWords.filter(word => 
      text.toLowerCase().includes(word)
    );
  }
}
```

### Hour 4: Wire Everything Together

```typescript
// tools/converter/src/cli.ts (update convert command)

import { ClaudeSkillParser } from './parsers/claude-parser';
import { CopilotPromptGenerator } from './generators/copilot-generator';
import fs from 'fs/promises';
import path from 'path';

// In convert action:
.action(async (input, options) => {
  const parser = new ClaudeSkillParser();
  const generator = new CopilotPromptGenerator();
  
  console.log(`📖 Parsing ${input}...`);
  const claudeSkill = await parser.parse(input);
  
  console.log(`🔄 Converting to Copilot format...`);
  const copilotSkill = generator.generate(claudeSkill);
  
  if (options.dryRun) {
    console.log('Dry run - would create:');
    console.log(JSON.stringify(copilotSkill.metadata, null, 2));
    return;
  }
  
  // Write output
  const outputDir = options.output;
  await fs.mkdir(outputDir, { recursive: true });
  
  // Write skill.json
  await fs.writeFile(
    path.join(outputDir, 'skill.json'),
    JSON.stringify(copilotSkill.metadata, null, 2)
  );
  
  // Write prompt.md
  await fs.writeFile(
    path.join(outputDir, 'prompt.md'),
    copilotSkill.prompt
  );
  
  console.log(`✅ Skill converted to ${outputDir}`);
});
```

---

## Testing Your Setup

```bash
# Test conversion on a real Claude skill
git clone https://github.com/obra/superpowers /tmp/superpowers

# Try converting TDD skill
npm run convert -- \
  /tmp/superpowers/skills/testing/test-driven-development \
  --output ./skills/development-workflow/tdd-converted \
  --dry-run

# If successful, run without dry-run
npm run convert -- \
  /tmp/superpowers/skills/testing/test-driven-development \
  --output ./skills/development-workflow/tdd-converted

# Check the output
cat skills/development-workflow/tdd-converted/skill.json
cat skills/development-workflow/tdd-converted/prompt.md
```

---

## Common Issues & Solutions

### Issue: TypeScript errors

```bash
# Install missing type definitions
npm install --save-dev @types/node @types/js-yaml
```

### Issue: ESM vs CommonJS

```json
// Add to package.json
"type": "module"
```

### Issue: GitLab Pages not deploying

1. Check Settings → Pages in GitLab
2. Ensure `public/` directory exists
3. Verify pipeline succeeded
4. Wait 5-10 minutes for first deployment

### Issue: Skills not loading

1. Check browser console for errors
2. Verify skills.json exists at `/data/skills.json`
3. Check CORS if loading from different domain

---

## Development Workflow

```bash
# Daily workflow
git checkout -b feature/add-debugging-skill
# ... make changes ...
npm run lint
npm run test
git add .
git commit -m "Add systematic debugging skill"
git push origin feature/add-debugging-skill
# Create merge request in GitLab
```

---

## Quick Wins (Do These Next)

1. **Port 5 More Skills** (2 hours)
   - systematic-debugging
   - brainstorming
   - git-worktrees
   - code-review
   - verification-before-completion

2. **Improve Search** (2 hours)
   - Add Fuse.js
   - Implement real-time search
   - Add result highlighting

3. **Add Filters** (2 hours)
   - Category filter
   - Tag filter
   - Language filter
   - Portability slider

4. **Better Styling** (2 hours)
   - Responsive design
   - Dark mode
   - Animations
   - Better typography

---

## Resources

### Documentation
- [GitLab Pages](https://docs.gitlab.com/ee/user/project/pages/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Commander.js](https://github.com/tj/commander.js)

### Example Skills
- [obra/superpowers](https://github.com/obra/superpowers)
- [anthropics/skills](https://github.com/anthropics/skills)

### Community
- [Your GitLab Project](https://gitlab.com/YOUR_USERNAME/copilot-skills-library)
- Issues: Report bugs
- MRs: Contribute skills

---

## Success Checklist

After first hour:
- [ ] Repository created and pushed
- [ ] Node.js project setup
- [ ] CLI tool working (stubs)
- [ ] First skill ported
- [ ] Website deployed

After first day:
- [ ] Parser implemented
- [ ] Generator implemented
- [ ] 5+ skills ported
- [ ] Search working
- [ ] Filters working

After first week:
- [ ] 15+ skills ported
- [ ] Documentation complete
- [ ] Tests passing
- [ ] Website polished
- [ ] CI/CD working

---

**You're Ready!** Start with `git init` and follow the minute-by-minute guide above. 

Good luck! 🚀
