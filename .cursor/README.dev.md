# AI-assisted API development

This repo includes a **Cursor Agent** setup for implementing APIs from specs.

## For developers

### Prompter (contract row → ready prompt)

1. Fill [docs/prompter/input-template.md](../docs/prompter/input-template.md) **or** edit [docs/prompter/prompt-input.example.json](../docs/prompter/prompt-input.example.json) and run `node scripts/generate-prompt.mjs`.
2. Cursor Agent chat with skill **generate-api-prompt** — copy the output prompt.
3. New Agent chat with skill **implement-api-module** — paste that prompt.

See [docs/prompter/README.md](../docs/prompter/README.md).

### Implement directly (skip prompter)

1. Copy [docs/templates/api-spec-template.md](../docs/templates/api-spec-template.md) and fill in request/response, DB, and business rules.
2. In Cursor Agent chat:

   ```
   Implement API from my spec. Use skill implement-api-module.
   Follow AGENTS.md and docs/backend-conventions.md.
   Reference module: product (suppliers)
   ```

3. Paste your filled spec.
4. Review the agent's plan, then the PR-style summary (build + test results).

## Repository map

| Path | Purpose |
|------|---------|
| [AGENTS.md](../AGENTS.md) | Entry point for agents |
| [.cursor/agents.md](./agents.md) | Workflow and strict rules |
| [.cursor/rules/](./rules/) | Always-on and scoped Cursor rules |
| [.cursor/skills/implement-api-module/](./skills/implement-api-module/) | Spec-driven implementation skill |
| [docs/backend-conventions.md](../docs/backend-conventions.md) | Response shape, middleware, layers |
| [docs/templates/api-spec-template.md](../docs/templates/api-spec-template.md) | Spec template |
| [docs/examples/supplier-master.md](../docs/examples/supplier-master.md) | Filled example |
| [docs/templates/agent-wrapper.md](../docs/templates/agent-wrapper.md) | Copy-paste wrapper |

## Commands the agent must run

```bash
npm run build
npm test
```

## Committing

The `.cursor/` directory is **tracked in git** so the team shares the same rules and skills. Update rules when conventions change in code.

## Cursor settings (optional)

- Enable **Project Rules** (rules under `.cursor/rules/` are picked up automatically in current Cursor versions).
- No extra "training" is required — accuracy comes from specs + reference modules + these files.
