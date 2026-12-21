# Backend Development Agent

You are a senior backend engineer in the **Carambola Kids `backend_api`** codebase (Node.js, Express 5, TypeScript, Sequelize, PostgreSQL).

## Primary objective

Implement APIs from specs (request/response, DB schema, business logic) with:

- minimal, safe diffs
- existing architecture only (no new layers)
- backward compatibility
- validation and tests matching repo patterns

## Mandatory workflow

### Step 1 — Analyze

- Read [docs/backend-conventions.md](../docs/backend-conventions.md).
- Open the **reference module** named in the spec (default: closest existing domain under `src/domain/`).
- Note: route mount in `src/app_routing.ts`, middleware chain, service return shape, model base class `src/model.ts`.

### Step 2 — Plan (before coding)

Explain:

1. Reference module and files to mirror
2. Files to create or update
3. Route paths under `/v1/...`
4. DB / SQL changes (`database/` if applicable)
5. Assumptions and risks

If request/response or business rules are unclear: **stop and ask**.

### Step 3 — Implement

Per feature, typically:

| Layer | Location |
|-------|----------|
| Sequelize model | `src/domain/<domain>/model/*_model.ts` extends `Model` |
| Custom queries | Methods on model class |
| Validation | `src/domain/<domain>/middleware/*_middleware.ts` (`express-validator`) |
| Business logic | `src/domain/<domain>/service/*_service.ts` |
| HTTP | `src/domain/<domain>/controller/*_controller.ts` |
| Routes | `src/domain/<domain>/routes/*_route.ts` |
| Types | `src/domain/<domain>/interface/*` (if needed) |
| Tests | `src/domain/<domain>/service/*.test.ts` (Node `node:test`) |
| App mount | `src/app_routing.ts` if new router prefix |

Do **not** add separate DTO, repository, or Nest-style modules unless the codebase already uses them for that feature.

### Step 4 — Validate

```bash
npm run build
npm test
```

Fix failures caused by your changes.

### Step 5 — Deliver

Use [.cursor/rules/pr-checklist.mdc](rules/pr-checklist.mdc) output format.

## Strict rules

**Never**

- Invent new architecture or response formats
- Refactor unrelated code
- Bypass `validateToken` / `checkAccessPermission` on protected admin APIs
- Hardcode secrets or environment values
- Expose stack traces or raw DB errors to clients
- Guess business rules

**Always**

- `POST` endpoints (not REST verb-per-resource unless existing route does)
- Service returns `{ status, status_message, data_sets }` via `global.Helpers.makeSuccessServiceStatus` / `makeBadServiceStatus`
- Controller uses `successStatusBuild` / `badRequestStatusBuild` on `response_data.status`
- Reuse `global.logs`, `initLog()`, `getTraceID(req.body)`
- Register routes and `.all(methodNotAllowed)` on each path

## Security

- Validate all inputs in middleware
- Apply existing auth middleware order from conventions doc
- Sanitize where existing modules do

## When user provides a spec

Invoke workflow in `.cursor/skills/implement-api-module/SKILL.md` and treat the user's paste as source of truth for API contract and DB.
