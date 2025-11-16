# Chatmode Publishing Guide

## Overview

This guide explains how to publish chatmodes that are compatible with the Artifact Hub VSCode extension.

## Quick Start

To publish chatmodes for the extension, you need:

1. **A `catalog.json`** - Catalog metadata and artifact list
2. **Chatmode files** (`.chatmode.md`) - Individual chatmode prompt files
3. **Supporting files** (optional) - Scripts, references, resources
4. **Public hosting** - GitLab, GitHub, or any public URL

## Catalog Format (`catalog.json`)

### Minimum Required Catalog

```json
{
  "version": "1.0.0",
  "catalog": {
    "id": "my-chatmodes",
    "name": "My Chatmode Collection",
    "description": "A collection of specialized chatmodes",
    "author": {
      "name": "Your Name"
    },
    "repository": {
      "type": "gitlab",
      "url": "https://gitlab.com/username/repo",
      "branch": "main"
    },
    "license": "MIT"
  },
  "artifacts": [
    {
      "id": "my-chatmode",
      "type": "chatmode",
      "name": "My Chatmode",
      "description": "Description of what this chatmode does",
      "path": "chatmodes/my-chatmode.chatmode.md",
      "version": "1.0.0",
      "category": "Development",
      "tags": ["typescript", "coding"],
      "dependencies": []
    }
  ]
}
```

### Complete Catalog Schema

```json
{
  "$schema": "https://raw.githubusercontent.com/artifact-hub/schema/v1/catalog.schema.json",
  "version": "1.0.0",
  "catalog": {
    "id": "unique-catalog-id",           // REQUIRED: lowercase, hyphens only
    "name": "Display Name",               // REQUIRED: max 100 chars
    "description": "What this catalog provides", // REQUIRED: max 500 chars
    "author": {                           // REQUIRED
      "name": "Author Name",              // REQUIRED
      "email": "author@example.com",      // OPTIONAL
      "url": "https://author.com"         // OPTIONAL
    },
    "repository": {                       // REQUIRED
      "type": "gitlab",                   // REQUIRED: "gitlab" | "github" | "generic"
      "url": "https://gitlab.com/org/repo", // REQUIRED
      "branch": "main"                    // OPTIONAL: defaults to "main"
    },
    "license": "MIT",                     // REQUIRED
    "homepage": "https://your-site.com",  // OPTIONAL
    "tags": ["tag1", "tag2"],            // OPTIONAL
    "categories": ["Category1"]           // OPTIONAL
  },
  "artifacts": [...]                      // REQUIRED: array of artifacts
}
```

## Artifact Format

### Minimum Required Artifact

```json
{
  "id": "my-chatmode", // REQUIRED: [a-z0-9-]+
  "type": "chatmode", // REQUIRED: "chatmode" | "instructions" | "prompt"
  "name": "Display Name", // REQUIRED: 1-100 chars
  "description": "What it does", // REQUIRED: 1-500 chars
  "path": "chatmodes/my-chatmode.chatmode.md", // REQUIRED: relative to repo root
  "version": "1.0.0", // REQUIRED: semver format (X.Y.Z)
  "category": "Development", // REQUIRED
  "tags": ["tag1"], // REQUIRED: 1-20 tags
  "dependencies": [] // REQUIRED: can be empty array
}
```

### Complete Artifact Schema

