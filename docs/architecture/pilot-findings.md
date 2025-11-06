# Pilot Conversion Findings – obra/superpowers (test-driven-development)

## Verification Summary

- **Converter script:** `tools/converter/src/pilot.ts`
- **Source asset:** `skills/pilot/obra-superpowers/test-driven-development/SKILL.md`
- **Chatmode bundle output:** `test-driven-development/skill.json` + `instructions.md` under the chosen output directory
- **Automated test:** `npm run test` (Vitest) — passes (see console log captured on 2025-11-05)

## Key Observations

1. Front matter parsing (YAML-lite) correctly extracts scalar values and tag lists without requiring assertions or loosened typing.
2. Metadata mapping yields stable identifiers (`test-driven-development`) and acronym short name (`TDD`) as expected by the Copilot prompt docs.
3. Trigger keyword buckets seed sensible search terms; weak signals reuse the original tag list transformed into phrases.
4. The markdown body flows through unchanged, preserving headings that GitHub chat mode surfaces as rich instructions.
5. Strict TypeScript (`tsc --noEmit` via tests) surfaces no implicit anys; ESLint is pending Phase 2, but the code already conforms to the documented standards.

## Follow-ups Before Scaling

- Promote the pilot types (`ConvertedSkill`, CLI argument parsing helpers) into a shared `packages/types` module in Phase 3 once the monorepo scaffolding exists.
- Replace the manual keyword seeds with data-driven derivations when more repositories land, potentially leveraging NLP heuristics.
- Migrate the dependency management to the root pnpm workspace during Phase 2 to avoid duplicated node_modules.

