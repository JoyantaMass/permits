# Cursor rules

Rules are `.mdc` files with YAML frontmatter. They guide the Agent when implementing APIs.

| Rule | When it applies |
|------|------------------|
| `architecture.mdc` | Always |
| `coding-standards.mdc` | Always |
| `security-rules.mdc` | Always |
| `api-module.mdc` | Editing `src/domain/**/*` |
| `testing-rules.mdc` | Editing `src/**/*.ts` |
| `module-template.mdc` | New module from spec (manual / with skill) |
| `pr-checklist.mdc` | Before finishing a task |

Entry point: [AGENTS.md](../../AGENTS.md) and [.cursor/agents.md](../agents.md).

Skill for spec-driven work: [.cursor/skills/implement-api-module/SKILL.md](../skills/implement-api-module/SKILL.md).
