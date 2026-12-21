# API prompt generator (prompter)

Turn **one API contract row** + **DB dictionary** into a **ready-made prompt** for Cursor Agent (implementation chat).

You do **not** implement code in the prompter step — you only generate the prompt, then paste it in a second chat.

## Two-step workflow

```mermaid
flowchart LR
    A[You: contract row + DB] --> B[Chat 1: generate-api-prompt]
    B --> C[Copy generated prompt]
    C --> D[Chat 2: implement-api-module]
    D --> E[Code + tests]
```

| Step | Cursor skill | What happens |
|------|----------------|--------------|
| 1 | **generate-api-prompt** | Outputs markdown prompt only |
| 2 | **implement-api-module** | Builds API from that prompt |

## Step 1 — Fill input template

Copy [input-template.md](./input-template.md), fill it, paste into Agent:

```
Generate implementation prompt only. Use skill generate-api-prompt.

<paste filled template>
```

## Step 1 — Alternative (spreadsheet row)

Paste directly:

```
Use skill generate-api-prompt.

API name: Menu Search List In School
URL: base_url/v1/admin/menu/menuSerachListInSchool
Method: POST
Auth: Yes

Request:
{ "school_unique_id": "SCH0001", "first": 0, "rows": 10, "globalfilter": "" }

Response:
{ "response": { "data": { "count": 2, "rows": [...] }, "status": { ... }, "publish": { ... } } }

DB: (none)

Reference: menu
```

## Step 2 — Implement

Copy the **"Cursor Agent message"** block from the generator output into a **new** Agent chat:

```
Use skill implement-api-module.
<paste generated spec>
```

## Examples

| Example | File |
|---------|------|
| Menu (7 APIs) | [../examples/menu-module-prompt.md](../examples/menu-module-prompt.md) |
| Students add + list prompter input | [students-add-list.example.md](./students-add-list.example.md) |
| Manual wrapper | [../templates/agent-wrapper.md](../templates/agent-wrapper.md) |
| Contract columns | [../contract-format.md](../contract-format.md) |

## Optional: save generated prompts

Save output as `docs/specs/<feature>-<endpoint>.md` and commit for the team.
