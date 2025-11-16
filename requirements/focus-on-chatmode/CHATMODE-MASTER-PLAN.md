# GitHub Copilot Chatmode Repository - Master Plan

**Complete guide to download, convert, and deploy Claude skills as GitHub Copilot chatmodes**

---

## 🎯 Project Goals

1. **Download** all relevant Claude skill repositories
2. **Convert** skills to `.chatmode.md` format for GitHub Copilot
3. **Deploy** interactive website with chatmode browser
4. **Enable** one-click installation into user workspaces

---

## 📚 Complete Repository List

### Tier 1: Primary Sources (MUST DOWNLOAD)

| #   | Repository                                | URL                                                            | License    | Skills | Priority | Notes                           |
| --- | ----------------------------------------- | -------------------------------------------------------------- | ---------- | ------ | -------- | ------------------------------- |
| 1   | **obra/superpowers**                      | https://github.com/obra/superpowers                            | MIT        | 20+    | P0       | Best quality, production-proven |
| 2   | **anthropics/skills**                     | https://github.com/anthropics/skills                           | Apache 2.0 | 12     | P0       | Official examples               |
| 3   | **dfinke/awesome-copilot-chatmodes**      | https://github.com/dfinke/awesome-copilot-chatmodes            | -          | 10+    | P0       | Already in chatmode format!     |
| 4   | **Code-and-Sorts/awesome-copilot-agents** | https://github.com/Code-and-Sorts/awesome-copilot-instructions | MIT        | 15+    | P0       | Chatmode examples               |

### Tier 2: Community Sources (SHOULD DOWNLOAD)

| #   | Repository                         | URL                                               | License | Skills    | Priority | Notes                |
| --- | ---------------------------------- | ------------------------------------------------- | ------- | --------- | -------- | -------------------- |
| 5   | **BehiSecc/awesome-claude-skills** | https://github.com/BehiSecc/awesome-claude-skills | Various | 20+       | P1       | Curated directory    |
| 6   | **travisvn/awesome-claude-skills** | https://github.com/travisvn/awesome-claude-skills | -       | Directory | P1       | Comprehensive list   |
| 7   | **alirezarezvani/claude-skills**   | https://github.com/alirezarezvani/claude-skills   | MIT     | 42        | P1       | Domain expert skills |
| 8   | **mrgoonie/claudekit-skills**      | https://github.com/mrgoonie/claudekit-skills      | MIT     | 10+       | P1       | ClaudeKit workflows  |

### Tier 3: Additional Sources (NICE TO HAVE)

| #   | Repository                                   | URL                                                         | License | Skills     | Priority | Notes                    |
| --- | -------------------------------------------- | ----------------------------------------------------------- | ------- | ---------- | -------- | ------------------------ |
| 9   | **alirezarezvani/claude-code-skill-factory** | https://github.com/alirezarezvani/claude-code-skill-factory | MIT     | Generators | P2       | Skill generation tools   |
| 10  | **simonw/claude-skills**                     | https://github.com/simonw/claude-skills                     | -       | Archive    | P2       | Historical reference     |
| 11  | **github/awesome-copilot**                   | https://github.com/github/awesome-copilot                   | MIT     | 80+        | P2       | Official GitHub examples |

---

## 📋 Skills to Extract by Repository

### From obra/superpowers

**Path**: `skills/`

**Testing Skills**:

```
skills/testing/test-driven-development/
skills/testing/condition-based-waiting/
skills/testing/testing-anti-patterns/
```

**Debugging Skills**:

```
skills/debugging/systematic-debugging/
skills/debugging/root-cause-tracing/
skills/debugging/verification-before-completion/
skills/debugging/defense-in-depth/
```

**Collaboration Skills**:

```
skills/collaboration/brainstorming/
skills/collaboration/writing-plans/
skills/collaboration/executing-plans/
skills/collaboration/dispatching-parallel-agents/
skills/collaboration/requesting-code-review/
skills/collaboration/receiving-code-review/
skills/collaboration/using-git-worktrees/
skills/collaboration/finishing-a-development-branch/
skills/collaboration/subagent-driven-development/
```