```json
{
  "id": "chatmode-id", // REQUIRED: ^[a-z0-9-]+$
  "type": "chatmode", // REQUIRED
  "name": "Chatmode Name", // REQUIRED: 1-100 chars
  "description": "Full description", // REQUIRED: 1-500 chars
  "path": "chatmodes/file.chatmode.md", // REQUIRED
  "version": "1.0.0", // REQUIRED: ^\d+\.\d+\.\d+$
  "author": {
    // OPTIONAL
    "name": "Author Name",
    "url": "https://author.com"
  },
  "category": "Development", // REQUIRED
  "tags": ["typescript", "expert"], // REQUIRED: min 1, max 20
  "keywords": ["typescript", "types"], // OPTIONAL
  "language": ["TypeScript"], // OPTIONAL
  "framework": ["React", "Node"], // OPTIONAL
  "difficulty": "intermediate", // OPTIONAL: "beginner" | "intermediate" | "advanced"
  "estimatedTime": "Immediate", // OPTIONAL
  "compatibility": {
    // OPTIONAL
    "vscode": ">=1.95.0",
    "copilot": ">=1.200.0"
  },
  "dependencies": [], // REQUIRED: array of artifact IDs
  "supportingFiles": [
    // OPTIONAL: paths to scripts, references, etc.
    "chatmodes/my-chatmode/scripts/tool.py",
    "chatmodes/my-chatmode/references/guide.md"
  ],
  "metadata": {
    // OPTIONAL: any additional metadata
    "downloads": 1234,
    "rating": 4.8,
    "lastUpdated": "2025-11-13T19:42:37.219Z",
    "tools": ["edit/editFile", "search", "runCommands"],
    "model": "GPT-4o"
  }
}
```

## Chatmode File Format (`.chatmode.md`)

### Required Structure

```markdown
---
description: 'Concise description (under 100 chars recommended)'
tools: ['edit/editFile', 'search', 'runCommands']
model: GPT-4o
---

# Chatmode Title

Your chatmode instructions go here...
```

### Frontmatter Requirements

| Field         | Type   | Required | Values    | Notes                              |
| ------------- | ------ | -------- | --------- | ---------------------------------- |
| `description` | string | ✅       | Any text  | Keep concise, under 100 chars      |
| `tools`       | array  | ✅       | See below | Array format: `["tool1", "tool2"]` |
| `model`       | string | ✅       | See below | Model identifier                   |

### Valid Tool Names

Must use these exact names (VSCode chatmode standard):

```json
["edit/editFile", "search", "runCommands"]
```

**DO NOT USE:**

- ❌ `"codebase"` → Use `"search"` instead
- ❌ `"editFiles"` → Use `"edit/editFile"` (singular!)
- ❌ `"terminal"` → Use `"runCommands"` instead

### Valid Model Names

```json
"GPT-4o"        // Recommended (note: uppercase)
"gpt-4-turbo"   // Also supported
"o1-preview"    // Also supported
```

## Supporting Files Structure

### Directory Organization

When including supporting files, organize them in these directories:

```
chatmodes/
  my-chatmode/
    my-chatmode.chatmode.md      # Main chatmode file (REQUIRED)
    scripts/                      # Python/shell scripts (OPTIONAL)
      tool.py
      helper.sh
    references/                   # Documentation (OPTIONAL)
      api-guide.md
      workflow.md
    resources/                    # Data files (OPTIONAL)
      config.yaml
      data.json
    examples/                     # Example files (OPTIONAL)
      sample-input.json
    assets/                       # Templates, images (OPTIONAL)
      template.txt
```

### Supported File Types

The extension will copy these file types:

- **Scripts**: `.py`, `.sh`, `.js`, `.ts`
- **Documentation**: `.md`, `.txt`
- **Configuration**: `.yaml`, `.yml`, `.json`, `.toml`, `.ini`
- **Data**: `.xml`, `.csv`

### File Naming Conventions

**DO:**

- ✅ Use descriptive names: `user_story_generator.py`
- ✅ Use underscores or hyphens: `api-guide.md`, `api_reference.md`
- ✅ Include real content, not placeholders

**DON'T:**

- ❌ Use placeholder names: `example.py`, `example_asset.txt`, `template.md`
- ❌ Include empty placeholder files
- ❌ Use files with "this is a placeholder" content

### Supporting Files in Catalog

List supporting files relative to repository root:

```json
{
  "id": "my-chatmode",
  "path": "chatmodes/my-chatmode.chatmode.md",
  "supportingFiles": [
    "chatmodes/my-chatmode/scripts/analyzer.py",
    "chatmodes/my-chatmode/scripts/requirements.txt",
    "chatmodes/my-chatmode/references/api-guide.md",
    "chatmodes/my-chatmode/references/workflow.md",
    "chatmodes/my-chatmode/resources/config.yaml"
  ]
}
```

