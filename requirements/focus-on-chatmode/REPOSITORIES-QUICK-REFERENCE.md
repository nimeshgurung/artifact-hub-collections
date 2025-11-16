# Quick Reference: Repositories & Download Commands

**One-page reference for all source repositories**

---

## 📋 Complete Repository List with URLs

### Tier 1: Must Download (P0)

```bash
# 1. obra/superpowers (20+ skills, MIT)
git clone --depth 1 https://github.com/obra/superpowers

# 2. anthropics/skills (12 skills, Apache 2.0)
git clone --depth 1 https://github.com/anthropics/skills

# 3. dfinke/awesome-copilot-chatmodes (10+ chatmodes, already in format!)
git clone --depth 1 https://github.com/dfinke/awesome-copilot-chatmodes

# 4. Code-and-Sorts/awesome-copilot-instructions (15+ items, already in format!)
git clone --depth 1 https://github.com/Code-and-Sorts/awesome-copilot-instructions
```

### Tier 2: Should Download (P1)

```bash
# 5. BehiSecc/awesome-claude-skills (20+ skills, Various licenses)
git clone --depth 1 https://github.com/BehiSecc/awesome-claude-skills

# 6. travisvn/awesome-claude-skills (Directory)
git clone --depth 1 https://github.com/travisvn/awesome-claude-skills

# 7. alirezarezvani/claude-skills (42 skills, MIT)
git clone --depth 1 https://github.com/alirezarezvani/claude-skills

# 8. mrgoonie/claudekit-skills (10+ skills, MIT)
git clone --depth 1 https://github.com/mrgoonie/claudekit-skills
```

### Tier 3: Nice to Have (P2)

```bash
# 9. alirezarezvani/claude-code-skill-factory (Generators, MIT)
git clone --depth 1 https://github.com/alirezarezvani/claude-code-skill-factory

# 10. simonw/claude-skills (Archive, Reference only)
git clone --depth 1 https://github.com/simonw/claude-skills

# 11. github/awesome-copilot (80+ examples, MIT)
git clone --depth 1 https://github.com/github/awesome-copilot
```

---

## 🎯 One-Command Download All

```bash
#!/bin/bash
# download-all.sh - Download all repositories at once

mkdir -p repos && cd repos

# P0 repositories
git clone --depth 1 https://github.com/obra/superpowers &
git clone --depth 1 https://github.com/anthropics/skills &
git clone --depth 1 https://github.com/dfinke/awesome-copilot-chatmodes &
git clone --depth 1 https://github.com/Code-and-Sorts/awesome-copilot-instructions &

# P1 repositories
git clone --depth 1 https://github.com/BehiSecc/awesome-claude-skills &
git clone --depth 1 https://github.com/travisvn/awesome-claude-skills &
git clone --depth 1 https://github.com/alirezarezvani/claude-skills &
git clone --depth 1 https://github.com/mrgoonie/claudekit-skills &

# P2 repositories
git clone --depth 1 https://github.com/alirezarezvani/claude-code-skill-factory &
git clone --depth 1 https://github.com/simonw/claude-skills &
git clone --depth 1 https://github.com/github/awesome-copilot &

wait
echo "✅ All repositories downloaded to ./repos/"
```

---

## 📊 Repository Statistics

| Repository                                  | Stars | Files         | Size   | Last Updated |
| ------------------------------------------- | ----- | ------------- | ------ | ------------ |
| obra/superpowers                            | ~500  | 20+ skills    | ~2MB   | Active       |
| anthropics/skills                           | ~1000 | 12 skills     | ~5MB   | Active       |
| dfinke/awesome-copilot-chatmodes            | ~100  | 10+ chatmodes | ~1MB   | Active       |
| Code-and-Sorts/awesome-copilot-instructions | ~50   | 15+ files     | ~500KB | Active       |
| BehiSecc/awesome-claude-skills              | ~100  | 20+ skills    | ~3MB   | Active       |
| travisvn/awesome-claude-skills              | ~300  | Directory     | ~1MB   | Active       |
| alirezarezvani/claude-skills                | ~50   | 42 skills     | ~10MB  | Active       |
| mrgoonie/claudekit-skills                   | ~30   | 10+ skills    | ~2MB   | Active       |
| alirezarezvani/claude-code-skill-factory    | ~50   | Generators    | ~5MB   | Active       |
| simonw/claude-skills                        | ~200  | Archive       | ~1MB   | Inactive     |
| github/awesome-copilot                      | ~500  | 80+ files     | ~3MB   | Active       |

---

## 📁 Where to Find Skills in Each Repo

### obra/superpowers