**Meta Skills**:

```
skills/meta/writing-skills/
skills/meta/sharing-skills/
skills/meta/testing-skills-with-subagents/
skills/meta/using-superpowers/
```

**Total**: ~20 skills

### From anthropics/skills

**Path**: `example-skills/`

```
example-skills/algorithmic-art/
example-skills/canvas-design/
example-skills/slack-gif-creator/
example-skills/artifacts-builder/
example-skills/mcp-server/
example-skills/webapp-testing/
example-skills/brand-guidelines/
example-skills/internal-comms/
example-skills/theme-factory/
example-skills/skill-creator/
example-skills/template-skill/
```

**Total**: ~12 skills

### From dfinke/awesome-copilot-chatmodes

**Path**: `chatmodes/`

**Already in `.chatmode.md` format!** Can be used directly or as reference.

```
chatmodes/clean-code-refactor.chatmode.md
chatmodes/compliance-checker.chatmode.md
chatmodes/cybersecurity.chatmode.md
chatmodes/dashboard-designer.chatmode.md
chatmodes/playwright-tester.chatmode.md
chatmodes/prompt-architect.chatmode.md
chatmodes/secure-test-engineer.chatmode.md
chatmodes/technical-writer.chatmode.md
```

**Total**: ~10 chatmodes

### From Code-and-Sorts/awesome-copilot-agents

**Paths**: `.github/instructions/`, `.github/prompts/`, `.github/chatmodes/`

**Already in GitHub Copilot format!**

```
chatmodes/prd-creation.chatmode.md
chatmodes/task-generation.chatmode.md
chatmodes/task-execution.chatmode.md
```

**Total**: ~15 items (instructions + prompts + chatmodes)

### From BehiSecc/awesome-claude-skills

**Individual skills to cherry-pick**:

```
claude-epub-skill/
git-pushing/
review-implementing/
test-fixing/
meeting-insights-analyzer/
ffuf_claude_skill/
defense-in-depth/
webapp-testing/
systematic-debugging/
file-organizer/
csv-data-summarizer-claude-skill/
scientific-databases/
scientific-packages/
article-extractor/
content-research-writer/
```

**Total**: ~20 skills

### Summary

| Source                           | Type     | Count  | Already Chatmode | Needs Conversion |
| -------------------------------- | -------- | ------ | ---------------- | ---------------- |
| obra/superpowers                 | Claude   | 20     | No               | Yes              |
| anthropics/skills                | Claude   | 12     | No               | Yes              |
| dfinke/awesome-copilot-chatmodes | Chatmode | 10     | Yes              | No               |
| Code-and-Sorts                   | Chatmode | 15     | Yes              | No               |
| BehiSecc                         | Claude   | 20     | No               | Yes              |
| Other sources                    | Mixed    | 20     | Mixed            | Some             |
| **TOTAL**                        |          | **97** | **25**           | **72**           |

---

## 🔄 Complete Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                    Complete Pipeline                             │
└─────────────────────────────────────────────────────────────────┘

PHASE 1: DOWNLOAD (Week 1)
├── Clone all repositories
├── Extract skill directories
├── Organize by source and type
└── Output: /downloaded-skills/ directory

PHASE 2: CONVERT (Week 2)
├── Parse Claude skills → chatmode format
├── Copy existing chatmodes as-is
├── Validate all output
└── Output: /chatmodes/ directory

PHASE 3: BUILD (Week 3)
├── Generate search index
├── Create metadata JSON
├── Build static website
└── Output: /website/public/

PHASE 4: DEPLOY (Week 3)
├── Deploy to GitLab Pages
├── Test one-click install
└── Launch!
```

---

## 💻 Implementation Guide

### Step 1: Clone Repositories

```bash
#!/bin/bash
# scripts/download-all-repos.sh

REPOS=(
  "obra/superpowers"
  "anthropics/skills"
  "dfinke/awesome-copilot-chatmodes"
  "Code-and-Sorts/awesome-copilot-instructions"
  "BehiSecc/awesome-claude-skills"
  "travisvn/awesome-claude-skills"
  "alirezarezvani/claude-skills"
  "mrgoonie/claudekit-skills"
  "alirezarezvani/claude-code-skill-factory"
  "simonw/claude-skills"
  "github/awesome-copilot"
)

