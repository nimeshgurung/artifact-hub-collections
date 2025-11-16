# Chatmode Publishing Quick Start

## For Publishers

Want to make your chatmodes work with the Artifact Hub VSCode extension? Here's what you need:

## ✅ Checklist

### 1. Create `catalog.json`

Minimum required structure:

```json
{
  "version": "1.0.0",
  "catalog": {
    "id": "your-catalog-id",           // lowercase-with-hyphens
    "name": "Your Catalog Name",
    "description": "What your catalog provides",
    "author": {
      "name": "Your Name"
    },
    "repository": {
      "type": "gitlab",                 // or "github"
      "url": "https://gitlab.com/you/repo",
      "branch": "main"
    },
    "license": "MIT"
  },
  "artifacts": [...]
}
```

### 2. Add Chatmode Artifacts

For each chatmode:

```json
{
  "id": "my-chatmode",                  // lowercase-with-hyphens
  "type": "chatmode",
  "name": "Display Name",
  "description": "What it does (1-500 chars)",
  "path": "chatmodes/my-chatmode.chatmode.md",
  "version": "1.0.0",                   // semver (X.Y.Z)
  "category": "Development",
  "tags": ["typescript", "coding"],     // at least 1 tag
  "dependencies": []
}
```

### 3. Create `.chatmode.md` Files

**Required frontmatter format:**

```yaml
---
description: "Brief description (under 100 chars)"
tools: ["edit/editFile", "search", "runCommands"]
model: GPT-4o
---
# Chatmode Title

Your instructions here...
```

**IMPORTANT - Use exact tool names:**
- ✅ `"edit/editFile"` (singular!)
- ✅ `"search"`
- ✅ `"runCommands"`
- ❌ NOT `"editFiles"`, `"codebase"`, or `"terminal"`

**IMPORTANT - Model format:**
- ✅ `GPT-4o` (uppercase)
- ❌ NOT `gpt-4o`

### 4. Add Supporting Files (Optional)

If your chatmode uses scripts or references:

```
repo/
└── chatmodes/
    ├── my-chatmode.chatmode.md
    └── my-chatmode/
        ├── scripts/
        │   └── tool.py
        └── references/
            └── guide.md
```

Then add to your artifact:

```json
{
  "id": "my-chatmode",
  "supportingFiles": [
    "chatmodes/my-chatmode/scripts/tool.py",
    "chatmodes/my-chatmode/references/guide.md"
  ]
}
```

### 5. Make Repository Public

Ensure your repository and files are publicly accessible:

- GitLab: `https://gitlab.com/you/repo/-/raw/main/catalog.json`
- GitHub: `https://raw.githubusercontent.com/you/repo/main/catalog.json`

### 6. Validate Your Catalog

```bash
# Install validation tool
git clone https://gitlab.com/ai8994945/chatmode.git
cd chatmode
pnpm install

# Validate your catalog
pnpm run validate https://your-url.com/catalog.json
```

Or validate locally:

```bash
pnpm run validate /path/to/your/catalog.json
```

## Common Mistakes

### ❌ Wrong Tool Names

```yaml
# WRONG
tools:
  - codebase
  - editFiles
  - terminal

# CORRECT
tools: ["edit/editFile", "search", "runCommands"]
```

### ❌ Wrong Array Format

```yaml
# WRONG - YAML list format
tools:
  - edit/editFile
  - search

# CORRECT - Inline array
tools: ["edit/editFile", "search", "runCommands"]
```

### ❌ Wrong Model Format

```yaml
# WRONG
model: gpt-4o

# CORRECT
model: GPT-4o
```

### ❌ Invalid IDs

```json
// WRONG
"id": "My_Chatmode"      // No uppercase or underscores
"id": "my chatmode"      // No spaces
"id": "my.chatmode"      // No dots

// CORRECT
"id": "my-chatmode"      // lowercase and hyphens only
```

### ❌ Invalid Versions

```json
// WRONG
"version": "1.0"         // Must be X.Y.Z
"version": "v1.0.0"      // No 'v' prefix
"version": "1.0.0-beta"  // No pre-release tags

// CORRECT
"version": "1.0.0"       // Exactly X.Y.Z
```

## Validation Results

### ✅ Valid Catalog

```
✅ VALID - Catalog passes all validation checks!
```

Your catalog is ready to publish!

### ⚠️ Warnings Only

```
✅ VALID - Catalog passes all validation checks!
⚠️  Note: 15 warning(s) - review recommended but not required
```

Warnings are suggestions, not blockers. Common warnings:
- Files with "example" in name (fine if they're real examples, not placeholders)
- Files with "template" in name (fine if they're real templates)
- Lowercase model name (works but uppercase recommended)

### ❌ Errors

```
❌ INVALID - 3 error(s) must be fixed

   $.artifacts[5].id
   └─ Must contain only lowercase letters, numbers, and hyphens
```

Fix all errors before publishing.

## Testing Installation

Before publishing, test that your chatmode installs correctly:

1. Add your catalog URL to the extension
2. Search for your chatmode
3. Click Install
4. Verify:
   - Main `.chatmode.md` file created in `.github/chatmodes/`
   - Supporting files created in `.github/chatmodes/{id}/`
   - Relative paths work (scripts can be executed, references can be read)

## File Structure After Installation

Users will see this structure:

```
.github/chatmodes/
├── your-chatmode.chatmode.md           # Main chatmode
└── your-chatmode/                      # Supporting files
    ├── scripts/
    │   ├── tool.py
    │   └── requirements.txt
    └── references/
        └── guide.md
```

## Real-World Example

See our production catalog:
```
https://gitlab.com/ai8994945/chatmode/-/raw/main/copilot-catalog.json
```

71 chatmodes with 168 supporting files across 37 enhanced chatmodes.

## Schema Reference

Validate against our schema:
```
https://gitlab.com/ai8994945/chatmode/-/raw/main/docs/catalog-schema.json
```

## Full Documentation

- 📖 **Complete Guide**: `docs/PUBLISHING-GUIDE.md`
- 🔧 **Extension Integration**: `docs/EXTENSION-INTEGRATION.md`
- 📋 **JSON Schema**: `docs/catalog-schema.json`

## Questions?

Open an issue: https://gitlab.com/ai8994945/chatmode/-/issues




