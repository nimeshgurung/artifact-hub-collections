# Chatmode Pipeline Overview

This repository now ships an end-to-end workflow for converting Claude skills into GitHub Copilot chatmodes, validating the output, and powering the explorer UI.

## Conversion Flow

1. **Repository ingestion** – `scripts/index.ts` clones the priority sources listed in the focus-on-chatmode requirements (`P0` and `P1` tiers by default). Set `CHATMODE_SKIP_DOWNLOAD=1` to reuse previously downloaded skills.
2. **Extraction** – Skills are copied into `skills/raw/<owner>/<repo>/…`, preserving their upstream directory layout.
3. **Chatmode conversion** – Each `SKILL.md` is processed by `@chatmode/tools-converter`. The converter now emits:
   - `<chatmode-id>.chatmode.md` (VS Code custom mode markdown)
   - `metadata.json` (normalized metadata compatible with the explorer and API consumers)
   Validation leverages `@chatmode/validation` to guarantee frontmatter constraints and schema compliance.
4. **Indexing** – `@chatmode/indexer` aggregates the generated chatmodes into `chatmodes/index.json`, which is consumed by the frontend.

Running the full pipeline:

```bash
pnpm install
pnpm --filter @chatmode/scripts generate  # executes scripts/index.ts
```

The command produces:

- `chatmodes/examples/*` – converted pilot skills packaged as chatmodes.
- `chatmodes/generated/*` – chatmodes converted from downloaded repositories.
- `chatmodes/index.json` – aggregated index used by the explorer.

## Frontend Integration

The explorer has been refactored to load `chatmodes/index.json` at runtime and lazy-fetch individual chatmode markdown files when selected. Key behaviours:

- Search, tag filters, and difficulty filters are computed on-the-fly from the indexed metadata.
- Selecting a chatmode previews the markdown, shows model/tools metadata, and surfaces install helpers:
  - Quick download (browser blob download)
  - Copy-to-clipboard curl command
  - GitHub PR shortcut for `.github/chatmodes/`
  - Raw view link
- `frontend/public/chatmodes/` contains a sample index and markdown file so the UI works before running the converter. The pipeline overwrites these samples with real data.

## Validation & Testing

- `@chatmode/validation` now exposes chatmode frontmatter + metadata schemas (`chatmodeSchema.ts`).
- Converter, indexer, and validation packages each include Vitest suites.
- `pnpm --filter <package> lint` and `pnpm --filter <package> test` verify changes.

## Maintenance Tips

- Add new repositories by extending `CLAUDE_REPOSITORIES` in `scripts/index.ts` and re-running the pipeline.
- Use `CHATMODE_SKIP_DOWNLOAD=1 pnpm --filter @chatmode/scripts generate` to reconvert existing raw skills without cloning.
- The frontend automatically refreshes when `chatmodes/index.json` updates; no additional bundler configuration is required.