DOWNLOAD_DIR="./downloaded-repos"

echo "📥 Downloading all repositories..."

for repo in "${REPOS[@]}"; do
  echo ""
  echo "Cloning $repo..."

  owner=$(echo $repo | cut -d'/' -f1)
  name=$(echo $repo | cut -d'/' -f2)

  git clone --depth 1 "https://github.com/$repo" \
    "$DOWNLOAD_DIR/$owner/$name"

  echo "✅ $repo downloaded"
done

echo ""
echo "✨ All repositories downloaded to $DOWNLOAD_DIR"
```

### Step 2: Extract Skills

```bash
#!/bin/bash
# scripts/extract-skills.sh

echo "📁 Extracting skills from repositories..."

# Extract from obra/superpowers
echo "Processing obra/superpowers..."
find ./downloaded-repos/obra/superpowers/skills -name "SKILL.md" | while read skill; do
  dir=$(dirname "$skill")
  name=$(basename "$dir")
  cp -r "$dir" "./downloaded-skills/claude/$name"
  echo "  ✓ $name"
done

# Extract from anthropics/skills
echo "Processing anthropics/skills..."
find ./downloaded-repos/anthropics/skills/example-skills -name "SKILL.md" | while read skill; do
  dir=$(dirname "$skill")
  name=$(basename "$dir")
  cp -r "$dir" "./downloaded-skills/claude/$name"
  echo "  ✓ $name"
done

