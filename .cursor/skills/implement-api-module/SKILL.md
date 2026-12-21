---
name: implement-api-module
description: Implement or extend backend APIs from a written spec (request/response, DB schema, business logic). Use when the user shares API specs, asks to build a module, or references docs/templates/api-spec-template.md.
---

# Implement API module from spec

## When to use

- User provides API request/response, DB schema, and business rules
- User says "implement module", "build API", or pastes `docs/templates/api-spec-template.md`
- User references `docs/examples/*`

## Prerequisites

Before writing code, confirm the spec includes:

- [ ] Route mount and full paths under `/v1`
- [ ] Request JSON per endpoint
- [ ] Success/error response shape (or "same as reference endpoint X")
- [ ] Table/columns/constraints
- [ ] Business rules (numbered)
- [ ] Reference module name

If missing: **ask once** with a short checklist; do not guess IDs, auth, or delete behavior.

## Workflow

### 1. Read conventions

- [docs/backend-conventions.md](../../../docs/backend-conventions.md)
- [AGENTS.md](../../../AGENTS.md)
- [.cursor/agents.md](../../agents.md)

### 2. Open reference module

In `src/domain/<reference>/` read:

- `routes/*_route.ts` — middleware order, path names
- `middleware/*` — validation for similar endpoints
- `service/*` — `makeSuccessServiceStatus`, list pagination, upsert by `*_unique_id`
- `model/*` — Sequelize schema and query helpers
- `controller/*` — logging and response mapping
- `*.test.ts` if present

### 3. Post implementation plan

Reply with:

1. Reference module and why
2. File list (create/update)
3. Endpoints table (method, `/v1/...` path)
4. DB changes
5. Assumptions / open questions

Wait for user confirmation only if they asked for approval; otherwise proceed after plan.

### 4. Implement (order)

1. SQL in `database/` if DDL provided
2. Model (+ associations if spec requires)
3. Middleware validation rules
4. Service methods
5. Controller handlers
6. Route entries + `methodNotAllowed`
7. `app_routing.ts` only if new router export
8. Tests colocated with service (or middleware for validation-heavy rules)

### 5. Validate

```bash
npm run build
npm test
```

Report command output in final summary.

### 6. Complete

Output using [.cursor/rules/pr-checklist.mdc](../../rules/pr-checklist.mdc).

## Hard constraints

- POST endpoints unless reference uses otherwise
- No new packages, no new architecture layers
- Service status object + Helper response builders only
- Protected routes: full auth middleware chain from reference
- Generic catch message in controllers
- Copy `initLog` / `writelog` / `getTraceID` pattern

## Spec location

- Contract format (spreadsheet): [docs/contract-format.md](../../../docs/contract-format.md)
- Menu module example: [docs/examples/menu-module-prompt.md](../../../docs/examples/menu-module-prompt.md)
- DB dict + mapping example: [docs/examples/products-supplier-mapping-prompt.md](../../../docs/examples/products-supplier-mapping-prompt.md)
- Paste wrapper: [docs/templates/agent-wrapper.md](../../../docs/templates/agent-wrapper.md)
- Template: [docs/templates/api-spec-template.md](../../../docs/templates/api-spec-template.md)
