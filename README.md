# Chatmode Collection

A comprehensive collection of 71+ high-quality GitHub Copilot chatmodes converted from Claude skills. These chatmodes enhance your AI-powered development workflow with specialized expertise across development, testing, product management, and more.

## 🎯 What's Inside

This repository contains professionally curated chatmodes across multiple categories:

- **Code Quality** (16 chatmodes) - Architecture, code review, debugging, security
- **Testing** (7 chatmodes) - TDD, anti-patterns, web app testing, verification
- **AI Engineering** (9 chatmodes) - ML/AI, prompt engineering, data science, computer vision
- **Product** (34 chatmodes) - Product management, UX design, marketing, compliance
- **CI/CD Pipeline** (5 chatmodes) - DevOps, git workflows, deployment

## 🚀 Quick Start with Artifact Hub Extension

### Option 1: Using the Artifact Hub VS Code Extension (Recommended)

1. **Install the Extension**
   - Open VS Code
   - Install the "Artifact Hub" extension from the marketplace
   - Click the Artifact Hub icon in the Activity Bar

2. **Add This Catalog**
   - Click "Add Repository" in the Repositories view
   - Enter the catalog URL:
     ```
     https://gitlab.com/ai8994945/chatmode/-/raw/main/copilot-catalog.json
     ```
   - Click "Add"

3. **Browse & Install**
   - Use the Search view to find chatmodes
   - Click "Preview" to view details
   - Click "Install" to add to your workspace
   - Chatmodes are installed to `.github/chatmodes/`

### Option 2: Manual Installation

1. Create the chatmodes directory in your project:

   ```bash
   mkdir -p .github/chatmodes
   ```

2. Download a chatmode:

   ```bash
   curl -o .github/chatmodes/test-driven-development.chatmode.md \
     https://gitlab.com/ai8994945/chatmode/-/raw/main/chatmodes/generated/obra/superpowers/test-driven-development/test-driven-development.chatmode.md
   ```

3. Reload VS Code and select the chatmode from the Copilot chat dropdown

## 📚 Featured Chatmodes

### Development

- **Test-Driven Development** - Enforce RED-GREEN-REFACTOR TDD cycle
- **Systematic Debugging** - Four-phase debugging framework
- **Code Reviewer** - Comprehensive code review for multiple languages
- **Senior Architect** - System design and architecture patterns

### Testing

- **Testing Anti-Patterns** - Prevent common testing mistakes
- **Verification Before Completion** - Ensure work is actually complete
- **Condition-Based Waiting** - Handle race conditions in tests

### Product & Design

- **Product Manager Toolkit** - RICE prioritization, PRDs, discovery
- **UX Researcher & Designer** - User research and design workflows
- **Agile Product Owner** - INVEST user stories, sprint planning

### Collaboration

- **Requesting Code Review** - Systematic review requests
- **Receiving Code Review** - Handle feedback professionally
- **Writing Plans** - Create detailed implementation plans

## 🛠️ Development

### Generate Catalog

After adding or updating chatmodes, regenerate the catalog:

```bash
pnpm run generate:catalog
```

This reads `chatmodes/index.json` and generates `copilot-catalog.json`.

### Project Structure

```
chatmode-collection/
├── copilot-catalog.json          # Artifact Hub catalog
├── chatmodes/
│   ├── index.json                # Chatmode metadata index
│   └── generated/                # Converted chatmodes
│       ├── obra/superpowers/     # From obra/superpowers repo
│       ├── anthropics/skills/    # From anthropics/skills repo
│       └── alirezarezvani/       # From alirezarezvani/claude-skills
├── scripts/
│   └── generate-catalog.ts       # Catalog generator
└── tools/
    ├── converter/                # Claude skill → Chatmode converter
    └── indexer/                  # Index generator
```

### Scripts

- `pnpm run generate` - Generate chatmodes from source repositories
- `pnpm run generate:catalog` - Generate copilot-catalog.json
- `pnpm run build` - Build all packages
- `pnpm run test` - Run tests
- `pnpm run lint` - Lint code
- `pnpm run format` - Format code

## 📖 Chatmode Format

Chatmodes are Markdown files with YAML frontmatter:

```markdown
---
description: Brief description (max 100 chars)
tools: [codebase, editFiles, terminal]
model: gpt-4o
---

# Chatmode Name

You are a specialized assistant for [task].

## Your Capabilities

[What you can do]

## Guidelines

[How to operate]
```

## 📋 Catalog Format

The `copilot-catalog.json` follows the Artifact Hub schema with:

- **Required fields**: `id`, `type`, `name`, `description`, `path`, `version`
- **Optional fields**: `author`, `category`, `tags`, `keywords`, `dependencies`, `metadata`
- **Repository**: GitLab with proper URL structure
- **Artifacts**: All 71 chatmodes with complete metadata

## 🤝 Contributing

Contributions welcome! To add a chatmode:

1. Add the `.chatmode.md` file to `chatmodes/generated/`
2. Update `chatmodes/index.json` with metadata
3. Run `pnpm run generate:catalog`
4. Submit a pull request

## 📜 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

Chatmodes converted from high-quality Claude skills from:

- [obra/superpowers](https://github.com/obra/superpowers)
- [anthropics/skills](https://github.com/anthropics/skills)
- [alirezarezvani/claude-skills](https://github.com/alirezarezvani/claude-skills)

## 🔗 Links

- [GitLab Repository](https://gitlab.com/ai8994945/chatmode)
- [GitHub Copilot Documentation](https://docs.github.com/copilot)
- [VS Code Custom Chat Modes](https://code.visualstudio.com/docs/copilot/customization/custom-chat-modes)

## 📊 Stats

- **71** Total chatmodes
- **5** Categories
- **3** Source repositories
- **100%** Open source