# Copy existing chatmodes
echo "Processing dfinke/awesome-copilot-chatmodes..."
cp ./downloaded-repos/dfinke/awesome-copilot-chatmodes/chatmodes/*.chatmode.md \
   ./downloaded-skills/chatmode/
echo "  ✓ Chatmodes copied"

echo "Processing Code-and-Sorts/awesome-copilot-instructions..."
cp ./downloaded-repos/Code-and-Sorts/awesome-copilot-instructions/.github/chatmodes/*.chatmode.md \
   ./downloaded-skills/chatmode/ 2>/dev/null || true
echo "  ✓ Chatmodes copied"

echo ""
echo "✨ All skills extracted"
```

### Step 3: Convert to Chatmode

```bash
#!/bin/bash
# scripts/convert-all.sh

echo "🔄 Converting Claude skills to chatmode format..."

# Convert all Claude skills
for skill_dir in ./downloaded-skills/claude/*; do
  if [ -d "$skill_dir" ]; then
    name=$(basename "$skill_dir")
    echo "Converting $name..."

    npm run convert -- "$skill_dir" \
      --output "./chatmodes/$name.chatmode.md" \
      --validate
  fi
done

# Copy pre-existing chatmodes
echo "📋 Copying existing chatmodes..."
cp ./downloaded-skills/chatmode/*.chatmode.md ./chatmodes/

echo ""
echo "✨ Conversion complete!"
echo "📊 Total chatmodes: $(ls -1 ./chatmodes/*.chatmode.md | wc -l)"
```

### Step 4: Build Website

```bash
#!/bin/bash
# scripts/build-website.sh

echo "🏗️ Building website..."

# Generate search index
echo "Generating search index..."
npm run build:index

# Copy chatmodes to public
echo "Copying chatmodes to public..."
mkdir -p website/public/chatmodes
cp chatmodes/*.chatmode.md website/public/chatmodes/

# Generate individual JSON files
echo "Generating metadata..."
npm run build:metadata

# Build static site
echo "Building static site..."
npm run build:website

echo ""
echo "✨ Website built!"
echo "📁 Output: website/public/"
```

### Step 5: Deploy

```bash
#!/bin/bash
# scripts/deploy.sh

echo "🚀 Deploying to GitLab Pages..."

# Commit and push
git add .
git commit -m "Deploy chatmode library"
git push origin main

echo ""
echo "✅ Deployed!"
echo "🌐 Site: https://username.gitlab.io/copilot-chatmodes"
```

---

## 📦 Project Structure

```
copilot-chatmodes/
│
├── scripts/
│   ├── download-all-repos.sh       # Step 1
│   ├── extract-skills.sh           # Step 2
│   ├── convert-all.sh              # Step 3
│   ├── build-website.sh            # Step 4
│   └── deploy.sh                   # Step 5
│
├── tools/
│   ├── download-repos.ts           # Repository downloader
│   ├── chatmode-converter.ts      # Claude → Chatmode converter
│   ├── indexer.ts                 # Search index builder
│   └── validator.ts               # Chatmode validator
│
├── downloaded-repos/              # Cloned repositories
│   ├── obra/
│   ├── anthropics/
│   ├── dfinke/
│   └── ...
│
├── downloaded-skills/             # Extracted skills
│   ├── claude/                    # Claude format
│   └── chatmode/                  # Already chatmode
│
├── chatmodes/                     # Converted chatmodes
│   ├── test-driven-development.chatmode.md
│   ├── systematic-debugging.chatmode.md
│   └── ...
│
├── website/
│   ├── src/
│   │   ├── index.html
│   │   ├── styles/
│   │   ├── scripts/
│   │   │   ├── app.ts
│   │   │   ├── installer.ts
│   │   │   └── github-installer.ts
│   │   └── components/
│   │       ├── chatmode-display.ts
│   │       └── chatmode-list.ts
│   │
│   └── public/                    # Built site
│       ├── index.html
│       ├── styles/
│       ├── scripts/
│       ├── chatmodes/            # All .chatmode.md files
│       └── data/
│           └── chatmodes.json    # Search index
│
├── .gitlab-ci.yml
├── package.json
└── README.md
```

---

## 🎯 Key Features

### 1. Smart Conversion

- Detects Claude skill format
- Transforms to chatmode persona
- Infers required tools
- Generates proper frontmatter

### 2. One-Click Install

- Direct download
- Copy install command
- GitHub PR creation
- Multiple install methods

### 3. Native Display

- Shows chatmode file as-is
- Syntax highlighting
- No "converted from" language
- Focus on what it does

### 4. Search & Filter

- Full-text search
- Category filtering
- Tool filtering
- Fast results

---

## 📈 Success Metrics

**Target**: 50+ high-quality chatmodes

| Metric              | Target | Status |
| ------------------- | ------ | ------ |
| Total chatmodes     | 50+    | 🎯     |
| P0 repos downloaded | 4/4    | ✅     |
| Conversion accuracy | >90%   | 🎯     |
| Website deployed    | Yes    | 🎯     |
| Install working     | Yes    | 🎯     |

---

## 🚀 Quick Start

```bash
# Clone this repo
git clone https://gitlab.com/username/copilot-chatmodes
cd copilot-chatmodes

# Install dependencies
npm install

# Run complete pipeline
./scripts/download-all-repos.sh
./scripts/extract-skills.sh
./scripts/convert-all.sh
./scripts/build-website.sh

# Deploy
./scripts/deploy.sh
```

---

## 📚 Additional Resources

### Documentation

- [Chatmode Format Spec](https://code.visualstudio.com/docs/copilot/customization/custom-chat-modes)
- [Conversion Guide](./chatmode-conversion-plan.md)
- [Installer Guide](./chatmode-installer-frontend.md)

### Example Chatmodes

- [dfinke's chatmodes](https://github.com/dfinke/awesome-copilot-chatmodes)
- [GitHub awesome-copilot](https://github.com/github/awesome-copilot)

### Tools

- [VSCode Copilot](https://code.visualstudio.com/docs/copilot)
- [GitHub Copilot Docs](https://docs.github.com/copilot)

---

## 🤝 Contributing

Add new chatmodes:

1. Create `.chatmode.md` file
2. Follow format spec
3. Test in VS Code
4. Submit PR

---

## 📄 License

MIT License - See LICENSE file

---

**Ready to build!** This plan covers everything from downloading repositories to deploying a full chatmode library with one-click installation.
