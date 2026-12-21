# Developer workflow for Cursor Agent

This document explains how this repository is organized for AI-assisted API development, what each important file is for, and the exact steps developers should follow.

## Goal

Use Cursor Agent like a senior backend developer:

- Start from a clear API contract.
- Reuse the closest existing module.
- Follow the Express + Sequelize monolith architecture.
- Generate predictable code, tests, and PR summaries.
- Avoid redesigning the backend or inventing new patterns.

## High-level workflow

```text
API contract / spreadsheet
        |
        v
Clean implementation spec
        |
        v
Cursor Agent with implement-api-module skill
        |
        v
Code + tests + build verification
        |
        v
Developer review + PR
```

There are two supported ways to start:

1. **Direct implementation:** write a complete spec and ask Cursor Agent to implement it.
2. **Prompter workflow:** convert messy spreadsheet/API rows into a clean implementation prompt first.

Use direct implementation when the spec is already clean. Use the prompter when the input is incomplete, inconsistent, or copied from a spreadsheet.

## Repository structure for agent work

### Root files

| Path | Purpose |
|------|---------|
| `AGENTS.md` | Main entry point for Cursor Agent and developers. Start here. |
| `README.md` | General project setup and human-readable project overview. |
| `package.json` | Commands such as `npm run build`, `npm test`, and `npm run generate-prompt`. |
| `scripts/generate-prompt.mjs` | Optional CLI that turns JSON input into a Cursor implementation prompt. |

## `.cursor/` folder

The `.cursor/` folder contains agent behavior, reusable skills, and project rules. Developers usually read these files; Cursor Agent also uses them as guidance.

| Path | Purpose |
|------|---------|
| `.cursor/README.dev.md` | Short developer guide for AI-assisted API development. |
| `.cursor/agents.md` | Mandatory workflow for agents working in this repo. |
| `.cursor/rules/` | Always-on and scoped rules that guide Agent behavior. |
| `.cursor/skills/` | Reusable Agent skills for specific workflows. |

### Important rules

| Path | Purpose |
|------|---------|
| `.cursor/rules/architecture.mdc` | Defines the backend layers: route -> middleware -> controller -> service -> model. |
| `.cursor/rules/coding-standards.mdc` | Naming, style, API conventions, Sequelize conventions. |
| `.cursor/rules/security-rules.mdc` | Auth, validation, safe error handling, no secret logging. |
| `.cursor/rules/api-module.mdc` | File patterns for routes, controllers, services, models. |
| `.cursor/rules/testing-rules.mdc` | Test commands and test structure. |
| `.cursor/rules/pr-checklist.mdc` | Required final summary format after implementation. |
| `.cursor/rules/module-template.mdc` | Checklist for implementing a module from a spec. |

### Important skills

| Path | Purpose |
|------|---------|
| `.cursor/skills/implement-api-module/SKILL.md` | Main skill for building APIs from a written spec. |
| `.cursor/skills/generate-api-prompt/SKILL.md` | Optional skill for converting one contract row + DB dictionary into a clean implementation prompt. |

## `docs/` folder

The `docs/` folder is for human/team documentation and reusable prompt/spec assets.

| Path | Purpose |
|------|---------|
| `docs/README.md` | Map of all docs and where to find things. |
| `docs/developer-agent-workflow.md` | This team guide. |
| `docs/backend-conventions.md` | Backend implementation conventions and existing architecture patterns. |
| `docs/contract-format.md` | Explains the spreadsheet/API contract format used by the team. |

### `docs/templates/`

Templates are blank or reusable starting points.

| Path | Purpose |
|------|---------|
| `docs/templates/api-spec-template.md` | Empty API/module spec template. Copy this into `docs/specs/` for new work. |
| `docs/templates/agent-wrapper.md` | Standard message wrapper to paste into Cursor Agent before a module spec. |

### `docs/examples/`

Examples are filled, canonical references. Do not edit casually unless the project pattern changes.

| Path | Purpose |
|------|---------|
| `docs/examples/menu-module-prompt.md` | Multi-endpoint module example. Useful for menu/school-tab style APIs. |
| `docs/examples/products-supplier-mapping-prompt.md` | Example for DB dictionary + mapping-table APIs. |
| `docs/examples/supplier-master.md` | Implemented supplier reference under `src/domain/product`. |

### `docs/prompter/`

Prompter docs are optional. They help convert rough API rows into a clean implementation prompt.

| Path | Purpose |
|------|---------|
| `docs/prompter/README.md` | Explains the two-step prompt generation workflow. |
| `docs/prompter/input-template.md` | Markdown input format for the `generate-api-prompt` skill. |
| `docs/prompter/prompt-input.example.json` | JSON example for the CLI prompter. |
| `docs/prompter/prompt-input.example-with-db.json` | JSON + DB dictionary example for the CLI prompter. |

### `docs/specs/`