```
skills/
├── testing/
│   ├── test-driven-development/SKILL.md
│   ├── condition-based-waiting/SKILL.md
│   └── testing-anti-patterns/SKILL.md
├── debugging/
│   ├── systematic-debugging/SKILL.md
│   ├── root-cause-tracing/SKILL.md
│   ├── verification-before-completion/SKILL.md
│   └── defense-in-depth/SKILL.md
├── collaboration/
│   ├── brainstorming/SKILL.md
│   ├── writing-plans/SKILL.md
│   ├── executing-plans/SKILL.md
│   ├── requesting-code-review/SKILL.md
│   ├── receiving-code-review/SKILL.md
│   ├── using-git-worktrees/SKILL.md
│   └── ...more
└── meta/
    ├── writing-skills/SKILL.md
    └── sharing-skills/SKILL.md
```

### anthropics/skills

```
example-skills/
├── algorithmic-art/SKILL.md
├── canvas-design/SKILL.md
├── webapp-testing/SKILL.md
├── mcp-server/SKILL.md
├── skill-creator/SKILL.md
└── ...more
```

### dfinke/awesome-copilot-chatmodes

```
chatmodes/
├── clean-code-refactor.chatmode.md        ← Already chatmode!
├── compliance-checker.chatmode.md
├── cybersecurity.chatmode.md
├── dashboard-designer.chatmode.md
├── playwright-tester.chatmode.md
└── ...more
```

### Code-and-Sorts/awesome-copilot-instructions

```
.github/
├── instructions/
│   ├── angular.instructions.md
│   ├── azure-devops-pipelines.instructions.md
│   └── ...more
├── prompts/
│   ├── create-github-pull-request.prompt.md
│   └── ...more
└── chatmodes/
    ├── expert-cpp-software-engineer.chatmode.md  ← Already chatmode!
    └── ...more
```

### BehiSecc/awesome-claude-skills

```
skills/                                    # Individual repos
├── claude-epub-skill/
├── git-pushing/
├── review-implementing/
├── test-fixing/
├── meeting-insights-analyzer/
└── ...more
```

---

## 🔍 Quick Stats by Type

### Claude Skills (Need Conversion)

- **obra/superpowers**: 20 skills
- **anthropics/skills**: 12 skills
- **BehiSecc/awesome-claude-skills**: 20 skills
- **alirezarezvani/claude-skills**: 42 skills
- **mrgoonie/claudekit-skills**: 10 skills
- **Total**: ~104 Claude skills to convert

### Already Chatmode Format (Use As-Is)

- **dfinke/awesome-copilot-chatmodes**: 10 chatmodes
- **Code-and-Sorts**: 15 items
- **Total**: ~25 ready-to-use chatmodes

### Grand Total

**~129 items** across all repositories

---

## ⚡ Fastest Path to 50 Chatmodes

### Step 1: Download P0 Only (5 minutes)

```bash
git clone --depth 1 https://github.com/obra/superpowers &
git clone --depth 1 https://github.com/anthropics/skills &
git clone --depth 1 https://github.com/dfinke/awesome-copilot-chatmodes &
git clone --depth 1 https://github.com/Code-and-Sorts/awesome-copilot-instructions &
wait
```

**Result**: Access to 57 items (32 Claude + 25 chatmode)

### Step 2: Copy Existing Chatmodes (2 minutes)

```bash
cp dfinke/awesome-copilot-chatmodes/chatmodes/*.chatmode.md ./chatmodes/
cp Code-and-Sorts/awesome-copilot-instructions/.github/chatmodes/*.chatmode.md ./chatmodes/
```

**Result**: 25 chatmodes ready immediately

### Step 3: Convert Top 25 Claude Skills (30 minutes)

```bash
# Convert top skills from obra/superpowers
npm run convert -- obra/superpowers/skills/testing/test-driven-development
npm run convert -- obra/superpowers/skills/debugging/systematic-debugging
# ... 23 more
```

**Result**: 50 chatmodes total (25 + 25)

**Total Time**: ~40 minutes to first 50 chatmodes

---

## 📥 Download Commands by Priority

### Critical (Do First)

```bash
# These 4 repos give you 57 items
git clone --depth 1 https://github.com/obra/superpowers
git clone --depth 1 https://github.com/anthropics/skills
git clone --depth 1 https://github.com/dfinke/awesome-copilot-chatmodes
git clone --depth 1 https://github.com/Code-and-Sorts/awesome-copilot-instructions
```

### Important (Do Second)

```bash
# These add 72 more items
git clone --depth 1 https://github.com/BehiSecc/awesome-claude-skills
git clone --depth 1 https://github.com/alirezarezvani/claude-skills
git clone --depth 1 https://github.com/mrgoonie/claudekit-skills
```

