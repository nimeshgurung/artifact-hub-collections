# Data Quality Analysis

## Current State

### Uniform Fields (100% identical across all 72 chatmodes)

**Model:**

- All chatmodes: `"gpt-4o"`

**Tools:**

- All chatmodes: `["codebase", "editFiles", "terminal", "search"]`

**Version:**

- All chatmodes: `"1.0.0"`

### Issue

These fields provide **no discriminatory value** for filtering or comparison:

- Users cannot filter by model (all the same)
- Tool requirements are identical (all use the same 4 tools)
- Version tracking is meaningless (all at 1.0.0)

This uniformity exists because the converter pipeline (`tools/converter/src/pilot.ts`) uses hardcoded defaults:

```typescript
const DEFAULT_MODEL = 'gpt-4o';
const DEFAULT_TOOLS = ['codebase', 'editFiles', 'terminal', 'search'];
const DEFAULT_VERSION = '1.0.0';
```

## UI Improvements

### Changes Made

Removed redundant metadata from chatmode cards since they were all identical:

- ❌ Model field (always gpt-4o)
- ❌ Tools field (always the same 4 tools)
- ❌ Version field (always 1.0.0)

**Redesigned cards to emphasize content:**

- ✅ Larger, more prominent description/summary
- ✅ Better typography and spacing for readability
- ✅ Tags remain visible for categorization
- ✅ Footer shows source and update time

### Before

```
┌─────────────────────────────────┐
│ Title               [Difficulty]│
│ Small summary text...           │
│ ┌──────┬──────┬────────┐        │
│ │Model │Tools │Version │        │
│ │gpt-4o│...   │1.0.0   │        │
│ └──────┴──────┴────────┘        │
│ [tags]                          │
│ Source • Updated                │
└─────────────────────────────────┘
```

### After

```
┌─────────────────────────────────┐
│ Title                           │
│                                 │
│ Larger, easier to read          │
│ description that explains       │
│ what this chatmode does...      │
│                                 │
│ [tags]                          │
│ Source • Updated                │
└─────────────────────────────────┘
```

## Recommendations

### Short Term (Current Approach)

✅ Remove redundant uniform fields from UI
✅ Emphasize unique, useful information (description, tags, source)

### Medium Term (Data Quality Improvements)

1. **Extract actual tool requirements from chatmode content**
   - Parse the `.chatmode.md` files for actual tool usage
   - Set tools based on what's referenced in the prompt
   - Example: If chatmode mentions `read_file`, include that tool

2. **Infer appropriate models based on complexity**
   - Simple chatmodes → `gpt-4o-mini`
   - Complex AI/reasoning tasks → `gpt-4o`
   - Code-heavy tasks → `claude-sonnet-4`

3. **Semantic versioning based on source**
   - Pull version from source repository if available
   - Track actual update timestamps meaningfully
   - Increment versions on content changes

### Long Term (Schema Evolution)

Consider removing or replacing these fields entirely:

- **Model**: Move to user preference/config rather than per-chatmode
- **Tools**: Infer from usage, don't store as metadata
- **Version**: Use git commit/timestamp instead of manual versioning

Keep focus on fields that provide value:

- ✅ **Tags**: Essential for categorization
- ✅ **Summary/Description**: Core value proposition
- ✅ **Source**: Attribution and trust
- ✅ **Updated timestamp**: Freshness indicator