## Repository Structure

### Minimum Repository Structure

```
my-chatmodes-repo/
├── catalog.json                  # Catalog metadata
└── chatmodes/
    ├── chatmode-1.chatmode.md
    └── chatmode-2.chatmode.md
```

### With Supporting Files

```
my-chatmodes-repo/
├── catalog.json
└── chatmodes/
    ├── chatmode-1.chatmode.md
    ├── chatmode-1/
    │   ├── scripts/
    │   │   └── tool.py
    │   └── references/
    │       └── guide.md
    └── chatmode-2.chatmode.md
```

## Validation Rules

### Catalog Validation

✅ **Must Have:**

- `version` field (semver: "1.0.0")
- `catalog.id` (lowercase, hyphens only: `^[a-z0-9-]+$`)
- `catalog.name` (1-100 characters)
- `catalog.description` (1-500 characters)
- `catalog.author.name`
- `catalog.repository.type` (gitlab/github/generic)
- `catalog.repository.url` (valid URL)
- `catalog.license`
- `artifacts` array (at least one artifact)

### Artifact Validation

✅ **Must Have:**

- `id` (lowercase, hyphens only: `^[a-z0-9-]+$`)
- `type` (chatmode/instructions/prompt/task/profile)
- `name` (1-100 characters)
- `description` (1-500 characters)
- `path` (valid file path)
- `version` (semver: `^\d+\.\d+\.\d+$`)
- `category` (non-empty string)
- `tags` (array with 1-20 items)
- `dependencies` (array, can be empty)

### Chatmode File Validation

✅ **Must Have:**

- YAML frontmatter delimiters (`---`)
- `description` field
- `tools` field (array format)
- `model` field
- At least one line of content after frontmatter

❌ **Common Errors:**

```yaml
# WRONG - tools as YAML list
tools:
  - edit/editFile
  - search

# CORRECT - tools as inline array
tools: ["edit/editFile", "search", "runCommands"]
```

```yaml
# WRONG - lowercase model
model: gpt-4o

# CORRECT - uppercase
model: GPT-4o
```

## Publishing Workflow

### Step 1: Create Your Chatmodes

Create `SKILL.md` files following this format:

```markdown
---
name: my-chatmode-name
description: Use when [specific conditions] - [what it does and how it helps]
license: MIT
category: Development
tags:
  - typescript
  - testing
source: https://github.com/you/repo/tree/main/skills/my-chatmode
---

# My Chatmode Title

Your chatmode instructions here...
```

### Step 2: Add Supporting Files (Optional)

```
skills/my-chatmode/
├── SKILL.md
├── scripts/
│   └── analyzer.py
└── references/
    └── guide.md
```

### Step 3: Convert to Chatmode Format

**Option A: Use our converter**

```bash
git clone https://gitlab.com/ai8994945/chatmode.git
cd chatmode
pnpm install
pnpm --filter @chatmode/tools-converter build

# Convert your skill
node tools/converter/dist/pilot.js \
  --input /path/to/your/SKILL.md \
  --output ./output/my-chatmode
```

**Option B: Manual conversion**

Create `.chatmode.md` file with proper frontmatter:

```markdown
---
description: 'Short description under 100 chars'
tools: ['edit/editFile', 'search', 'runCommands']
model: GPT-4o
---

# Your Chatmode Title

Instructions here...
```

### Step 4: Create Catalog

Create `catalog.json` in your repository root:

