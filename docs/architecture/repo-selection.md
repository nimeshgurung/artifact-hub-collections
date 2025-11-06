# Pilot Repository Selection

- **Selected Repository:** `obra/superpowers`
- **Source URL:** https://github.com/obra/superpowers
- **Skill Focus:** `testing/test-driven-development`
- **Rationale:**
  - MIT-licensed, development workflow oriented, aligns with Copilot test automation strengths.
  - Already documented in `requirements/tdd-skill-porting-example.md`, providing ground truth for validation.
  - Contains a single `SKILL.md` asset with clear front matter, simplifying the first conversion pipeline.
- **Success Criteria:**
  1. Converter produces a GitHub chat mode bundle with `skill.json` and `instructions.md` derived from the pilot asset without manual edits.
  2. Unit tests validate metadata mapping and Markdown body transfer.
  3. Verification log (`docs/architecture/pilot-findings.md`) records conversion outcome and issues.
- **Dependencies:** None beyond local TypeScript toolchain. Generalized monorepo tooling comes in Phase 2.

