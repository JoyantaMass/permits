# Copy-paste wrapper for every module

Replace `<MODULE_PROMPT_FILE>` with one of:

- `docs/examples/menu-module-prompt.md`
- `docs/examples/products-supplier-mapping-prompt.md`
- Your own `docs/specs/<feature>.md` (copy structure from menu example)

---

## Message to paste in Cursor Agent

```text
Implement all APIs in this module from the contract below.

Use skill: implement-api-module
Follow: AGENTS.md, docs/backend-conventions.md, docs/contract-format.md

Before coding:
1. Confirm domain existence and list files to create/update.
2. Confirm all ambiguous enums/ID formats; if unclear, stop and ask once.
3. Confirm non-negotiables: response key casing, ID format, and filters/status meaning.

After coding:
npm run build && npm test
PR summary per .cursor/rules/pr-checklist.mdc

Done criteria:
- npm run build && npm test pass
- Auth middleware chain matches sibling protected routes
- Response keys match contract exactly
- Final report includes changed files, assumptions, risks, and verification output

--- MODULE SPEC ---
<paste full content of menu-module-prompt.md OR your spec>
--- END ---
```

---

## Short version (when spec is one endpoint)

```text
Use skill implement-api-module. Reference: src/domain/menu.

POST /v1/admin/menu/menuSerachListInSchool | Auth: Yes

Request:
{ "school_unique_id": "SCH0001", "first": 0, "rows": 10, "globalfilter": "" }

Response (success):
{ "response": { "data": { "count": 2, "rows": [...] }, "status": { "msg": "Menus fetched successfully", "action_status": true }, "publish": { ... } } }

Business rules:
- ...

Implement or fix to match contract exactly.
```

---

## Module checklist (your spreadsheet -> prompt file)

| Step | Action |
|------|--------|
| 1 | One Excel/tab = one `.md` file under `docs/specs/` |
| 2 | Meta block: domain, mount path, reference module |
| 3 | DB dict: all tables for that feature |
| 4 | Each API: name, URL, POST, Auth, request JSON, response JSON |
| 5 | Business rules under APIs that share logic (e.g. `type` 1 vs 2) |
| 6 | Paste wrapper + file into Agent |