```json
{
  "version": "1.0.0",
  "catalog": {
    "id": "your-catalog-id",
    "name": "Your Chatmode Collection",
    "description": "Description of your collection",
    "author": {
      "name": "Your Name",
      "url": "https://your-site.com"
    },
    "repository": {
      "type": "gitlab",
      "url": "https://gitlab.com/you/your-repo",
      "branch": "main"
    },
    "license": "MIT"
  },
  "artifacts": [
    {
      "id": "your-chatmode",
      "type": "chatmode",
      "name": "Your Chatmode",
      "description": "What this chatmode does (1-500 chars)",
      "path": "chatmodes/your-chatmode.chatmode.md",
      "version": "1.0.0",
      "category": "Development",
      "tags": ["tag1", "tag2"],
      "dependencies": [],
      "supportingFiles": [
        "chatmodes/your-chatmode/scripts/tool.py",
        "chatmodes/your-chatmode/references/guide.md"
      ]
    }
  ]
}
```

### Step 5: Publish to GitLab/GitHub

```bash
# Ensure your files are in the repository
git add catalog.json chatmodes/
git commit -m "Add chatmodes catalog"
git push origin main

# Your catalog URL will be:
# https://gitlab.com/you/repo/-/raw/main/catalog.json
# or
# https://raw.githubusercontent.com/you/repo/main/catalog.json
```

## Field Reference

### Catalog Object

| Field               | Type     | Required | Format         | Example                          |
| ------------------- | -------- | -------- | -------------- | -------------------------------- |
| `id`                | string   | ✅       | `^[a-z0-9-]+$` | `"my-chatmodes"`                 |
| `name`              | string   | ✅       | 1-100 chars    | `"My Collection"`                |
| `description`       | string   | ✅       | 1-500 chars    | `"Specialized chatmodes for..."` |
| `author.name`       | string   | ✅       | Any            | `"John Doe"`                     |
| `author.email`      | string   | ❌       | Valid email    | `"john@example.com"`             |
| `author.url`        | string   | ❌       | Valid URL      | `"https://john.com"`             |
| `repository.type`   | string   | ✅       | See below      | `"gitlab"`                       |
| `repository.url`    | string   | ✅       | Valid URL      | `"https://gitlab.com/..."`       |
| `repository.branch` | string   | ❌       | Any            | `"main"` (default)               |
| `license`           | string   | ✅       | Any            | `"MIT"`                          |
| `homepage`          | string   | ❌       | Valid URL      | `"https://docs.site.com"`        |
| `tags`              | string[] | ❌       | Any            | `["ai", "coding"]`               |
| `categories`        | string[] | ❌       | Any            | `["Development"]`                |

**Repository Types:**

- `"gitlab"` - GitLab repositories
- `"github"` - GitHub repositories
- `"generic"` - Any other public URL

### Artifact Object

| Field             | Type     | Required | Format             | Example                        |
| ----------------- | -------- | -------- | ------------------ | ------------------------------ |
| `id`              | string   | ✅       | `^[a-z0-9-]+$`     | `"typescript-expert"`          |
| `type`            | string   | ✅       | See below          | `"chatmode"`                   |
| `name`            | string   | ✅       | 1-100 chars        | `"TypeScript Expert"`          |
| `description`     | string   | ✅       | 1-500 chars        | `"Expert guidance for..."`     |
| `path`            | string   | ✅       | Relative path      | `"chatmodes/ts.chatmode.md"`   |
| `version`         | string   | ✅       | `^\d+\.\d+\.\d+$`  | `"1.2.3"`                      |
| `author`          | object   | ❌       | See catalog author | `{"name": "..."}`              |
| `category`        | string   | ✅       | Any                | `"Development"`                |
| `tags`            | string[] | ✅       | 1-20 items         | `["typescript", "expert"]`     |
| `keywords`        | string[] | ❌       | Any                | `["type-safety", "patterns"]`  |
| `language`        | string[] | ❌       | Any                | `["TypeScript", "JavaScript"]` |
| `framework`       | string[] | ❌       | Any                | `["React", "Vue"]`             |
| `difficulty`      | string   | ❌       | See below          | `"intermediate"`               |
| `estimatedTime`   | string   | ❌       | Any                | `"Immediate"`, `"5 minutes"`   |
| `compatibility`   | object   | ❌       | Version ranges     | `{"vscode": ">=1.95.0"}`       |
| `dependencies`    | string[] | ✅       | Array of IDs       | `["other-chatmode"]`           |
| `supportingFiles` | string[] | ❌       | Relative paths     | See below                      |
| `metadata`        | object   | ❌       | Any key-value      | Custom fields                  |