### Optional (Do Last)

```bash
# These add tools and references
git clone --depth 1 https://github.com/alirezarezvani/claude-code-skill-factory
git clone --depth 1 https://github.com/simonw/claude-skills
git clone --depth 1 https://github.com/github/awesome-copilot
```

---

## 🎯 Recommended Extraction Order

### Phase 1: Get the Best First (Day 1)

1. ✅ Copy existing chatmodes from dfinke (10 files)
2. ✅ Copy existing chatmodes from Code-and-Sorts (15 files)
3. ✅ Convert obra/superpowers testing skills (3 skills)
4. ✅ Convert obra/superpowers debugging skills (4 skills)
5. ✅ Convert obra/superpowers collaboration skills (9 skills)

**Result**: 41 chatmodes

### Phase 2: Fill Gaps (Day 2)

1. ✅ Convert anthropics/skills examples (12 skills)
2. ✅ Pick top 10 from BehiSecc
3. ✅ Pick top 5 from alirezarezvani

**Result**: 68 chatmodes

### Phase 3: Polish & Deploy (Day 3)

1. ✅ Validate all chatmodes
2. ✅ Build website
3. ✅ Deploy to GitLab Pages

**Result**: Production-ready library

---

## 💡 Pro Tips

### Tip 1: Use Parallel Downloads

```bash
# Download all P0 repos simultaneously
git clone --depth 1 https://github.com/obra/superpowers &
git clone --depth 1 https://github.com/anthropics/skills &
git clone --depth 1 https://github.com/dfinke/awesome-copilot-chatmodes &
git clone --depth 1 https://github.com/Code-and-Sorts/awesome-copilot-instructions &
wait
```

### Tip 2: Extract Just What You Need

```bash
# Don't copy entire repos, just the skills
find ./repos/obra/superpowers/skills -name "SKILL.md" -exec dirname {} \; | \
  xargs -I {} cp -r {} ./extracted-skills/
```

### Tip 3: Batch Convert

```bash
# Convert all skills in one command
find ./extracted-skills -name "SKILL.md" -exec dirname {} \; | \
  xargs -I {} npm run convert -- {}
```

---

## 📊 Expected Results

After downloading and converting:

| Category             | Count   | Source                  |
| -------------------- | ------- | ----------------------- |
| Development Workflow | 15      | obra/superpowers        |
| Testing              | 8       | obra/superpowers        |
| Debugging            | 6       | obra/superpowers        |
| Collaboration        | 12      | obra/superpowers        |
| Creative             | 5       | anthropics/skills       |
| Technical            | 8       | anthropics/skills       |
| Pre-existing         | 25      | dfinke + Code-and-Sorts |
| Community            | 20+     | Various                 |
| **TOTAL**            | **99+** | All sources             |

---

## 🚀 Ready Commands

Copy and paste these to get started immediately:

```bash
# Setup
mkdir copilot-chatmodes && cd copilot-chatmodes
mkdir -p repos extracted-skills chatmodes

# Download P0 (Essential)
cd repos
git clone --depth 1 https://github.com/obra/superpowers &
git clone --depth 1 https://github.com/anthropics/skills &
git clone --depth 1 https://github.com/dfinke/awesome-copilot-chatmodes &
git clone --depth 1 https://github.com/Code-and-Sorts/awesome-copilot-instructions &
wait
cd ..

# Copy ready chatmodes
cp repos/dfinke/awesome-copilot-chatmodes/chatmodes/*.chatmode.md chatmodes/
cp repos/Code-and-Sorts/awesome-copilot-instructions/.github/chatmodes/*.chatmode.md chatmodes/ 2>/dev/null || true

# Extract Claude skills
find repos/obra/superpowers/skills -name "SKILL.md" -exec dirname {} \; | \
  xargs -I {} cp -r {} extracted-skills/
find repos/anthropics/skills/example-skills -name "SKILL.md" -exec dirname {} \; | \
  xargs -I {} cp -r {} extracted-skills/

# Count results
echo "Ready chatmodes: $(ls chatmodes/*.chatmode.md 2>/dev/null | wc -l)"
echo "Claude skills: $(ls -d extracted-skills/* 2>/dev/null | wc -l)"

# Next: Convert extracted-skills to chatmodes
# See: chatmode-conversion-plan.md
```

---

**Result**: You now have all source repositories downloaded and skills extracted. Ready to convert!

**Next Steps**:

1. Install conversion tools (see chatmode-conversion-plan.md)
2. Run batch conversion
3. Build website
4. Deploy!