Specs are active or completed feature documents.

| Path | Purpose |
|------|---------|
| `docs/specs/<feature>.md` | One module/feature spec per file. This is the source for Agent implementation. |

## When to use each workflow

### Workflow A: Direct implementation

Use this when the contract is already clear and complete.

Steps:

1. Copy `docs/templates/api-spec-template.md`.
2. Save it as `docs/specs/<module-name>.md`.
3. Fill in:
   - module name
   - domain folder
   - route mount
   - reference module
   - DB tables and SQL file
   - request JSON
   - response JSON
   - validation rules
   - business rules
   - open questions
4. Copy the wrapper from `docs/templates/agent-wrapper.md`.
5. Paste the wrapper + spec into Cursor Agent.
6. Tell Cursor Agent to use skill `implement-api-module`.
7. Review the Agent plan before code changes.
8. After implementation, verify `npm run build` and `npm test` pass.
9. Review changed files and PR summary.

### Workflow B: Prompter first

Use this when the source is a spreadsheet row, Postman export, rough BA note, or inconsistent contract.

Steps:

1. Fill `docs/prompter/input-template.md`, or create JSON using `docs/prompter/prompt-input.example.json`.
2. Ask Cursor Agent:

   ```text
   Generate implementation prompt only. Use skill generate-api-prompt.

   <paste filled input>
   ```

3. Review the generated prompt.
4. Save it under `docs/specs/<module-name>.md` if it should be tracked.
5. Open a new Cursor Agent chat.
6. Paste the generated prompt.
7. Ask Agent to use skill `implement-api-module`.
8. Review plan, implementation, tests, and final PR summary.

## Standard Agent prompt

Use this structure for implementation chats:

```text
Implement all APIs in this module from the contract below.

Use skill: implement-api-module
Follow: AGENTS.md, docs/backend-conventions.md, docs/contract-format.md

Reference module: <product | category | school | class | menu>
Domain: src/domain/<domain>

Before coding:
1. Confirm domain existence and list files to create/update.
2. Confirm all ambiguous enums/ID formats; if unclear, stop and ask once.
3. Confirm non-negotiables: response key casing, ID format, and filters/status meaning.

Done criteria:
- npm run build && npm test pass
- Auth middleware chain matches sibling protected routes
- Response keys match contract exactly
- Final report includes changed files, assumptions, risks, and verification output

--- SPEC START ---
<paste spec>
--- SPEC END ---
```

## What the Agent must check before coding

Before editing files, Cursor Agent should:

1. Identify the closest reference module.
2. Confirm whether the target domain already exists.
3. List files to create/update.
4. Confirm route mount and full `/v1/...` paths.
5. Confirm DB table, schema, PK/FK names, indexes, and SQL file.
6. Confirm ambiguous enum meanings, such as `filters.status`.
7. Confirm exact response key casing and ID format.
8. Ask one focused question if the spec is incomplete.

## Expected implementation shape

New API work should follow the existing stack:

```text
HTTP POST
  -> route
  -> middleware validation/auth
  -> controller
  -> service
  -> Sequelize model
  -> PostgreSQL
```

For a new domain, expect files like:

```text
src/domain/<domain>/
  controller/<domain>_controller.ts
  middleware/<domain>_middleware.ts
  model/<domain>_model.ts
  routes/<domain>_route.ts
  service/<domain>_service.ts
  service/<domain>_service.test.ts
```

Also expect:

```text
database/<feature>.sql
src/app_routing.ts
```

Only update `src/app_routing.ts` when adding a new route prefix.

## Review checklist for developers

Before approving Agent-generated code, check:

- Routes use `POST` and correct path names from the contract.
- Protected routes include `validateFormData`, `validateToken`, validation rules, `checkforerrors`, and `checkAccessPermission`.
- Controller uses existing logging and Helper response builders.
- Service returns `makeSuccessServiceStatus` / `makeBadServiceStatus`.
- Model uses Sequelize and existing `Model` helper methods.
- Response data keys match the contract exactly.
- Validation covers all request fields.
- DB SQL and model fields match.
- Tests cover success and important failure cases.
- `npm run build` passed.
- `npm test` passed.
- Agent documented assumptions and risks.

## What not to do

- Do not create a new architecture layer.
- Do not add packages unless explicitly approved.
- Do not rename contract fields unless product owner approves.
- Do not normalize response keys across modules if the contract says otherwise.
- Do not skip auth middleware on protected APIs.
- Do not delete unrelated user changes.
- Do not make broad refactors while implementing one API module.

## Recommended team process

1. BA/product shares API contract.
2. Developer turns it into `docs/specs/<module>.md`.
3. Developer confirms open questions before implementation.
4. Cursor Agent implements using `implement-api-module`.
5. Developer reviews code and test output.
6. Developer opens PR with the Agent final summary.
7. Team updates examples/templates only when a stable convention changes.