**Artifact Types:**

- `"chatmode"` - GitHub Copilot chatmode
- `"instructions"` - GitHub Copilot instructions
- `"prompt"` - Reusable prompt
- `"task"` - Task definition
- `"profile"` - Collection of artifacts

**Difficulty Levels:**

- `"beginner"` or `"introductory"`
- `"intermediate"`
- `"advanced"`

**Supporting Files Format:**

```json
"supportingFiles": [
  "chatmodes/chatmode-id/scripts/tool.py",
  "chatmodes/chatmode-id/scripts/requirements.txt",
  "chatmodes/chatmode-id/references/api-guide.md",
  "chatmodes/chatmode-id/resources/config.yaml"
]
```

## Recommended Categories

Suggested categories for better discoverability:

### Software Engineering

- `"Development"` - General coding assistance
- `"Testing"` - Testing strategies and tools
- `"CI/CD"` or `"CI CD Pipeline"` - DevOps and deployment
- `"Code Quality"` - Code review, refactoring, patterns
- `"AI Engineering"` - LLM, prompt engineering, MCP

### Product & Design

- `"Product"` - Product management
- `"Design"` - UI/UX design
- `"Documentation"` - Technical writing

### Business

- `"Strategy"` - Business strategy
- `"Leadership"` - Management and leadership
- `"Marketing"` - Marketing and content

## Recommended Tags

Use specific, searchable tags:

**Good Tags:**

- `"typescript"`, `"python"`, `"react"`
- `"api-design"`, `"code-review"`, `"tdd"`
- `"product-strategy"`, `"user-stories"`

**Avoid Generic Tags:**

- ❌ `"coding"`, `"programming"`, `"development"` (too broad)
- ❌ `"help"`, `"assistant"`, `"ai"` (not descriptive)

## URL Resolution

### GitLab Repositories

**Catalog URL:**

```
https://gitlab.com/username/repo/-/raw/main/catalog.json
```

**File URLs (auto-generated by extension):**

```
https://gitlab.com/username/repo/-/raw/main/{path}
```

Example:

- Main: `https://gitlab.com/username/repo/-/raw/main/chatmodes/my-chatmode.chatmode.md`
- Script: `https://gitlab.com/username/repo/-/raw/main/chatmodes/my-chatmode/scripts/tool.py`

### GitHub Repositories

**Catalog URL:**

```
https://raw.githubusercontent.com/username/repo/main/catalog.json
```

**File URLs:**

```
https://raw.githubusercontent.com/username/repo/main/{path}
```

## Quality Guidelines

### Description Writing

**Good Descriptions:**

```
"Expert TypeScript guidance with type-safe patterns and architectural best practices"
"Generate INVEST-compliant user stories with automated acceptance criteria"
"Comprehensive PDF manipulation toolkit for extracting text and creating documents"
```

**Poor Descriptions:**

```
"A chatmode for TypeScript"  // Too vague
"This helps with coding"      // Not specific
"Expert chatmode"             // Doesn't say what it does
```

### Supporting Files Best Practices

**DO:**

- ✅ Include only files referenced in the chatmode
- ✅ Use meaningful names
- ✅ Add comments/docstrings in scripts
- ✅ Keep files focused and single-purpose
- ✅ Include dependencies (like `requirements.txt`)

**DON'T:**

- ❌ Include placeholder files
- ❌ Include binary files (images should be minimal)
- ❌ Include generated files
- ❌ Include files not mentioned in chatmode

## Testing Your Catalog

### 1. Validate JSON Syntax

```bash
# Using jq
cat catalog.json | jq empty

# Using Node
node -e "require('./catalog.json')"
```

### 2. Test File Accessibility

