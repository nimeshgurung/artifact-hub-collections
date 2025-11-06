# TypeScript Standards – Scope Lock

This document enumerates the non-negotiable TypeScript rules that govern the Chatmode Skills Library. Every package (frontend, backend, tools, scripts) must inherit from these requirements before additional code lands on `main`.

## Language Level

- Target TypeScript `^5.4.0`; keep compiler and runtime dependencies in sync.
- Emit ECMAScript 2022 modules; rely on bundlers (Vite) or `ts-node` only for development tooling.

```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext"
  }
}
```

## Compiler Strictness

- Enable `strict`, `noImplicitAny`, `noImplicitThis`, `useUnknownInCatchVariables`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `noPropertyAccessFromIndexSignature`.
- Disallow *all* type assertions (`as`, angle-bracket syntax) and the `satisfies` operator for downcasting. Prefer explicit types or discriminated unions instead of asserting.
- Ban the `any` keyword entirely (enforced via ESLint `@typescript-eslint/no-explicit-any` set to `"error"`). Use `unknown` + type guards where uncertainty exists.
- Require explicit return types for exported functions and class members.
- For JSON imports and dynamic data, introduce parsing layers (Zod/Valibot) to narrow types rather than assertion.

## Module Boundaries

- Share cross-package types through `packages/types` with barrel exports. Consumers must not duplicate interfaces locally.
- DTO-style interfaces must remain immutable: use `Readonly` wrappers or `as const` value literals at declaration sites (no assertions later).
- Prefer `type` aliases over `interface` when representing unions or transforming generics; prefer `interface` when modelling objects meant for extension.

## Linting & Formatting

- Adopt `@typescript-eslint/eslint-plugin` with the following high-signal rules enabled:
  - `ban-ts-comment`: disallow suppressions.
  - `no-floating-promises`: enforce `await` or `.catch`.
  - `prefer-readonly`: mark fields as readonly when untouched.
  - `consistent-type-definitions`: require `type` for unions, `interface` for objects.

- Prettier: use default width `100`, single quotes, trailing commas `all`. All files must be formatted automatically on save (aligns with user workflow).

## Project Layout Expectations

- Root `tsconfig.base.json` exports composite project references for `frontend`, `backend`, `tools/*`, and `packages/*`.
- Each subproject has its own `tsconfig.json` that references the base config, declares its source/include paths, and opts into incremental builds.
- Distribute shared ESLint/TypeScript config via `packages/config/` if duplication appears.

## Testing & Tooling

- Standard test runner: Vitest (Node), configured for `dom` + `node` environments as needed.
- Enforce type safety in tests: no `any`, avoid casting mocks—prefer utility types (`Partial<T>`, `Pick<T, K>`) or dedicated test factories.
- Scripts under `scripts/` must compile with `ts-node --esm` or be pre-built with `tsx`; still subject to the same strict config.

## Approval Checklist

- [ ] `tsconfig.base.json` committed with settings above.
- [ ] ESLint configuration validates the banned constructs.
- [ ] Prettier config applied and automated via editor save or Git hooks.
- [ ] Pilot repository conversion obeys this document in first PR.

Once these items are complete and approved, subsequent phases can inherit without renegotiating strictness.

