# Carambola Kids Backend API — Agent Instructions

This repository uses Cursor Agent for API development. **Start here**, then follow linked docs.

## Quick start

1. Read [docs/developer-agent-workflow.md](docs/developer-agent-workflow.md) for the team workflow, then [.cursor/agents.md](.cursor/agents.md) for mandatory agent rules.
2. **Prompter (contract → prompt):** skill **generate-api-prompt** — paste one API row + DB; copy output into step 3. See [docs/prompter/README.md](docs/prompter/README.md).
3. Use skill **implement-api-module** (`.cursor/skills/implement-api-module/SKILL.md`) when implementing from a spec.
4. Fill in [docs/templates/api-spec-template.md](docs/templates/api-spec-template.md) or use your spreadsheet style in [docs/contract-format.md](docs/contract-format.md).
5. Example prompts: [menu module](docs/examples/menu-module-prompt.md), [product–supplier mapping](docs/examples/products-supplier-mapping-prompt.md), [wrapper](docs/templates/agent-wrapper.md).
6. Follow [.cursor/rules/](.cursor/rules/) and [docs/backend-conventions.md](docs/backend-conventions.md).

## Golden references (copy patterns, do not invent new layers)

| Use case | Reference module |
|----------|------------------|
| Master CRUD inside existing domain | `src/domain/product` — suppliers (`addUpdateSupplier`, `listSuppliers`) |
| Standalone list + validation | `src/domain/category` |
| School-scoped admin APIs | `src/domain/school` |

## Commands

```bash
npm run build    # typecheck + compile + copy views
npm test         # node:test under src/**/*.test.ts
npm run dev      # local dev server
```

## Rules (always apply in this repo)

- `.cursor/rules/architecture.mdc`
- `.cursor/rules/coding-standards.mdc`
- `.cursor/rules/security-rules.mdc`
- `.cursor/rules/api-module.mdc` (when editing `src/domain/**`)
- `.cursor/rules/testing-rules.mdc`
- `.cursor/rules/pr-checklist.mdc` (before finishing)

See [.cursor/README.dev.md](.cursor/README.dev.md) for the full AI development guide.