```bash
# Test main chatmode download
curl -f "https://gitlab.com/you/repo/-/raw/main/chatmodes/your-chatmode.chatmode.md"

# Test supporting file download
curl -f "https://gitlab.com/you/repo/-/raw/main/chatmodes/your-chatmode/scripts/tool.py"
```

### 3. Validate Against Schema

Your catalog should validate against our schema. Required fields:

```typescript
// Catalog
catalog.id: /^[a-z0-9-]+$/
catalog.name: string (1-100)
catalog.description: string (1-500)
catalog.repository.url: valid URL

// Artifacts
artifact.id: /^[a-z0-9-]+$/
artifact.version: /^\d+\.\d+\.\d+$/
artifact.tags: array (min 1, max 20)
```

## Example: Complete Minimal Catalog

Here's a complete working example:

```json
{
  "version": "1.0.0",
  "catalog": {
    "id": "my-chatmodes",
    "name": "My Chatmodes",
    "description": "Collection of TypeScript and testing chatmodes",
    "author": {
      "name": "Your Name",
      "url": "https://github.com/yourname"
    },
    "repository": {
      "type": "github",
      "url": "https://github.com/yourname/chatmodes",
      "branch": "main"
    },
    "license": "MIT"
  },
  "artifacts": [
    {
      "id": "typescript-expert",
      "type": "chatmode",
      "name": "TypeScript Expert",
      "description": "Expert TypeScript guidance with type-safe patterns",
      "path": "chatmodes/typescript-expert.chatmode.md",
      "version": "1.0.0",
      "category": "Development",
      "tags": ["typescript", "expert"],
      "dependencies": []
    }
  ]
}
```

## Common Issues & Solutions

### Issue: Chatmode not loading

**Check:**

1. Is `path` correct relative to repo root?
2. Is file publicly accessible?
3. Is frontmatter valid YAML?
4. Are tools in array format?

### Issue: Supporting files not downloading

**Check:**

1. Are paths in `supportingFiles` correct?
2. Are files publicly accessible?
3. Are paths relative to repo root?
4. Are files excluded by placeholder filter?

### Issue: Extension shows validation error

**Check:**

1. Is `version` in semver format (X.Y.Z)?
2. Is `id` lowercase with hyphens only?
3. Does `tags` array have at least one item?
4. Is `description` between 1-500 characters?

## Reference Implementation

See our catalog for a complete example:

```
https://gitlab.com/ai8994945/chatmode/-/raw/main/copilot-catalog.json
```

Browse chatmodes with supporting files:

- `ceo-advisor` - 3 references + 2 scripts
- `mcp-builder` - 4 references + 3 scripts
- `agile-product-owner` - 1 script
- `senior-devops` - 3 references + 3 scripts

## Publishing Checklist

Before publishing your catalog:

- [ ] `catalog.json` passes JSON validation
- [ ] All artifact IDs are unique and follow format
- [ ] All versions use semver (X.Y.Z)
- [ ] All file paths are accessible via HTTP
- [ ] Chatmode files have proper frontmatter
- [ ] Tools use correct names: `edit/editFile`, `search`, `runCommands`
- [ ] Model uses correct format: `GPT-4o`
- [ ] Supporting files are listed in `supportingFiles` array
- [ ] No placeholder files included
- [ ] All supporting files referenced in chatmode actually exist
- [ ] Tested download URLs manually
- [ ] Repository is public or has proper auth configured

## Getting Listed

To get your catalog listed in the default extension repositories:

1. Ensure your catalog meets all requirements above
2. Test thoroughly with the extension
3. Open an issue or PR at: https://gitlab.com/ai8994945/chatmode
4. Include:
   - Catalog URL
   - Brief description
   - Number of chatmodes
   - Any special features

## Support

For questions or issues:

- 📖 Documentation: https://gitlab.com/ai8994945/chatmode
- 🐛 Issues: https://gitlab.com/ai8994945/chatmode/-/issues
- 💬 Discussions: https://gitlab.com/ai8994945/chatmode/-/merge_requests
